import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Copiable from "../Copiable";

const conPortapapeles = (writeText) => {
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
};

describe("Copiable", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("sin valor no dibuja el botón", () => {
    render(<Copiable valor={null} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("copia el valor y lo dice", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    conPortapapeles(writeText);

    render(<Copiable valor="abc-123" />);
    fireEvent.click(screen.getByRole("button"));

    expect(writeText).toHaveBeenCalledWith("abc-123");
    await waitFor(() => expect(screen.getByLabelText("Copiado")).toBeDefined());
  });

  it("si el portapapeles está denegado selecciona el texto y lo explica", async () => {
    conPortapapeles(vi.fn().mockRejectedValue(new Error("denegado")));

    render(<Copiable valor="abc-123" />);
    fireEvent.click(screen.getByRole("button"));

    await waitFor(() =>
      expect(screen.getByLabelText(/copialo con/i)).toBeDefined()
    );
    expect(window.getSelection().toString()).toBe("abc-123");
  });

  it("el aviso se va solo", async () => {
    conPortapapeles(vi.fn().mockResolvedValue(undefined));

    render(<Copiable valor="abc-123" />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByLabelText("Copiado")).toBeDefined());

    vi.advanceTimersByTime(2600);

    await waitFor(() =>
      expect(screen.getByLabelText("Copiar abc-123")).toBeDefined()
    );
  });
});

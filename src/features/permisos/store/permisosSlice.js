import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "src/lib/api/permisos";
import { listarCuentas, listarUsuariosDeCuenta } from "src/lib/api/cuentas";
import { getApiErrorMessage } from "src/lib/apiError";

export const claveDeSujeto = (permiso) => `sujeto:${permiso}`;
export const claveDeUsuario = (usuarioId, permiso) => `${usuarioId}:${permiso}`;

const idDeVinculo = (vinculo) => vinculo?.usuario_id ?? vinculo?.usuarioId;

const vinculosDeCuentas = async (cuentas) => {
  const listas = await Promise.all(
    cuentas.map(async (cuenta) => {
      const usuarios = await listarUsuariosDeCuenta(cuenta.cuentaIdExterno);
      return usuarios.map((vinculo) => ({
        usuarioId: idDeVinculo(vinculo),
        estado: vinculo?.estado ?? null,
        cuentaIdExterno: cuenta.cuentaIdExterno,
      }));
    })
  );
  const porUsuario = new Map();
  listas.flat().forEach((vinculo) => {
    if (vinculo.usuarioId && !porUsuario.has(vinculo.usuarioId)) {
      porUsuario.set(vinculo.usuarioId, vinculo);
    }
  });
  return [...porUsuario.values()];
};

export const cargarPantalla = createAsyncThunk(
  "permisos/cargarPantalla",
  async (sujetoId, { rejectWithValue }) => {
    try {
      const [catalogo, cuentas] = await Promise.all([
        api.obtenerCatalogo(),
        listarCuentas({ sujetoVerificadoId: sujetoId }),
      ]);
      const vinculos = await vinculosDeCuentas(cuentas);
      const estado = await api.obtenerPermisos(
        sujetoId,
        vinculos.slice(0, api.USUARIOS_MAXIMOS).map((v) => v.usuarioId)
      );
      return {
        sujetoId: String(sujetoId),
        catalogo,
        cuentas,
        vinculos,
        estado,
      };
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error));
    }
  }
);

export const cambiarDeUsuario = createAsyncThunk(
  "permisos/cambiarDeUsuario",
  async ({ sujetoId, usuarioId, permiso, otorgado }, { rejectWithValue }) => {
    try {
      const estado = await api.cambiarPermisoDeUsuario(
        sujetoId,
        usuarioId,
        permiso,
        otorgado
      );
      return { estado, clave: claveDeUsuario(usuarioId, permiso) };
    } catch (error) {
      return rejectWithValue({
        mensaje: getApiErrorMessage(error),
        clave: claveDeUsuario(usuarioId, permiso),
      });
    }
  }
);

export const cambiarDeSujeto = createAsyncThunk(
  "permisos/cambiarDeSujeto",
  async ({ sujetoId, permiso, otorgado }, { rejectWithValue }) => {
    try {
      const estado = await api.cambiarPermisoDeSujeto(
        sujetoId,
        permiso,
        otorgado
      );
      return { estado, clave: claveDeSujeto(permiso) };
    } catch (error) {
      return rejectWithValue({
        mensaje: getApiErrorMessage(error),
        clave: claveDeSujeto(permiso),
      });
    }
  }
);

const estadoInicial = {
  sujetoId: null,
  catalogo: null,
  complianceId: null,
  sujeto: [],
  usuarios: [],
  vinculos: [],
  cuentas: [],
  cargando: false,
  guardando: [],
  error: null,
};

const sinClave = (guardando, clave) =>
  guardando.filter((pendiente) => pendiente !== clave);

const fusionarUsuarios = (previos, nuevos) => {
  const porUsuario = new Map(previos.map((u) => [u.usuario_id, u]));
  nuevos.forEach((usuario) => porUsuario.set(usuario.usuario_id, usuario));
  return [...porUsuario.values()];
};

const permisosSlice = createSlice({
  name: "permisos",
  initialState: estadoInicial,
  reducers: {
    limpiarError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarPantalla.pending, (state) => {
        state.cargando = true;
        state.error = null;
      })
      .addCase(cargarPantalla.fulfilled, (state, action) => {
        const { sujetoId, catalogo, cuentas, vinculos, estado } =
          action.payload;
        state.cargando = false;
        state.sujetoId = sujetoId;
        state.catalogo = catalogo ?? null;
        state.cuentas = cuentas ?? [];
        state.vinculos = vinculos ?? [];
        state.complianceId = estado?.compliance_id ?? null;
        state.sujeto = estado?.sujeto ?? [];
        state.usuarios = estado?.usuarios ?? [];
      })
      .addCase(cargarPantalla.rejected, (state, action) => {
        state.cargando = false;
        state.error = action.payload ?? "No se pudieron leer los permisos.";
      })
      .addMatcher(
        (a) =>
          [
            cambiarDeUsuario.pending.type,
            cambiarDeSujeto.pending.type,
          ].includes(a.type),
        (state, action) => {
          const { usuarioId, permiso } = action.meta.arg;
          const clave = usuarioId
            ? claveDeUsuario(usuarioId, permiso)
            : claveDeSujeto(permiso);
          state.guardando = [...sinClave(state.guardando, clave), clave];
          state.error = null;
        }
      )
      .addMatcher(
        (a) =>
          [
            cambiarDeUsuario.fulfilled.type,
            cambiarDeSujeto.fulfilled.type,
          ].includes(a.type),
        (state, action) => {
          const { estado, clave } = action.payload;
          state.guardando = sinClave(state.guardando, clave);
          state.complianceId = estado?.compliance_id ?? state.complianceId;
          state.sujeto = estado?.sujeto ?? state.sujeto;
          state.usuarios = fusionarUsuarios(
            state.usuarios,
            estado?.usuarios ?? []
          );
        }
      )
      .addMatcher(
        (a) =>
          [
            cambiarDeUsuario.rejected.type,
            cambiarDeSujeto.rejected.type,
          ].includes(a.type),
        (state, action) => {
          state.guardando = sinClave(state.guardando, action.payload?.clave);
          state.error =
            action.payload?.mensaje ?? "No se pudo cambiar el permiso.";
        }
      );
  },
});

export const { limpiarError } = permisosSlice.actions;
export default permisosSlice.reducer;

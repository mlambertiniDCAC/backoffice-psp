import PropTypes from "prop-types";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { GoBackSVG } from "assets/SVGLibrarie";
import { color } from "src/assets/themes";

const Ancla = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  color: ${color.neutral[500]};
  font-size: 12.5px;
  font-weight: 700;
  text-decoration: none;

  &:hover {
    color: ${color.lightBlue[600]};
  }
`;

const VolverLink = ({ a, children }) => (
  <Ancla to={a}>
    <GoBackSVG width="14" height="14" fill="currentColor" />
    {children}
  </Ancla>
);

VolverLink.propTypes = {
  a: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default VolverLink;

// NavbarComponent.jsx
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import NavDropdown from "react-bootstrap/NavDropdown";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebaseConfig";
import { signOut } from "firebase/auth";

export default function NavbarComponent({ isLoggedIn, userName, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      onLogout(); // This will clear state in App.js and remove token from localStorage
      navigate("/"); // Ensure redirection to the root (Login page)
      console.log("User signed out successfully.");
    } catch (error) {
      console.error("Error signing out:", error.message);
      // You might want to display a temporary error message to the user here.
    }
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" sticky="top">
      {" "}
      {/* Added sticky="top" for professional feel */}
      <Container>
        <Navbar.Brand as={Link} to="/Home">
          Gestión de Empleados
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/Home">
              Home
            </Nav.Link>
            {isLoggedIn && (
              <>
                <Nav.Link as={Link} to="/Empleados">
                  Agregar Puesto
                </Nav.Link>
                <Nav.Link as={Link} to="/Puestos">
                  Puestos
                </Nav.Link>
              </>
            )}
          </Nav>

          {isLoggedIn ? (
            <Nav>
              <NavDropdown
                title={
                  <span className="text-white">{userName || "Usuario"}</span>
                } // Ensure text is white for dark background
                id="user-dropdown"
                align="end"
              >
                <NavDropdown.Item onClick={handleLogout}>
                  Cerrar Sesión
                </NavDropdown.Item>
              </NavDropdown>
            </Nav>
          ) : (
            <Navbar.Text className="text-white">
              {" "}
              {/* Ensure text is white */}
              <Link to="/" className="text-white">
                Iniciar Sesión
              </Link>
            </Navbar.Text>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

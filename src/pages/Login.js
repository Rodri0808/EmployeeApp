// src/pages/Login.jsx
import { useState } from "react";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import { auth } from "../firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const domainRegex = /^[a-zA-Z0-9._%+-]+@tubacero\.com$/;
    if (!domainRegex.test(email)) {
      setError("Dominio incorrecto");
      setLoading(false);
      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      console.log("User logged in successfully:", userCredential.user.email);

      // --- NEW: Get and store the Firebase ID token ---
      const idToken = await userCredential.user.getIdToken();
      localStorage.setItem("firebaseIdToken", idToken); // Store the token securely

      // You might also want to pass the token to your onLogin callback if needed
      onLogin(true, userCredential.user.email);
    } catch (firebaseError) {
      console.error(
        "Firebase Auth Error:",
        firebaseError.code,
        firebaseError.message
      );
      switch (firebaseError.code) {
        case "auth/invalid-email":
          setError("El formato del correo electrónico es inválido.");
          break;
        case "auth/user-disabled":
          setError("Este usuario ha sido deshabilitado.");
          break;
        case "auth/user-not-found":
          setError("No se encontró ningún usuario con ese correo electrónico.");
          break;
        case "auth/wrong-password":
          setError("La contraseña es incorrecta.");
          break;
        default:
          setError("Error al iniciar sesión. Por favor, inténtalo de nuevo.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-80 p-4">
      <div
        className="bg-white p-5 rounded-3 shadow-lg w-100"
        style={{ maxWidth: "400px" }}
      >
        <h2 className="text-center mb-4 fs-2 fw-bold text-dark">
          Iniciar Sesión
        </h2>
        <div className="text-center justify-content-center d-flex mb-4">
          {" "}
          <img
            src="../assets/tubacero.png"
            alt="Logo de Tubacero"
            className="img-fluid"
            style={{ maxWidth: "200px", height: "auto" }}
          />
        </div>
        {error && <p className="text-danger text-center mb-3">{error}</p>}
        <Form onSubmit={handleLogin}>
          <Form.Group className="mb-3" controlId="formEmail">
            <Form.Label className="fw-semibold">Correo:</Form.Label>
            <Form.Control
              type="email"
              placeholder="Correo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-4" controlId="formPassword">
            <Form.Label className="fw-semibold">Contraseña:</Form.Label>
            <Form.Control
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Form.Group>

          <Button
            variant="btn btn-dark"
            type="submit"
            className="w-100 py-2 fw-bold rounded-pill"
            disabled={loading}
          >
            {loading ? "Cargando..." : "Entrar"}
          </Button>
        </Form>
      </div>
    </div>
  );
}

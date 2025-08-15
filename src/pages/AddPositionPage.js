import { useState } from "react";
import { Form, Button, Container, Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function AddPositionPage({ onSave }) {
  // onSave is still needed to pass the new data to App.js
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [description, setDescription] = useState("");
  const [generalFunctions, setGeneralFunctions] = useState("");
  const [specificFunctions, setSpecificFunctions] = useState("");
  const [observation, setObservation] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const newPosition = {
      // It's for a position, but st
      id: Date.now().toString(), // Generate a unique ID for the new entry
      name,
      position,
      description,
      generalFunctions: generalFunctions
        .split("\n")
        .filter((f) => f.trim() !== ""),
      specificFunctions: specificFunctions
        .split("\n")
        .filter((f) => f.trim() !== ""),
      observation,
      imageUrl:
        imageUrl ||
        `https://placehold.co/100x100/CCCCCC/000000?text=${name
          .split(" ")
          .map((n) => n[0])
          .join("")}`,
    };
    onSave(newPosition); // Call the onSave function passed from App.js
    navigate("/Empleados"); // Redirect to the /Empleados page after saving
  };

  return (
    <Container className="my-5">
      <Card style={{ border: "none" }}>
        <Card.Header
          as="h4"
          className="text-start py-2 mb-3 bg-transparent text-primary"
          style={{ border: "none" }}
        >
          Agregar Nuevo Puesto
        </Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">
                Nombre del Puesto:
              </Form.Label>
              <Form.Control
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Gerente de Ventas"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">
                Área o Departamento:
              </Form.Label>
              <Form.Control
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Ej: Departamento de Ventas"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">
                Descripción del Puesto:
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe brevemente las responsabilidades clave."
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">
                Funciones Generales (una por línea):
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={generalFunctions}
                onChange={(e) => setGeneralFunctions(e.target.value)}
                placeholder="Ej:&#10;- Liderar equipo&#10;- Planificar estrategias"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">
                Funciones Específicas (una por línea):
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={specificFunctions}
                onChange={(e) => setSpecificFunctions(e.target.value)}
                placeholder="Ej:&#10;- Gestionar cartera de clientes&#10;- Capacitar personal nuevo"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">
                Observaciones Adicionales:
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                placeholder="Cualquier nota o requisito adicional."
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">
                URL de la Imagen (opcional):
              </Form.Label>
              <Form.Control
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Ej: https://ejemplo.com/imagen_puesto.jpg"
              />
            </Form.Group>
            <div className="d-flex justify-content-end mt-4">
              <Button
                variant="btn btn-outline-dark"
                onClick={() => navigate("/Empleados")} // Go back without saving
                className="me-2 rounded-pill"
              >
                Cancelar
              </Button>
              <Button
                variant="btn btn-dark"
                type="submit"
                className="rounded-pill"
              >
                Guardar Puesto
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}

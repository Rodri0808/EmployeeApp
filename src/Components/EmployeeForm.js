import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";
import { Form } from "react-bootstrap";
import { Button } from "react-bootstrap";

export default function EmployeeForm({
  employeeToEdit,
  onSave,
  onCancel,
  show,
}) {
  const [name, setName] = useState(employeeToEdit ? employeeToEdit.name : "");
  const [position, setPosition] = useState(
    employeeToEdit ? employeeToEdit.position : ""
  );
  const [description, setDescription] = useState(
    employeeToEdit ? employeeToEdit.description : ""
  );
  const [generalFunctions, setGeneralFunctions] = useState(
    employeeToEdit ? employeeToEdit.generalFunctions.join("\n") : ""
  );
  const [specificFunctions, setSpecificFunctions] = useState(
    employeeToEdit ? employeeToEdit.specificFunctions.join("\n") : ""
  );
  const [observation, setObservation] = useState(
    employeeToEdit ? employeeToEdit.observation : ""
  );
  const [imageUrl, setImageUrl] = useState(
    employeeToEdit ? employeeToEdit.imageUrl : ""
  );

  // Reset form when employeeToEdit changes
  useEffect(() => {
    setName(employeeToEdit ? employeeToEdit.name : "");
    setPosition(employeeToEdit ? employeeToEdit.position : "");
    setDescription(employeeToEdit ? employeeToEdit.description : "");
    setGeneralFunctions(
      employeeToEdit ? employeeToEdit.generalFunctions.join("\n") : ""
    );
    setSpecificFunctions(
      employeeToEdit ? employeeToEdit.specificFunctions.join("\n") : ""
    );
    setObservation(employeeToEdit ? employeeToEdit.observation : "");
    setImageUrl(employeeToEdit ? employeeToEdit.imageUrl : "");
  }, [employeeToEdit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const newEmployee = {
      id: employeeToEdit ? employeeToEdit.id : Date.now().toString(), // Generar ID único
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
    onSave(newEmployee);
  };

  return (
    <Modal show={show} onHide={onCancel} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {employeeToEdit
            ? "Editar Empleado/Puesto"
            : "Agregar Nuevo Empleado/Puesto"}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">Nombre:</Form.Label>
            <Form.Control
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">Puesto:</Form.Label>
            <Form.Control
              type="text"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">Descripción:</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">Observación:</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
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
              placeholder="Ej: https://ejemplo.com/imagen.jpg"
            />
          </Form.Group>
          <div className="d-flex justify-content-end mt-4">
            <Button
              variant="btn btn-outline-dark"
              onClick={onCancel}
              className="me-2 rounded-pill"
            >
              Cancelar
            </Button>
            <Button
              variant="btn btn-dark"
              type="submit"
              className="rounded-pill"
            >
              Guardar
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
}

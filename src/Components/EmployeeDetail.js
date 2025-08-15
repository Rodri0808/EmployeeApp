import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Button from "react-bootstrap/Button";
import Spinner from "react-bootstrap/Spinner";
import { Container } from "react-bootstrap";

export default function EmployeeDetail({ onEdit, onDelete }) {
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { name } = useParams();

  useEffect(() => {
    fetch("/employees.json")
      .then((res) => res.json())
      .then((data) => {
        setEmployees(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error cargando empleados:", err);
        setIsLoading(false);
      });
  }, []);

  const employee = employees.find((e) => e.name === name);

  const handleExportPdf = async () => {
    if (
      typeof window.jspdf === "undefined" ||
      typeof window.jspdf.jsPDF === "undefined"
    ) {
      alert("jsPDF no está cargado.");
      return;
    }

    const doc = new window.jspdf.jsPDF();
    const black = [0, 0, 0]; // Black for text and borders

    // --- Add Tubacero Logo ---
    try {
      const img = new Image();
      img.src = "/assets/tubacero.png"; // Ensure this path is correct
      await new Promise((resolve, reject) => {
        img.onload = () => {
          const imgWidth = 25; // Requested image width
          const imgHeight = (img.height * imgWidth) / img.width; // Scale height proportionally
          doc.addImage(img, "PNG", 14, 10, imgWidth, imgHeight);
          resolve();
        };
        img.onerror = reject;
      });
    } catch (error) {
      console.error("Error loading logo image:", error);
      // Optionally, alert the user or log this more prominently
    }

    // Set default text color to black for most content
    doc.setTextColor(...black);

    let yOffset = 40; // Starting Y position after logo. We will adjust this dynamically.

    // "Tubacero" text next to the logo
    doc.setFontSize(14); // Keep this size for the "Tubacero" title
    doc.setFont("helvetica", "bold");
    // Adjust X position based on new imgWidth (25)
    doc.text("Tubacero", 14 + 25 + 5, 25);

    // --- "Nombre" and "Puesto" Section (Table-like) ---
    const tableX = 14;
    const tableY = yOffset + 1;
    const col1Width = 40;
    const col2Width = 142; // Total width 182, 182 - 40 = 142
    const rowHeight = 10; // Fixed row height for these small rows

    doc.setDrawColor(...black); // Set border color to black
    doc.setLineWidth(0.5); // Thin border line

    // Row for Nombre
    doc.rect(tableX, tableY, col1Width + col2Width, rowHeight); // Outer rectangle for the row
    doc.line(
      tableX + col1Width,
      tableY,
      tableX + col1Width,
      tableY + rowHeight
    ); // Vertical line

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Nombre:", tableX + 5, tableY + 7); // Position 7 units down from top of row
    doc.setFont("helvetica", "normal");
    doc.text(`${employee.name}`, tableX + col1Width + 5, tableY + 7);

    // Row for Puesto
    doc.rect(tableX, tableY + rowHeight, col1Width + col2Width, rowHeight); // Outer rectangle for the row
    doc.line(
      tableX + col1Width,
      tableY + rowHeight,
      tableX + col1Width,
      tableY + rowHeight * 2
    ); // Vertical line

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Puesto:", tableX + 5, tableY + rowHeight + 7); // Position 7 units down from top of row
    doc.setFont("helvetica", "normal");
    doc.text(
      `${employee.position}`,
      tableX + col1Width + 5,
      tableY + rowHeight + 7
    );

    yOffset = tableY + rowHeight * 2 + 10; // Update yOffset after this section, adding 10 units of vertical space

    // --- Helper to draw a content box ---
    const drawContentBox = (title, content, currentYOffset) => {
      const titleX = 14;
      const contentX = 14;
      const contentWidth = 182;
      const contentPaddingTop = 4; // Adjusted padding for better fit
      const contentPaddingBottom = 4; // Adjusted padding for better fit
      const lineSpacing = 1.2; // Standard line spacing multiplier

      // Check if content is empty before drawing anything
      if (!content || (Array.isArray(content) && content.length === 0)) {
        return currentYOffset; // Return the same offset if there's no content
      }

      // Draw title
      doc.setFontSize(11); // Section title font size
      doc.setFont("helvetica", "bold");
      doc.text(title, titleX, currentYOffset);
      currentYOffset += 5; // Space between title and box

      // Set font size for content calculation
      doc.setFontSize(10);
      const contentLines = doc.splitTextToSize(content, contentWidth - 10); // 10 for left/right padding inside box

      // Calculate dynamic height
      const textHeight =
        contentLines.length * (doc.getFontSize() * lineSpacing);
      const boxHeight = textHeight + contentPaddingTop + contentPaddingBottom;

      // Draw box
      doc.rect(contentX, currentYOffset, contentWidth, boxHeight);

      // Draw content text
      doc.setFont("helvetica", "normal");
      // Position the text starting from top padding + current Y offset
      doc.text(contentLines, contentX + 5, currentYOffset + contentPaddingTop);

      // Return the new Y offset after this section
      return currentYOffset + boxHeight + 10; // Add 10 units of vertical space after the box
    };

    // --- "Detalles del Puesto" Section ---
    yOffset = drawContentBox("Dirección:", employee.direction, yOffset);
    yOffset = drawContentBox("Reporta a:", employee.reportsTo, yOffset);
    yOffset = drawContentBox("Planta:", employee.plant, yOffset);

    // --- "Descripción" Section ---
    yOffset = drawContentBox("Descripción:", employee.description, yOffset);

    // --- "Funciones Generales" Section ---
    const generalFunctionsText = employee.generalFunctions
      .map((func) => `- ${func}`)
      .join("\n");
    yOffset = drawContentBox(
      "Funciones Generales:",
      generalFunctionsText,
      yOffset
    );

    // --- "Funciones Específicas" Section ---
    const specificFunctionsText = employee.specificFunctions
      .map((func) => `- ${func}`)
      .join("\n");
    yOffset = drawContentBox(
      "Funciones Específicas:",
      specificFunctionsText,
      yOffset
    );

    // --- "Observación del Puesto" Section ---
    yOffset = drawContentBox("Observación:", employee.observation, yOffset);

    // --- "Educación" Section ---
    yOffset = drawContentBox(
      "Grado Académico:",
      employee.education.degree,
      yOffset
    );
    yOffset = drawContentBox(
      "Experiencia:",
      employee.education.experience,
      yOffset
    );
    const skillsText = employee.education.skills
      .map((skill) => `- ${skill}`)
      .join("\n");
    yOffset = drawContentBox("Habilidades:", skillsText, yOffset);
    yOffset = drawContentBox(
      "Observación sobre Educación:",
      employee.education.observation,
      yOffset
    );

    // --- Save PDF ---
    doc.save(
      `${employee.name.replace(/\s+/g, "_")}_${employee.position.replace(
        /\s+/g,
        "_"
      )}_details.pdf`
    );
  };

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" role="status" />
        <p className="mt-3">Cargando datos del empleado...</p>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="text-center py-5">
        <p className="text-danger fs-5">Empleado no encontrado</p>
        <Button variant="secondary" onClick={() => navigate("/app")}>
          Volver al listado
        </Button>
      </div>
    );
  }

  return (
    <>
      <Container className="justify-content-center mt-4">
        <section>
          <div className="d-flex align-items-center mb-4">
            <Button
              variant="link"
              className="text-dark fs-2 text-decoration-none"
              onClick={() => navigate("/app")}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="currentColor"
                class="bi bi-arrow-left me-2"
                viewBox="0 0 16 16"
              >
                <path
                  fill-rule="evenodd"
                  d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"
                />
              </svg>
            </Button>
            <h2 className="h3 fw-bold text-dark pt-3">{employee.position}</h2>
          </div>
        </section>
        <section>
          <div className="d-flex flex-column flex-md-row align-items-center align-items-md-start mb-4">
            <img
              src={employee.imageUrl}
              alt={employee.name}
              className="rounded-circle me-md-4 mb-3 mb-md-0 shadow-sm"
              style={{
                width: "120px",
                height: "120px",
                objectFit: "cover",
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://placehold.co/100x100/CCCCCC/000000?text=${employee.position
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}`;
              }}
            />
            <div className="text-center text-md-start justify-content-center mt-4">
              <p className="fs-5 text-primary mb-2 fw-semibold">
                {employee.name}
              </p>
              <p className="text-muted">{employee.description}</p>
            </div>
          </div>
        </section>
        <hr className="my-4" />

        {/* Sección de Nuevos Detalles */}
        <section className="mb-4">
          <h3 className="h5 fw-semibold text-dark border-bottom pb-2">
            Detalles del Puesto
          </h3>
          <div className="d-grid gap-2">
            <p className="text-muted mb-0">
              <span className="fw-bold text-dark">Dirección:</span>{" "}
              {employee.direction}
            </p>
            <p className="text-muted mb-0">
              <span className="fw-bold text-dark">Reporta a:</span>{" "}
              {employee.reportsTo}
            </p>
            <p className="text-muted mb-0">
              <span className="fw-bold text-dark">Planta:</span>{" "}
              {employee.plant}
            </p>
          </div>
        </section>
        <hr className="my-4" />

        <section>
          <h3 className="h5 fw-semibold text-dark border-bottom pb-2">
            Funciones Generales
          </h3>
          <ul className="list-unstyled text-muted">
            {employee.generalFunctions.map((func, index) => (
              <li key={index}>&bull; {func}</li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="h5 fw-semibold text-dark border-bottom pb-2">
            Funciones Específicas
          </h3>
          <ul className="list-unstyled text-muted">
            {employee.specificFunctions.map((func, index) => (
              <li key={index}>&bull; {func}</li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="h5 fw-semibold text-dark border-bottom pb-2">
            Observación del Puesto
          </h3>
          <p className="bg-info bg-opacity-10 p-3 rounded text-dark fst-italic">
            {employee.description}
          </p>
        </section>

        {/* Nueva Sección de Educación */}
        <hr className="my-4" />
        <section className="mb-4">
          <h3 className="h5 fw-semibold text-dark border-bottom pb-2">
            Educación y Habilidades
          </h3>
          <p className="text-muted mb-1">
            <span className="fw-bold text-dark">Grado Académico:</span>{" "}
            {employee.education.degree}
          </p>
          <p className="text-muted mb-1">
            <span className="fw-bold text-dark">Experiencia:</span>{" "}
            {employee.education.experience}
          </p>
          <h4 className="h6 fw-semibold mt-3">Habilidades:</h4>
          <ul className="list-unstyled text-muted">
            {employee.education.skills.map((skill, index) => (
              <li key={index}>&bull; {skill}</li>
            ))}
          </ul>
          <p className="bg-info bg-opacity-10 p-3 rounded text-dark fst-italic mt-3">
            <span className="fw-bold text-dark">Observación:</span>{" "}
            {employee.education.observation}
          </p>
        </section>

        <section className="py-5">
          <Button
            variant="btn btn-dark"
            onClick={handleExportPdf}
            className="me-2 rounded-pill ps-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="currentColor"
              class="bi bi-arrow-down-circle me-2"
              viewBox="0 0 16 16"
            >
              <path
                fill-rule="evenodd"
                d="M1 8a7 7 0 1 0 14 0A7 7 0 0 0 1 8m15 0A8 8 0 1 1 0 8a8 8 0 0 1 16 0M8.5 4.5a.5.5 0 0 0-1 0v5.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293z"
              />
            </svg>
            Descargar
          </Button>
          <Button
            variant="btn btn-outline-dark"
            onClick={() => onEdit(employee)}
            className="me-2 rounded-pill ps-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="currentColor"
              class="bi bi-pencil me-2"
              viewBox="0 0 16 16"
            >
              <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325" />
            </svg>
            Editar
          </Button>
          <Button
            variant="btn btn-outline-dark"
            onClick={() => onDelete(employee)}
            className="rounded-pill ps-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="currentColor"
              class="bi bi-trash m2"
              viewBox="0 0 16 16"
            >
              <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z" />
              <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z" />
            </svg>
            Eliminar
          </Button>
        </section>
      </Container>
    </>
  );
}

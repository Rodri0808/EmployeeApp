import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Container from "react-bootstrap/Container";
import EmployeeCard from "../Components/EmployeeCard";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import EmployeeDetail from "../Components/EmployeeDetail";

export default function Home({ employees = [] }) {
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const handleSelect = (employees) => {
    const path = `/Details/${employees.name}`; // también podrías usar slug con employee.name
    navigate(path);
  };

  const filteredEmployees = employees.filter(
    (employees) =>
      employees.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employees.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employees.description.toLowerCase().includes(searchTerm.toLowerCase())
  );
  return (
    <>
      <Container className="justify-content-center mt-4">
        <Form className="d-flex">
          <Form.Control
            type="search"
            placeholder="Buscar nombre, puesto..."
            className="me-2 mb-5"
            aria-label="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </Form>
      </Container>

      <Container className="justify-content-center mt-4">
        {selectedEmployee ? (
          <EmployeeDetail
            employees={employees}
            onSelect={() => handleSelect(employees)}
          />
        ) : (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-3 row-cols-xl-4 g-4">
            {filteredEmployees.length > 0 ? (
              filteredEmployees.map((employees) => (
                <div className="col" key={employees.id}>
                  <EmployeeCard
                    employees={employees}
                    onSelect={() => handleSelect(employees)}
                  />
                </div>
              ))
            ) : (
              <p className="text-center w-100">
                No se encontraron empleados con ese criterio de búsqueda.
              </p>
            )}
          </div>
        )}
      </Container>
    </>
  );
}

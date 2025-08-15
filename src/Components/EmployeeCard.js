export default function EmployeeCard({ employees, onSelect }) {
  return (
    <div
      className="card mb-4 shadow-sm h-100 d-flex flex-row align-items-center p-3 cursor-pointer"
      onClick={() => onSelect(employees)}
      style={{ transition: "transform 0.2s ease-in-out", cursor: "pointer" }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.transform = "translateY(-5px)")
      }
      onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
    >
      <img
        src={employees.imageUrl}
        alt={employees.name}
        className="rounded-circle me-3"
        style={{
          width: "64px",
          height: "64px",
          objectFit: "cover",
        }}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = `https://placehold.co/100x100/CCCCCC/000000?text=${employee.name
            .split(" ")
            .map((n) => n[0])
            .join("")}`;
        }}
      />
      <div>
        <h3 className="card-title h5 mb-1 text-dark">{employees.position}</h3>
        <p className="card-subtitle text-primary small">{employees.name}</p>
      </div>
    </div>
  );
}

import "./styles.css";
import NavbarComponent from "./Components/NavbarComponent";
import Home from "./pages/Home";
import Login from "./pages/Login";
import EmployeeDetail from "./Components/EmployeeDetail";
import EmployeeForm from "./Components/EmployeeForm";
import AddPositionPage from "./pages/AddPositionPage";
import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation, // Import useLocation hook
} from "react-router-dom";
import { auth } from "./firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(true); // Manages initial Firebase auth state check

  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [employeeToEdit, setEmployeeToEdit] = useState(null);

  // --- Firebase Authentication Effect ---
  // This listens for login/logout events from Firebase and updates state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is signed in
        setIsLoggedIn(true);
        setUserName(user.email);
      } else {
        // User is signed out
        setIsLoggedIn(false);
        setUserName("");
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  // --- External Script/CSS Loading Effect (keep as is) ---
  useEffect(() => {
    const jspdfScript = document.createElement("script");
    jspdfScript.src =
      "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    jspdfScript.async = true;
    document.body.appendChild(jspdfScript);

    const bootstrapLink = document.createElement("link");
    bootstrapLink.href =
      "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css";
    bootstrapLink.rel = "stylesheet";
    document.head.appendChild(bootstrapLink);

    return () => {
      document.body.removeChild(jspdfScript);
      document.head.removeChild(bootstrapLink);
    };
  }, []);

  // --- Fetch Employees Effect (keep as is) ---
  useEffect(() => {
    fetch("/employees.json")
      .then((res) => res.json())
      .then((data) => setEmployees(data))
      .catch((err) => console.error("Error cargando empleados:", err));
  }, []);

  // --- Login Handler ---
  // Called by the Login component on successful authentication
  const handleLogin = (status, email) => {
    setIsLoggedIn(status);
    if (status) {
      setUserName(email);
    }
  };

  // --- Logout Handler ---
  // Called by the NavbarComponent when the user logs out
  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserName("");
    // The actual Firebase signOut call is handled within NavbarComponent
  };

  const handleEdit = (employee) => {
    setEmployeeToEdit(employee);
    setShowForm(true);
  };

  const handleSaveEmployee = (updatedEmployee) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === updatedEmployee.id ? updatedEmployee : emp))
    );
    setShowForm(false);
    setEmployeeToEdit(null); // Clear employeeToEdit after saving
  };

  // Display a loading indicator while Firebase is checking auth status
  if (loadingAuth) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando autenticación...</span>
        </div>
      </div>
    );
  }

  return (
    <Router>
      {isLoggedIn && (
        <NavbarComponent
          isLoggedIn={isLoggedIn}
          userName={userName}
          onLogout={handleLogout}
        />
      )}

      <Routes>
        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to="/Home" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />

        <Route
          path="/Home"
          element={
            isLoggedIn ? (
              <Home
                employees={employees}
                onEdit={handleEdit}
                onSaveEmployee={handleSaveEmployee}
                employeeToEdit={employeeToEdit}
                showForm={showForm}
                onCancelForm={() => {
                  setShowForm(false);
                  setEmployeeToEdit(null); // Clear employeeToEdit when form is cancelled
                }}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/Empleados"
          element={
            isLoggedIn ? (
              <AddPositionPage onSave={handleSaveEmployee} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/Puestos"
          element={isLoggedIn ? <Home /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/Details/:name"
          element={
            isLoggedIn ? (
              <EmployeeDetail
                onEdit={handleEdit}
                onDelete={(id) =>
                  setEmployees((prev) => prev.filter((emp) => emp.id !== id))
                }
                employees={employees}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Fallback Route: Redirects any unhandled paths */}
        {/* If isLoggedIn is true, redirect to Home. If not, redirect to Login. */}
        <Route
          path="*"
          element={
            isLoggedIn ? (
              <Navigate to="/login" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>

      {/* EmployeeForm is typically a modal/overlay, rendered outside Routes */}
      <EmployeeForm
        show={showForm}
        employeeToEdit={employeeToEdit}
        onSave={handleSaveEmployee}
        onCancel={() => {
          setShowForm(false);
          setEmployeeToEdit(null); // Clear employeeToEdit on cancel
        }}
      />
    </Router>
  );
}

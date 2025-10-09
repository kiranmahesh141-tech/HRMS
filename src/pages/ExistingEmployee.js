import React, { useEffect, useState } from "react";
import "../styles/ExistingEmployee.css";

const ExistingEmployee = () => {
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editableData, setEditableData] = useState({});

  // Fetch all employees
  useEffect(() => {
    fetch("http://localhost:8080/hr/getAllEmployees")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch employees");
        return res.json();
      })
      .then((data) => setEmployees(data))
      .catch((err) => setError(err.message));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditableData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = () => {
    fetch(`http://localhost:8080/hr/updateEmployee/${editableData.empId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editableData),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update employee");
        alert("Employee updated successfully!");
      })
      .catch((err) => alert(err.message));
  };

  if (error) return <div className="error-message">{error}</div>;

  if (selectedEmployee) {
    if (Object.keys(editableData).length === 0) {
      setEditableData({
        empId: selectedEmployee.empId,
        position: selectedEmployee.position || "",
        salary: selectedEmployee.salary || "",
        role: selectedEmployee.role || "",
        department: selectedEmployee.department || "",
        status: selectedEmployee.status || "",
      });
    }

    return (
      <div className="employee-container">
        <button
          className="back-btn"
          onClick={() => {
            setSelectedEmployee(null);
            setEditableData({});
          }}
        >
          ← Back
        </button>

        <div className="employee-boxes">
          <div className="employee-box">
            <h3>Employee Info</h3>
            <input type="text" value={selectedEmployee.firstName} className="emp-inputs-disabled" disabled />
            <input type="text" value={selectedEmployee.lastName} className="emp-inputs-disabled" disabled />
            <input type="text" value={selectedEmployee.email} className="emp-inputs-disabled" disabled />
            <input type="text" value={selectedEmployee.phone} className="emp-inputs-disabled" disabled />
            <input type="text" value={selectedEmployee.gender} className="emp-inputs-disabled" disabled />
          </div>

          <div className="employee-box" >
            <h3>Edit Info</h3>
            <input
              type="text"
              name="position"
              value={editableData.position}
              onChange={handleChange}
              placeholder="Position"
            />
            <input
              type="number"
              name="salary"
              value={editableData.salary}
              onChange={handleChange}
              placeholder="Salary"
            />
            <input
              type="text"
              name="role"
              value={editableData.role}
              onChange={handleChange}
              placeholder="Role"
            />
            <input
              type="text"
              name="department"
              value={editableData.department}
              onChange={handleChange}
              placeholder="Department"
            />
            <input
              type="text"
              name="status"
              value={editableData.status}
              onChange={handleChange}
              placeholder="Status"
            />
          </div>
        </div>

        <div className="update-btn-container">
          <button className="update-btn" onClick={handleUpdate}>
            Update
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="employee-container">
      <div className="employee-grid">
        {employees.map((emp) => (
          <div
            key={emp.empId}
            className="employee-card"
            onClick={() => setSelectedEmployee(emp)}
          >
            <h3>{emp.firstName + " " + emp.lastName}</h3>
            <p>ID: {emp.empId}</p>
            <p>{emp.email}</p>
            <p>{emp.phone}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExistingEmployee;

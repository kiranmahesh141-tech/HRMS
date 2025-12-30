import React, { useEffect, useState } from "react";
import "../styles/ExistingEmployee.css";

const ExistingEmployee = () => {
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editableData, setEditableData] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEmployee, setNewEmployee] = useState({ firstName: "", lastName: "", email: "" });
  const [searchType, setSearchType] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [salaryFocused, setSalaryFocused] = useState(false);
  const [incrementValue, setIncrementValue] = useState(0);

  // Fetch employees
  const fetchEmployees = () => {
    setError(null);
    fetch("http://localhost:8080/hr/getAllEmployees")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch employees");
        return res.json();
      })
      .then((data) => {
        setEmployees(data);
        setFilteredEmployees(data);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => fetchEmployees(), []);

  // Filter employees
  useEffect(() => {
    if (!searchType || !searchValue) {
      setFilteredEmployees(employees);
      return;
    }

    const filtered = employees.filter((emp) => {
      if (searchType === "name") {
        return (
          emp.firstName.toLowerCase().includes(searchValue.toLowerCase()) ||
          emp.lastName.toLowerCase().includes(searchValue.toLowerCase())
        );
      } else if (searchType === "email") return emp.email.toLowerCase().includes(searchValue.toLowerCase());
      else if (searchType === "phone") return emp.phone?.includes(searchValue);
      else if (searchType === "status") return emp.status === searchValue;
      return true;
    });

    setFilteredEmployees(filtered);
  }, [searchValue, searchType, employees]);

  // Initialize editable data
  useEffect(() => {
    if (selectedEmployee) {
      setEditableData({
        empId: selectedEmployee.empId || "",
        position: selectedEmployee.position || "",
        salary: Number(selectedEmployee.salary) || 0,
        role: selectedEmployee.role || "",
        department: selectedEmployee.department || "",
        status: selectedEmployee.status || "",
        loginStatus: selectedEmployee.login?.status || "",
      });
    } else setEditableData({});
  }, [selectedEmployee]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditableData((prev) => ({ ...prev, [name]: name === "salary" ? Number(value) : value }));
  };

  const handleUpdate = () => {
    setError(null);
    const payload = { ...editableData, login: { status: editableData.loginStatus } };
    fetch(`http://localhost:8080/hr/updateEmp?id=${editableData.empId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update employee");
        return res.json();
      })
      .then((updatedEmp) => {
        setSelectedEmployee(updatedEmp);
        setEmployees((prev) => prev.map((emp) => (emp.empId === updatedEmp.empId ? updatedEmp : emp)));
        alert("✅ Employee updated successfully!");
      })
      .catch((err) => setError(err.message));
  };

  const handleNewChange = (e) => {
    const { name, value } = e.target;
    setNewEmployee((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddEmployee = () => {
    setError(null);
    fetch("http://localhost:8080/hr/addEmployee", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEmployee),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to add employee");
        return res.json();
      })
      .then((data) => {
        setEmployees((prev) => [...prev, data]);
        setFilteredEmployees((prev) => [...prev, data]);
        setShowAddModal(false);
        setNewEmployee({ firstName: "", lastName: "", email: "" });
        alert("✅ Employee added successfully!");
      })
      .catch((err) => setError(err.message));
  };

  if (error) return <div className="error-message">Error: {error}</div>;

  // EDIT VIEW
  if (selectedEmployee)
    return (
      <div className="employee-container">
        <button className="back-btn" onClick={() => setSelectedEmployee(null)}>
          ← Back
        </button>

        <div className="employee-boxes">
          <div className="employee-box">
            <h3>Employee Info</h3>
            <p><strong>First Name:</strong> {selectedEmployee.firstName}</p>
            <p><strong>Last Name:</strong> {selectedEmployee.lastName}</p>
            <p><strong>Email:</strong> {selectedEmployee.email}</p>
            <p><strong>Phone:</strong> {selectedEmployee.phone}</p>
            <p><strong>Gender:</strong> {selectedEmployee.gender}</p>
            <p><strong>DOB:</strong> {selectedEmployee.dob ? new Date(selectedEmployee.dob).toLocaleDateString("en-GB") : ""}</p>
          </div>

          <div className="employee-box">
            <h3>Edit Info</h3>

            {["position", "role", "department", "status", "loginStatus"].map((field) => (
              <label key={field}>
                {field.charAt(0).toUpperCase() + field.slice(1)}:
                <select name={field} value={editableData[field] || ""} onChange={handleChange}>
                  <option value="">Select {field}</option>
                  {field === "position" && ["Intern", "Junior Developer", "Developer", "Senior Developer"].map((p) => <option key={p} value={p}>{p}</option>)}
                  {field === "role" && [
                    "Software Engineer","Frontend Developer","Backend Developer","Full Stack Developer","UI/UX Designer","DevOps Engineer","QA/Tester","Data Engineer","Data Scientist","Machine Learning Engineer","Cloud Engineer","Product Manager","Project Manager","Business Analyst","System Administrator","Technical Lead","Team Lead","HR Manager","Recruiter","Finance Executive", "Technical Support","Intern"
                  ].map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}

                  {field === "department" && [
                    "Development", "Frontend Development", "Backend Development", "Full Stack Development", "QA & Testing", "DevOps", "Project Management", "Business Analysis", "Technical Support", "Cloud Engineering", "Data Engineering", "Data Science", "HR"
                  ].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}

                  {field === "status" && [
                    "ACTIVE", "ON_LEAVE", "INACTIVE", "PROBATION", "TERMINATED", "RESIGNED", "RETIRED", "SUSPENDED", "TRAINING", "CONTRACT"
                  ].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}

                  {field === "loginStatus" && ["ACTIVE", "INACTIVE"].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            ))}

            <label>
              Salary:
              <input type="number" name="salary" value={editableData.salary || 0} onChange={handleChange}
                onFocus={() => setSalaryFocused(true)} onBlur={() => setSalaryFocused(false)} />
            </label>

            {salaryFocused && (
              <div className="increment-container">
                <input type="number" placeholder="Custom %" value={incrementValue} onChange={(e) => setIncrementValue(Number(e.target.value))} />
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const current = Number(editableData.salary) || 0;
                    const updated = Math.round(current + (current * incrementValue) / 100);
                    handleChange({ target: { name: "salary", value: updated } });
                    setIncrementValue(0);
                  }}
                >Apply</button>
              </div>
            )}

            <div className="update-btn-container">
              <button className="update-btn" onClick={handleUpdate}>Update</button>
            </div>
          </div>
        </div>
      </div>
    );

  // LIST VIEW
  return (
    <div className="employee-container">
      <button className="add-employee-btn" onClick={() => setShowAddModal(true)}>Add Employee</button>

      <div className="search-bar-wrapper">
        <div className={`search-bar ${searchType ? "active" : ""}`}>
          <select value={searchType} onChange={(e) => { setSearchType(e.target.value); setSearchValue(""); }}>
            <option value="" disabled hidden>Search</option>
            <option value="name">Name</option>
            <option value="email">Email</option>
            <option value="phone">Phone</option>
            <option value="status">Status</option>
          </select>

          {searchType === "status" ? (
            <select
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            >
              <option value="" disabled hidden>
                Select Status
              </option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="ON_LEAVE">ON_LEAVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="PROBATION">PROBATION</option>
              <option value="TRAINING">TRAINING</option>
              <option value="CONTRACT">CONTRACT</option>
              <option value="SUSPENDED">SUSPENDED</option>
              <option value="TERMINATED">TERMINATED</option>
              <option value="RESIGNED">RESIGNED</option>
              <option value="RETIRED">RETIRED</option>
            </select>
          ) : searchType ? (
            <input
              type="text"
              placeholder="Type to search..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          ) : null}

        </div>
      </div>

      <div className="employee-grid">
        {filteredEmployees.map((emp) => (
          <div key={emp.empId} className="employee-card" onClick={() => setSelectedEmployee(emp)}>
            <h3>{emp.firstName + " " + emp.lastName}</h3>
            <p>ID: {emp.empId}</p>
            <p>Email: {emp.email}</p>
            <p>Phone: {emp.phone}</p>
          </div>
        ))}
      </div>

      {showAddModal && (
        <>
          <div className="overlay"></div>
          <div className="add-modal">
            <h2>Add Employee</h2>
            {["firstName", "lastName", "email"].map(field => (
              <input key={field} type={field === "email" ? "email" : "text"} name={field} placeholder={field.charAt(0).toUpperCase() + field.slice(1)} value={newEmployee[field]} onChange={handleNewChange} />
            ))}
            <div className="modal-buttons">
              <button onClick={handleAddEmployee} className="update-btn">Save</button>
              <button onClick={() => setShowAddModal(false)} className="cancel-btn">Cancel</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ExistingEmployee;

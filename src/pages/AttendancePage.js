import React, { useState, useEffect } from "react";
import "../styles/Attendance.css";

const AttendancePage = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [employeeId, setEmployeeId] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  // Fetch attendance records
  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:8080/hr/attendance");
      const data = await res.json();
      setAttendanceData(data);
    } catch (err) {
      setError("Failed to load attendance records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  // Mark attendance
  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    if (!employeeId || !date || !status) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await fetch("http://localhost:8080/hr/markAttendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId, date, status }),
      });
      if (!res.ok) throw new Error("Failed to mark attendance");

      alert("Attendance marked successfully!");
      setEmployeeId("");
      setDate("");
      setStatus("");
      fetchAttendance();
    } catch (err) {
      alert(err.message);
    }
  };

  // Filtered data
  const filteredData = attendanceData.filter(
    (a) =>
      a.employeeId?.toString().includes(search) ||
      a.employeeName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="attendance-container">
      {/* Back Button */}
      <button
        className="back-btn"
        onClick={() => window.history.back()}
      >
        ← Back
      </button>

      {/* Top Bar */}
      <div className="attendance-search-bar">
        <input
          type="text"
          placeholder="Search by ID or Name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Add Attendance Button */}
      <button
        className="add-attendance-btn"
        onClick={() => document.getElementById("mark-modal").showModal()}
      >
        + Mark Attendance
      </button>

      {/* Attendance Records */}
      {loading ? (
        <p style={{ textAlign: "center", marginTop: "180px" }}>
          Loading attendance records...
        </p>
      ) : error ? (
        <p style={{ color: "red", textAlign: "center" }}>{error}</p>
      ) : (
        <div className="attendance-grid">
          {filteredData.length > 0 ? (
            filteredData.map((a) => (
              <div key={`${a.employeeId}-${a.date}`} className="attendance-card">
                <h3>{a.employeeName || "Unknown"}</h3>
                <p>ID: {a.employeeId}</p>
                <p>Date: {a.date}</p>
                <span
                  className={`status-badge ${
                    a.status === "PRESENT"
                      ? "status-present"
                      : a.status === "ABSENT"
                      ? "status-absent"
                      : "status-leave"
                  }`}
                >
                  {a.status}
                </span>
              </div>
            ))
          ) : (
            <p style={{ textAlign: "center", width: "100%", marginTop: "50px" }}>
              No attendance records found
            </p>
          )}
        </div>
      )}

      {/* Attendance Modal */}
      <dialog id="mark-modal" className="attendance-modal">
        <h3>Mark Attendance</h3>
        <form onSubmit={handleMarkAttendance}>
          <input
            type="text"
            placeholder="Employee ID"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="" disabled hidden>
              Select Status
            </option>
            <option value="PRESENT">PRESENT</option>
            <option value="ABSENT">ABSENT</option>
            <option value="ON_LEAVE">ON_LEAVE</option>
            <option value="WORK_FROM_HOME">WORK_FROM_HOME</option>
            <option value="HALF_DAY">HALF_DAY</option>
          </select>

          <div className="modal-buttons">
            <button type="submit" className="mark-btn">
              Submit
            </button>
            <button
              type="button"
              className="cancel-btn"
              onClick={() => document.getElementById("mark-modal").close()}
            >
              Cancel
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
};

export default AttendancePage;

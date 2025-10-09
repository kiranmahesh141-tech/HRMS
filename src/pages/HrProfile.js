import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Dashboard.css";

const HrProfile = () => {
  const [hr, setHr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Fetch HR details
  useEffect(() => {
    axios
      .get("http://localhost:8080/emp/getme", { withCredentials: true })
      .then((res) => {
        setHr(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setMessage("Unable to load HR details. Are you logged in?");
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setHr({ ...hr, [name]: value });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    axios
      .put("http://localhost:8080/emp/updateme", hr, { withCredentials: true })
      .then((res) => {
        setHr(res.data);
        setMessage("Profile updated successfully!");
      })
      .catch((err) => {
        console.error(err);
        setMessage("Error updating profile");
      });
  };

  if (loading || !hr) return <div className="content">Loading profile...</div>;

  return (
    <div className="profile-content">
      <div className="profile-columns">
        <div className="profile-noneditable">
          <p>
            <strong>Employee ID:</strong> {hr.empId || ""}
          </p>
          <p>
            <strong>Role:</strong> {hr.role || ""}
          </p>
          <p>
            <strong>Department:</strong> {hr.department || ""}
          </p>
          <p>
            <strong>Position:</strong> {hr.position || ""}
          </p>
          <p>
            <strong>Status:</strong> {hr.status || ""}
          </p>
          <p>
            <strong>Salary:</strong> {hr.salary || ""}
          </p>
        </div>
        <div className="profile-editable">
          <label>
            First Name:
            <input
              type="text"
              name="firstName"
              value={hr.firstName || ""}
              onChange={handleChange}
            />
          </label>
          <label>
            Last Name:
            <input
              type="text"
              name="lastName"
              value={hr.lastName || ""}
              onChange={handleChange}
            />
          </label>
          <label>
            Email:
            <input
              type="email"
              name="email"
              value={hr.email || ""}
              onChange={handleChange}
            />
          </label>
          <label>
            Phone:
            <input
              type="tel"
              name="phone"
              value={hr.phone || ""}
              onChange={handleChange}
            />
          </label>
          <label>
            Date of Birth:
            <input
              type="date"
              name="dob"
              value={hr.dob || ""}
              onChange={handleChange}
            />
          </label>
          <label>
            Gender:
            <select
              name="gender"
              value={hr.gender || ""}
              onChange={handleChange}
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </label>
        </div>

       
        
      </div>

      <button type="button" className="update-btn" onClick={handleUpdate}>
        Update
      </button>

      {message && <p className="update-message">{message}</p>}
    </div>
  );
};

export default HrProfile;

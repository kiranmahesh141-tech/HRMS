import "../styles/Dashboard.css";
import Logout from "../components/Logout";
import { useState, useEffect } from "react";
import { NavLink, Outlet } from "react-router-dom";

function HRDashboard({ setIsAuthenticated }) {
  const [loggingOut, setLoggingOut] = useState(false);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShow(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="menu-container">
          <ul className="menu">
            <li>
              <NavLink to="profile" className={({ isActive }) => isActive ? "active" : ""}>
                Profile
              </NavLink>
            </li>
            <li>
              <NavLink to="Recruit" className={({ isActive }) => isActive ? "active" : ""}>
                Recruitment & Onboarding
              </NavLink>
            </li>
            <li>
              <NavLink to="attendance" className={({ isActive }) => isActive ? "active" : ""}>
                Attendance & Leave Management
              </NavLink>
            </li>
            <li>
              <NavLink to="existing" className={({ isActive }) => isActive ? "active" : ""}>
                Existing Employee Registration
              </NavLink>
            </li>
          </ul>
        </div>

        {/* User Info Section */}
        <div className="user-info">
          <span className="avatar">👤</span>
          <span className="username">HR</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {show && <h1 className="welcome-msg">Welcome HR</h1>}

        {/* Logout Section */}
        <div className="logout-section">
          {!loggingOut ? (
            <button className="logoutbtn" onClick={() => setLoggingOut(true)}>
              Logout
            </button>
          ) : (
            <Logout setIsAuthenticated={setIsAuthenticated} />
          )}
        </div>

        <Outlet />
      </div>
    </div>
  );
}

export default HRDashboard;

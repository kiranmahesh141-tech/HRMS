import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "../styles/Login.css";

function Login({ setIsAuthenticated }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:8080/user/login",
        { identifier, password },
        { withCredentials: true }
      );

      const { status, role, id } = res.data;

      if (status?.toLowerCase() !== "success") {
        showToast("Invalid credentials!", "error");
        return;
      }

      localStorage.setItem("role", role);
      localStorage.setItem("userId", id);
      localStorage.setItem("isAuthenticated", "true");

      if (setIsAuthenticated) setIsAuthenticated(true);

      const normalizedRole = role.toLowerCase();
      if (normalizedRole === "hr") navigate("/hr-dashboard");
      else if (normalizedRole === "emp") navigate("/emp-dashboard");
      else navigate("/");

      showToast("Login successful!", "success");
    } catch (error) {
      console.error(error.response?.data || error.message);
      let errorMessage = "Something went wrong!";
      if (error.response?.data?.message) errorMessage = error.response.data.message;
      else if (typeof error.response?.data === "string") errorMessage = error.response.data;
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wrapper">
      <div className="logo">HRMS</div>
      <div className="login-container">
        <div className="login-box">
          <h2>HRMS</h2>
          <form onSubmit={handleLogin} className="login-form">
            <input
              type="text"
              placeholder="Username or Email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className="login-input"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="login-input"
            />
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
          <p>
            Don’t have an account? <Link to="/register">Register</Link>
          </p>
        </div>
      </div>
      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  );
}

export default Login;

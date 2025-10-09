import './App.css';
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import RegSuccess from './components/regsucc';
import HRDashboard from './pages/HrDashboard';
import EmpDashboard from './pages/EmpDashboard';
import Recruit from './pages/Recruit';
import HrProfile from "./pages/HrProfile";
import ExistingEmployee from "./pages/ExistingEmployee";

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const auth = localStorage.getItem("isAuthenticated") === "true";
    setIsAuthenticated(auth);
    setCheckingAuth(false);
  }, []);

  if (checkingAuth) {
    return <div>Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route
        path="/login"
        element={<Login setIsAuthenticated={setIsAuthenticated} />}
      />

      <Route path="/register" element={<Register />} />
      <Route path="/regsucc" element={<RegSuccess />} />

      {/* HR Dashboard with nested routes */}
      <Route
        path="/hr-dashboard"
        element={
          isAuthenticated ? (
            <HRDashboard setIsAuthenticated={setIsAuthenticated} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route path="profile" element={<HrProfile />} />
        <Route path="Recruit" element={<Recruit />} />
      </Route>

      {/* Employee Dashboard */}
      <Route
        path="/emp-dashboard"
        element={
          isAuthenticated ? (
            <EmpDashboard setIsAuthenticated={setIsAuthenticated} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route path="/hr-dashboard" element={
  isAuthenticated ? (
    <HRDashboard setIsAuthenticated={setIsAuthenticated} />
  ) : (
    <Navigate to="/login" replace />
  )
}>
  <Route path="profile" element={<HrProfile />} />
  <Route path="Recruit" element={<Recruit />} />
  <Route path="existing" element={<ExistingEmployee />} /> {/* <-- add this */}
</Route>

    </Routes>
  );
};

export default App;

import "../styles/Recruit.css";
import { useState, useEffect, useCallback } from "react";
import debounce from "lodash/debounce";

function Recruit() {
  const [candidates, setCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [error, setError] = useState(null);
  const [searchType, setSearchType] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [roleInputFor, setRoleInputFor] = useState(null);
  const [roleValue, setRoleValue] = useState("");
  const [updatingCandidateId, setUpdatingCandidateId] = useState(null);
  const [actionAnimating, setActionAnimating] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // success/error color

  const API_BASE = "http://localhost:8080/hr";

  async function fetchJSON(url, options = {}) {
    const res = await fetch(url, options);
    let data;
    try {
      data = await res.json();
    } catch {
      throw new Error("Invalid server response");
    }
    if (!res.ok)
      throw new Error(data.error || data.message || "Something went wrong");
    return data;
  }

  // Load all candidates
  useEffect(() => {
    loadCandidates();
  }, []);

  async function loadCandidates() {
    setLoadingCandidates(true);
    setError(null);
    try {
      const data = await fetchJSON(`${API_BASE}/getAllUsers`);
      setCandidates(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingCandidates(false);
    }
  }

  // Update candidate status
  async function updateCandidateStatus(iid, status, role = "") {
    setUpdatingCandidateId(iid);
    setActionAnimating(iid);
    setTimeout(() => setActionAnimating(null), 1000);

    try {
      const url = `${API_BASE}/update-status?id=${iid}&status=${status}&role=${role}`;
      const updatedUser = await fetchJSON(url, { method: "PUT" });

      showMessage(`✅ Status updated to "${status}" for candidate ${iid}.`, "success");

      setCandidates((prev) =>
        prev.map((c) => (c.iid === iid ? updatedUser : c))
      );

      setRoleInputFor(null);
      setRoleValue("");
    } catch (err) {
      showMessage(err.message, "error");
    } finally {
      setUpdatingCandidateId(null);
    }
  }

  // Floating message
  const showMessage = (msg, type = "success") => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 5000);
  };

  // Search functionality
  const searchUser = useCallback(async (value, type) => {
    setSearchResult(null);
    if (!value.trim()) return;

    let url = "";
    if (type === "email")
      url = `${API_BASE}/searchEmail?email=${encodeURIComponent(value)}`;
    else if (type === "phone")
      url = `${API_BASE}/searchPhone?phone=${encodeURIComponent(value)}`;
    else if (type === "name")
      url = `${API_BASE}/searchName?fullName=${encodeURIComponent(value)}`;
    else if (type === "status")
      url = `${API_BASE}/searchStatus?status=${encodeURIComponent(value)}`;

    try {
      const data = await fetchJSON(url);
      if (!Array.isArray(data) || data.length === 0)
        showMessage("⚠️ No user found", "error");
      else setSearchResult(data);
    } catch (err) {
      showMessage(err.message, "error");
    }
  }, []);

  const debouncedSearch = useCallback(debounce(searchUser, 300), [searchUser]);

  useEffect(() => {
    if (searchType && searchValue) debouncedSearch(searchValue, searchType);
    else setSearchResult(null);
    return debouncedSearch.cancel;
  }, [searchValue, searchType, debouncedSearch]);

  // Status badge
  const renderStatusBadge = (status) => {
    if (!status) return <span className="status-badge onhold">ONHOLD</span>;
    const lower = status.toLowerCase();
    if (lower === "selected")
      return <span className="status-badge selected">SELECTED</span>;
    if (lower === "rejected")
      return <span className="status-badge rejected">REJECTED</span>;
    return <span className="status-badge onhold">ONHOLD</span>;
  };

  // Action buttons
  const renderActionButtons = (candidate) => {
    const status = candidate.status || "ONHOLD";
    if (updatingCandidateId === candidate.iid)
      return <div className="saving-spinner"></div>;

    if (status === "ONHOLD") {
      if (roleInputFor === candidate.iid) {
        return (
          <div className="role-input">
            <select
              value={roleValue}
              onChange={(e) => setRoleValue(e.target.value)}
            >
              <option value="">Select Role</option>
              <option value="Software Engineer">Software Engineer</option>
              <option value="Senior Software Engineer">Senior Software Engineer</option>
              <option value="Tech Lead">Tech Lead</option>
              <option value="QA Engineer">QA Engineer</option>
              <option value="DevOps Engineer">DevOps Engineer</option>
              <option value="UI/UX Designer">UI/UX Designer</option>
              <option value="Product Manager">Product Manager</option>
              <option value="Project Manager">Project Manager</option>
              <option value="Business Analyst">Business Analyst</option>
              <option value="Support Engineer">Support Engineer</option>
              <option value="HR">HR</option>
              <option value="Finance">Finance</option>
            </select>
            <button
              onClick={() =>
                updateCandidateStatus(candidate.iid, "selected", roleValue)
              }
              disabled={!roleValue.trim()}
            >
              Confirm
            </button>
            <button onClick={() => setRoleInputFor(null)}>Cancel</button>
          </div>
        );
      }
      return (
        <>
          <button
            className="status-btn select"
            onClick={() => setRoleInputFor(candidate.iid)}
          >
            Select
          </button>
          <button
            className="status-btn reject"
            onClick={() => updateCandidateStatus(candidate.iid, "rejected")}
          >
            Reject
          </button>
        </>
      );
    } else if (status === "selected") {
      return <button className="status-btn active">✅ Selected</button>;
    } else if (status === "rejected") {
      return <button className="status-btn active reject">❌ Rejected</button>;
    }
  };

  // Candidate card
  const renderCandidateCard = (c) => (
    <div
      key={c.iid}
      className={`candidate-card ${actionAnimating === c.iid ? "animate" : ""}`}
    >
      <h3>{`${c.firstName || ""} ${c.lastName || ""}`.trim() || "No Name"}</h3>
      <p>ID: {c.iid || "N/A"}</p>
      <p>Email: {c.email || "No Email"}</p>
      <p>Phone: {c.phone || "No Phone"}</p>
      <div className="status-line">{renderStatusBadge(c.status)}</div>
      <div className="status-buttons">{renderActionButtons(c)}</div>
    </div>
  );

  const candidatesToShow = searchResult || candidates;

  return (
    <>
      {message && (
        <div className={`floating-message ${messageType}`}>{message}</div>
      )}

      {/* Search bar */}
      <div className="navbar">
        <div className={`search-bar ${searchType ? "active" : ""}`}>
          <select
            className={searchType ? "shrunk" : ""}
            value={searchType}
            onChange={(e) => {
              setSearchType(e.target.value);
              setSearchValue("");
              setSearchResult(null);
            }}
          >
            <option value="" disabled hidden>
              search
            </option>
            <option value="name">Name</option>
            <option value="email">Email</option>
            <option value="phone">Phone</option>
            <option value="status">Status</option>
          </select>

          {searchType &&
            (searchType === "status" ? (
              <select
                className="input-field"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              >
                <option value="" disabled hidden>
                  Select status
                </option>
                <option value="ONHOLD">ONHOLD</option>
                <option value="selected">SELECTED</option>
                <option value="rejected">REJECTED</option>
              </select>
            ) : (
              <input
                type="text"
                placeholder="Type to search..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            ))}
        </div>
      </div>

      {/* Candidate cards */}
      {loadingCandidates ? (
        <div className="loading">Loading candidates...</div>
      ) : error ? (
        <div className="error">{error}</div>
      ) : (
        <div className="candidate-grid">{candidatesToShow.map(renderCandidateCard)}</div>
      )}
    </>
  );
}

export default Recruit;

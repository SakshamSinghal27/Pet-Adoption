import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./AdminDashboard.css";

const TABS = ["Adoption Requests", "Add Pet"];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [requests, setRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [petForm, setPetForm] = useState({ name: "", species: "Dog", breed: "", age: "", gender: "Male", description: "", image: "" });
  const [petMsg, setPetMsg] = useState("");

  const headers = { Authorization: `Bearer ${user.token}` };

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = filterStatus ? { status: filterStatus } : {};
      const { data } = await axios.get("/api/adoptions", { headers, params });
      setRequests(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (tab === 0) fetchRequests(); }, [tab, filterStatus]);

  const updateRequest = async (id, status, reviewNote = "") => {
    try {
      await axios.put(`/api/adoptions/${id}`, { status, reviewNote }, { headers });
      fetchRequests();
    } catch (err) { alert(err.response?.data?.message || "Error updating request"); }
  };

  const addPet = async (e) => {
    e.preventDefault(); setPetMsg("");
    try {
      await axios.post("/api/pets", { ...petForm, age: Number(petForm.age) }, { headers });
      setPetMsg("✅ Pet added successfully!");
      setPetForm({ name: "", species: "Dog", breed: "", age: "", gender: "Male", description: "", image: "" });
    } catch (err) { setPetMsg("❌ " + (err.response?.data?.message || "Failed to add pet")); }
  };

  const statusBadge = { Pending: "badge-pending", Approved: "badge-approved", Rejected: "badge-rejected" };

  return (
    <div className="admin-page">
      <h1>Admin Dashboard</h1>

      <div className="admin-tabs">
        {TABS.map((t, i) => (
          <button key={i} className={`tab-btn ${tab === i ? "active" : ""}`} onClick={() => setTab(i)}>{t}</button>
        ))}
      </div>

      {/* Adoption Requests Tab */}
      {tab === 0 && (
        <div>
          <div className="admin-filter-bar">
            <span>Filter by status:</span>
            {["", "Pending", "Approved", "Rejected"].map((s) => (
              <button key={s} className={`filter-chip ${filterStatus === s ? "active" : ""}`}
                onClick={() => setFilterStatus(s)}>
                {s || "All"}
              </button>
            ))}
          </div>

          {loading ? <p className="center-msg">Loading...</p> : requests.length === 0 ? (
            <p className="center-msg">No requests found.</p>
          ) : (
            <div className="admin-requests">
              {requests.map((req) => (
                <div key={req._id} className="admin-req-card">
                  <div className="req-top">
                    <div>
                      <h3>{req.pet?.name} <span className="req-species">({req.pet?.species})</span></h3>
                      <p className="req-adopter">👤 {req.adopter?.name} — {req.adopter?.email}</p>
                      {req.adopter?.phone && <p className="req-adopter">📞 {req.adopter.phone}</p>}
                    </div>
                    <span className={`badge ${statusBadge[req.status]}`}>{req.status}</span>
                  </div>
                  {req.message && <p className="req-note">Applicant note: <em>{req.message}</em></p>}
                  <p className="req-date">Submitted: {new Date(req.createdAt).toLocaleDateString()}</p>

                  {req.status === "Pending" && (
                    <div className="req-actions">
                      <button className="action-btn approve" onClick={() => updateRequest(req._id, "Approved")}>✅ Approve</button>
                      <button className="action-btn reject"
                        onClick={() => { const note = prompt("Reason for rejection (optional):") || ""; updateRequest(req._id, "Rejected", note); }}>
                        ❌ Reject
                      </button>
                    </div>
                  )}
                  {req.reviewNote && <p className="req-review">Review note: {req.reviewNote}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Pet Tab */}
      {tab === 1 && (
        <div className="add-pet-form">
          <h2>Add New Pet</h2>
          {petMsg && <p className={`pet-msg ${petMsg.startsWith("✅") ? "success" : "error"}`}>{petMsg}</p>}
          <form onSubmit={addPet}>
            <div className="form-grid">
              <input className="form-inp" placeholder="Pet Name *" value={petForm.name}
                onChange={(e) => setPetForm({ ...petForm, name: e.target.value })} required />
              <select className="form-inp" value={petForm.species}
                onChange={(e) => setPetForm({ ...petForm, species: e.target.value })}>
                {["Dog","Cat","Bird","Rabbit","Other"].map((s) => <option key={s}>{s}</option>)}
              </select>
              <input className="form-inp" placeholder="Breed" value={petForm.breed}
                onChange={(e) => setPetForm({ ...petForm, breed: e.target.value })} />
              <input className="form-inp" type="number" placeholder="Age (years) *" value={petForm.age}
                onChange={(e) => setPetForm({ ...petForm, age: e.target.value })} required min={0} />
              <select className="form-inp" value={petForm.gender}
                onChange={(e) => setPetForm({ ...petForm, gender: e.target.value })}>
                <option>Male</option><option>Female</option>
              </select>
              <input className="form-inp" placeholder="Image URL (optional)" value={petForm.image}
                onChange={(e) => setPetForm({ ...petForm, image: e.target.value })} />
            </div>
            <textarea className="form-inp textarea" placeholder="Description" rows={4}
              value={petForm.description}
              onChange={(e) => setPetForm({ ...petForm, description: e.target.value })} />
            <button className="submit-pet-btn" type="submit">Add Pet</button>
          </form>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./MyRequests.css";

const statusStyle = {
  Pending: { bg: "#fff8e1", color: "#d29922", label: "⏳ Pending" },
  Approved: { bg: "#eafbee", color: "#2ea043", label: "✅ Approved" },
  Rejected: { bg: "#fff0f0", color: "#f85149", label: "❌ Rejected" },
};

export default function MyRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("/api/adoptions/mine", { headers: { Authorization: `Bearer ${user.token}` } })
      .then((r) => setRequests(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="center-msg">Loading your requests...</p>;

  return (
    <div className="requests-page">
      <h1>My Adoption Requests</h1>
      {requests.length === 0 ? (
        <p className="center-msg">You haven't submitted any adoption requests yet.</p>
      ) : (
        <div className="requests-list">
          {requests.map((req) => {
            const s = statusStyle[req.status] || statusStyle.Pending;
            return (
              <div key={req._id} className="request-card">
                <div className="req-pet-info">
                  <div className="req-pet-emoji">
                    {req.pet?.species === "Dog" ? "🐶" : req.pet?.species === "Cat" ? "🐱" : req.pet?.species === "Bird" ? "🐦" : "🐾"}
                  </div>
                  <div>
                    <h3>{req.pet?.name || "Unknown Pet"}</h3>
                    <p>{req.pet?.species} • {req.pet?.breed}</p>
                  </div>
                </div>
                <div className="req-status" style={{ background: s.bg, color: s.color }}>{s.label}</div>
                {req.message && <p className="req-message">Your note: {req.message}</p>}
                {req.reviewNote && <p className="req-review-note">Review note: {req.reviewNote}</p>}
                <p className="req-date">Submitted: {new Date(req.createdAt).toLocaleDateString()}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

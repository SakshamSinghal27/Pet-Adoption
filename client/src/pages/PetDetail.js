import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./PetDetail.css";

export default function PetDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pet, setPet] = useState(null);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`/api/pets/${id}`).then((r) => setPet(r.data)).catch(() => navigate("/"));
  }, [id]);

  const submitRequest = async () => {
    if (!user) return navigate("/login");
    setLoading(true); setError("");
    try {
      await axios.post("/api/adoptions", { petId: id, message },
        { headers: { Authorization: `Bearer ${user.token}` } });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit request");
    } finally { setLoading(false); }
  };

  if (!pet) return <p className="center-msg">Loading...</p>;

  const statusColor = { Available: "#2ea043", Pending: "#d29922", Adopted: "#6e7681" };

  return (
    <div className="detail-page">
      <button className="back-link" onClick={() => navigate("/")}>← Back to Pets</button>
      <div className="detail-card">
        <div className="detail-img-wrap">
          {pet.image ? (
            <img src={pet.image} alt={pet.name} className="detail-img" />
          ) : (
            <div className="detail-img-placeholder">
              {pet.species === "Dog" ? "🐶" : pet.species === "Cat" ? "🐱" : pet.species === "Bird" ? "🐦" : pet.species === "Rabbit" ? "🐰" : "🐾"}
            </div>
          )}
        </div>
        <div className="detail-info">
          <div className="detail-header">
            <h1>{pet.name}</h1>
            <span className="detail-status" style={{ background: statusColor[pet.status] }}>{pet.status}</span>
          </div>
          <div className="detail-meta">
            <span>🐾 {pet.species}</span>
            <span>🔬 {pet.breed}</span>
            <span>🎂 {pet.age} yr{pet.age !== 1 ? "s" : ""} old</span>
            <span>{pet.gender === "Male" ? "♂️" : "♀️"} {pet.gender}</span>
          </div>
          {pet.description && <p className="detail-desc">{pet.description}</p>}

          {pet.status === "Available" && (
            <div className="adoption-form">
              <h3>Request Adoption</h3>
              {submitted ? (
                <p className="success-msg">✅ Your adoption request has been submitted! We'll get back to you soon.</p>
              ) : (
                <>
                  {error && <p className="error-msg">{error}</p>}
                  <textarea className="msg-input" placeholder="Tell us a bit about yourself and why you'd like to adopt this pet..."
                    value={message} onChange={(e) => setMessage(e.target.value)} rows={4} />
                  <button className="adopt-btn" onClick={submitRequest} disabled={loading}>
                    {loading ? "Submitting..." : user ? "Submit Adoption Request" : "Login to Adopt"}
                  </button>
                </>
              )}
            </div>
          )}
          {pet.status === "Pending" && <p className="status-note">⏳ This pet has a pending adoption request.</p>}
          {pet.status === "Adopted" && <p className="status-note">🏠 This pet has found a home!</p>}
        </div>
      </div>
    </div>
  );
}

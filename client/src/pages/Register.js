import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AuthPages.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try { await register(form); navigate("/"); }
    catch (err) { setError(err.response?.data?.message || "Registration failed"); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-box">
        <h2>🐾 Create Account</h2>
        {error && <p className="auth-err">{error}</p>}
        <form onSubmit={handleSubmit}>
          <input className="auth-inp" type="text" placeholder="Full Name" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="auth-inp" type="email" placeholder="Email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="auth-inp" type="text" placeholder="Phone (optional)" value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className="auth-inp" type="text" placeholder="Address (optional)" value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <input className="auth-inp" type="password" placeholder="Password (min 6 chars)" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <button className="auth-submit" disabled={loading}>{loading ? "Creating..." : "Create Account"}</button>
        </form>
        <p className="auth-switch">Already registered? <Link to="/login">Sign In</Link></p>
      </div>
    </div>
  );
}

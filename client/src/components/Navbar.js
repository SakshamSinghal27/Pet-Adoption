import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">🐾 PetAdopt</Link>
      <div className="nav-links">
        <Link to="/">Browse Pets</Link>
        {user && <Link to="/my-requests">My Requests</Link>}
        {user?.role === "admin" && <Link to="/admin">Admin</Link>}
        {user ? (
          <button className="nav-btn" onClick={() => { logout(); navigate("/"); }}>Logout</button>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="nav-register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

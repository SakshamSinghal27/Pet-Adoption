import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Home.css";

const SPECIES = ["All", "Dog", "Cat", "Bird", "Rabbit", "Other"];
const GENDERS = ["All", "Male", "Female"];

export default function Home() {
  const navigate = useNavigate();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: "", species: "", gender: "", minAge: "", maxAge: "" });

  const fetchPets = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.species && filters.species !== "All") params.species = filters.species;
      if (filters.gender && filters.gender !== "All") params.gender = filters.gender;
      if (filters.minAge) params.minAge = filters.minAge;
      if (filters.maxAge) params.maxAge = filters.maxAge;
      const { data } = await axios.get("/api/pets", { params });
      setPets(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPets(); }, []);

  const statusColor = { Available: "#2ea043", Pending: "#d29922" };

  return (
    <div className="home">
      <div className="hero">
        <h1>Find Your Perfect Companion 🐾</h1>
        <p>Give a loving home to a pet in need</p>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <input className="filter-input search" placeholder="🔍 Search by name..." value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <select className="filter-input" value={filters.species}
          onChange={(e) => setFilters({ ...filters, species: e.target.value })}>
          {SPECIES.map((s) => <option key={s} value={s === "All" ? "" : s}>{s}</option>)}
        </select>
        <select className="filter-input" value={filters.gender}
          onChange={(e) => setFilters({ ...filters, gender: e.target.value })}>
          {GENDERS.map((g) => <option key={g} value={g === "All" ? "" : g}>{g}</option>)}
        </select>
        <input className="filter-input small" type="number" placeholder="Min age" value={filters.minAge}
          onChange={(e) => setFilters({ ...filters, minAge: e.target.value })} />
        <input className="filter-input small" type="number" placeholder="Max age" value={filters.maxAge}
          onChange={(e) => setFilters({ ...filters, maxAge: e.target.value })} />
        <button className="filter-btn" onClick={fetchPets}>Search</button>
        <button className="filter-btn clear" onClick={() => { setFilters({ search: "", species: "", gender: "", minAge: "", maxAge: "" }); setTimeout(fetchPets, 0); }}>Clear</button>
      </div>

      {/* Results */}
      {loading ? (
        <p className="center-msg">Loading pets...</p>
      ) : pets.length === 0 ? (
        <p className="center-msg">No pets found matching your criteria.</p>
      ) : (
        <div className="pets-grid">
          {pets.map((pet) => (
            <div key={pet._id} className="pet-card" onClick={() => navigate(`/pets/${pet._id}`)}>
              <div className="pet-img-wrap">
                {pet.image ? (
                  <img src={pet.image} alt={pet.name} className="pet-img" />
                ) : (
                  <div className="pet-img-placeholder">
                    {pet.species === "Dog" ? "🐶" : pet.species === "Cat" ? "🐱" : pet.species === "Bird" ? "🐦" : pet.species === "Rabbit" ? "🐰" : "🐾"}
                  </div>
                )}
                <span className="pet-status" style={{ background: statusColor[pet.status] || "#6e7681" }}>{pet.status}</span>
              </div>
              <div className="pet-info">
                <h3>{pet.name}</h3>
                <p>{pet.species} • {pet.breed} • {pet.age} yr{pet.age !== 1 ? "s" : ""} • {pet.gender}</p>
                {pet.description && <p className="pet-desc">{pet.description.slice(0, 60)}{pet.description.length > 60 ? "..." : ""}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

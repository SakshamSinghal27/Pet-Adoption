# 🐾 Pet Adoption and Care Platform

A full-stack responsive web application to manage pet adoption, featuring complete CRUD operations, dynamic search & filtering, role-based access, and a real-time adoption status tracking system.

![Tech Stack](https://img.shields.io/badge/Stack-MERN-green) ![License](https://img.shields.io/badge/License-MIT-blue)

---

## ✨ Features

### For Users
- **Browse Pets** — View all available pets with photos, species, age, and breed
- **Smart Search & Filters** — Filter by species, gender, age range, or search by name
- **Adoption Requests** — Submit adoption requests with a personal message
- **Track Status** — Monitor all your requests (Pending / Approved / Rejected) in real time
- **JWT Authentication** — Secure register/login with token-based sessions

### For Admins
- **Pet Management** — Add new pets to the platform with full details
- **Request Dashboard** — View all adoption requests, filter by status
- **Approve / Reject** — One-click approval or rejection with optional review notes
- **Auto Status Updates** — Pet status automatically updates (Available → Pending → Adopted)
- **Conflict Resolution** — Auto-rejects other pending requests when one is approved

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Styling | Pure CSS (responsive) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js v16+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone the repo
```bash
git clone https://github.com/SakshamSinghal27/pet-adoption.git
cd pet-adoption
```

### 2. Setup the Server
```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run dev
```

### 3. Setup the Client
```bash
cd client
npm install
npm start
```

App runs at `http://localhost:3000`, API at `http://localhost:5001`

---

## ⚙️ Environment Variables

In `server/.env`:
```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/pet-adoption
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:3000
```

---

## 📁 Project Structure

```
pet-adoption/
├── client/                        # React frontend
│   └── src/
│       ├── components/            # Navbar
│       ├── context/               # AuthContext
│       └── pages/                 # Home, PetDetail, MyRequests, AdminDashboard, Login, Register
└── server/                        # Express backend
    ├── models/                    # User, Pet, Adoption schemas
    ├── routes/                    # /auth, /pets, /adoptions
    ├── middleware/                 # JWT protect + adminOnly
    └── index.js
```

---

## 🔌 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user (protected) |

### Pets
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/pets` | Get all pets (supports `?search=`, `?species=`, `?gender=`, `?minAge=`, `?maxAge=`) |
| GET | `/api/pets/:id` | Get single pet |
| POST | `/api/pets` | Add pet (admin only) |
| PUT | `/api/pets/:id` | Update pet (admin only) |
| DELETE | `/api/pets/:id` | Delete pet (admin only) |

### Adoptions
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/adoptions` | Submit adoption request (protected) |
| GET | `/api/adoptions/mine` | Get my requests (protected) |
| GET | `/api/adoptions` | Get all requests (admin only) |
| PUT | `/api/adoptions/:id` | Approve / Reject request (admin only) |

---

## 👤 Creating an Admin

Register normally, then update the user's role in MongoDB:
```js
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
```

---

## 📸 Screenshots

> Coming soon — run the project locally to see it in action!

---

## 🤝 Contributing

Pull requests are welcome! For major changes, open an issue first.

---

## 📄 License

MIT

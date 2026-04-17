# Beauty Plus — Full Stack Application

A full-stack beauty companion web app with live camera skin analysis, saved scan history, look suggestions, bridal guidance, and personalized improvement tips.

---

## 🗂 Project Structure

```
glowskin/
├── backend/          ← Node.js + Express + NeDB
│   ├── server.js     ← Main API server
│   ├── .env          ← Environment variables
│   ├── data/         ← Auto-created: users.db, analysis.db
│   └── package.json
│
└── frontend/         ← React + Vite
    ├── src/
    │   ├── App.jsx   ← Full React app
    │   └── main.jsx  ← Entry point
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ⚙️ Features

| Feature | Details |
|---|---|
| 🔐 Auth | Register / Login with JWT tokens |
| 🗄 Database | NeDB (file-based, no setup needed) |
| 🔒 Security | bcrypt password hashing, JWT expiry 7 days |
| 🔬 AI Analysis | Live camera + image-based skin type, tone, and concern detection |
| 💄 Style Tips | Personalized makeup + fashion suggestions |
| 🧴 Products | AI-recommended skincare products with reasons |
| 📊 History | All analyses saved with thumbnail, date, full results |
| 👤 Profile | Update name, view account info |
| 📱 Responsive | Works on mobile + desktop |

---

## Local Setup

### Step 1 — Backend

```bash
cd backend
npm install
node server.js
# API running at http://localhost:5000
```

### Step 2 — Frontend

```bash
cd frontend
npm install
npm run dev
# App running at http://localhost:3000
```

Open http://localhost:3000 in your browser. Done!

---

## Deployment

### Backend on Render

This repo now includes [render.yaml](./render.yaml), so Render can read the backend service configuration automatically.

1. Push the repo to GitHub.
2. In Render, create a new Blueprint or Web Service from this repo.
3. Confirm the service uses:
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
4. Set these environment variables in Render:
   - `JWT_SECRET` = any long random secret
   - `FRONTEND_URLS` = your Vercel frontend URL, for example `https://beauty-plus.vercel.app`
   - `ALLOW_VERCEL_PREVIEWS` = `true` if you also want Vercel preview deployments to work
5. Deploy and copy your backend URL, for example `https://beauty-plus-api.onrender.com`

### Frontend on Vercel

1. Import the same GitHub repo into Vercel.
2. Set the **Root Directory** to `frontend`.
3. Set this environment variable in Vercel:
   - `VITE_API_BASE` = your Render backend URL with `/api` added
   - Example: `https://beauty-plus-api.onrender.com/api`
4. Deploy.

### Deployment Order

1. Deploy the backend on Render first.
2. Copy the Render backend URL.
3. Add that URL to Vercel as `VITE_API_BASE`.
4. Deploy the frontend on Vercel.
5. Copy the final Vercel URL and add it back into Render as `FRONTEND_URLS`.
6. Redeploy the Render service once after updating `FRONTEND_URLS`.

---

## 🔑 API ENDPOINTS

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, get JWT token |
| GET | `/api/auth/me` | ✅ | Get current user info |
| PUT | `/api/auth/profile` | ✅ | Update name |
| POST | `/api/analysis` | ✅ | Save analysis result |
| GET | `/api/analysis` | ✅ | Get all user analyses |
| GET | `/api/analysis/:id` | ✅ | Get single analysis |
| DELETE | `/api/analysis/:id` | ✅ | Delete analysis |
| GET | `/api/stats` | ✅ | Get user stats |
| GET | `/api/health` | ❌ | Health check |

---

## 🗄 Database

Uses **NeDB** — a lightweight embedded database (like SQLite but pure JS).
- No installation required
- Data saved in `backend/data/users.db` and `backend/data/analysis.db`
- Files are created automatically on first run
- For production at scale, upgrade to MongoDB Atlas (free tier)

---

## Security Notes

- Passwords are hashed with bcrypt.
- JWT tokens expire in 7 days.
- Set a strong `JWT_SECRET` before production.
- The backend now reads `FRONTEND_URLS` and allows local development URLs automatically.
- If `ALLOW_VERCEL_PREVIEWS=true`, preview deploys from `*.vercel.app` are also allowed.

---

## 🔧 Upgrade to MongoDB (Optional, for scale)

Replace NeDB with MongoDB Atlas (free 512MB):

```bash
cd backend
npm install mongoose
```

Then replace NeDB calls in `server.js` with Mongoose models. 
The rest of the code stays exactly the same.

---

Made with Beauty Plus

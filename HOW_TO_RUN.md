# 🚀 Frontend + Backend dono kaise chalayein (Full Guide)

## Zaroori cheezein (pehle install karo)
1. **Node.js** (v18+) → https://nodejs.org
2. **MongoDB** — do options me se koi ek:
   - **Local:** MongoDB Community install karo → https://www.mongodb.com/try/download/community
   - **Free cloud (aasan):** MongoDB Atlas → https://www.mongodb.com/atlas
     (account banao → free cluster → "Connect" → connection string copy karo)

---

## Option A — Ek command se dono chalao (sabse aasan) ✅

```bash
# Repo root folder me aao (e.g. cd CodeSphere ya cd AB-Talks)

# 1) .env files banao
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2) backend/.env me MONGO_URI aur JWT_SECRET set karo (neeche dekho)

# 3) saare packages install karo (root + backend + frontend)
npm run install:all

# 4) dono ek saath start
npm run dev
```

- Backend chalega:  **http://127.0.0.1:5055**
- Frontend khulega: **http://localhost:5173**  ← ye browser me kholo

---

## Option B — Do alag terminal me (manually)

### Terminal 1 — Backend
```bash
cd backend
cp .env.example .env        # phir .env edit karo
npm install
npm run dev                 # http://127.0.0.1:5055
```

### Terminal 2 — Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

---

## .env kaise bharein

### `backend/.env`
```
PORT=5055
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/abtalks      # local Mongo
# ya Atlas ka string:
# MONGO_URI=mongodb+srv://user:pass@cluster0.xxxx.mongodb.net/abtalks?retryWrites=true&w=majority
JWT_SECRET=koi-bhi-lamba-random-secret-yahan-daalo
CLIENT_URL=http://localhost:5173
GROQ_API_KEY=gsk_...
USE_MOCK_DB=false
```

### `frontend/.env`
```
VITE_API_URL=/api
```

---

## Test karo
1. Browser me **http://localhost:5173** kholo
2. **Register** karo (email + password)
3. Dashboard dikhega → **Community** me apne dost dekho → **Day** submit karo

Mobile pe dekhne ke liye: apne PC ka local IP nikaalo (`ipconfig`/`ifconfig`),
phone ko same WiFi pe rakho, aur `http://<PC-IP>:5173` kholo.
(Dev me frontend `/api` proxy use karta hai jo Vite ke through backend `http://127.0.0.1:5055` par jaata hai.)

---

## Common problems
| Error | Fix |
|-------|-----|
| `MONGO_URI is required` | `backend/.env` bharo |
| `ECONNREFUSED ...27017` | MongoDB start nahi hai (local) ya Atlas string galat |
| CORS error | `backend/.env` me `CLIENT_URL` sahi rakho |
| Frontend API fail | `frontend/.env` me `VITE_API_URL` check karo, backend chalu hai? |
| Port busy | `PORT` ya vite port badlo |

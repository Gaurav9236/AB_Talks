#!/usr/bin/env bash
# Ek baar chalao: .env files banata hai aur saare packages install karta hai.
set -e
cd "$(dirname "$0")"

echo "▶ .env files bana raha hoon (agar nahi hain)..."
[ -f backend/.env ]  || cp backend/.env.example  backend/.env  && echo "  ✓ backend/.env"
[ -f frontend/.env ] || cp frontend/.env.example frontend/.env && echo "  ✓ frontend/.env"

echo "▶ Packages install kar raha hoon (root + backend + frontend)..."
npm install
( cd backend  && npm install )
( cd frontend && npm install )

echo ""
echo "✅ Ho gaya!"
echo "   1) backend/.env me MONGO_URI + JWT_SECRET set karo"
echo "   2) 'npm run dev' chalao (dono ek saath start honge)"
echo "      Frontend: http://localhost:5173"
echo "      Backend : http://127.0.0.1:5055"

FarmAssist Prototype
===================

Contents:
- frontend/ : React + Vite frontend
- backend/  : Node.js + Express backend with sample data
- dataset/  : sample CSV datasets (soil, market, crop rotations)

How to run locally (recommended):
1. Backend:
   - cd backend
   - npm install
   - npm start
   Backend runs on port 5000 by default.

2. Frontend:
   - cd frontend
   - npm install
   - npm run dev
   Frontend dev server runs on port 3000. For API calls during development, you can set up a proxy (or run both and call backend via full URL http://localhost:5000).

Note: This is a minimal prototype for demonstration. It uses in-memory stores and sample JSON files. You will need to replace data ingestion, models, and add persistent DB for production.

Files added:
- frontend/src/main.jsx
- frontend/src/App.jsx
- backend/index.js
- backend/data/*.json
- dataset/*.csv
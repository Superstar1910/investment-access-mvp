# Investment Access MVP

Lean MVP to make investing accessible to everyone: Goal → IPS → Simulator.

## Contents
- `frontend/` — Next.js + Tailwind UI
- `backend/` — FastAPI API with IPS + simulator endpoints

## Local Dev
### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```
### Frontend
```bash
cd frontend
npm i
cp .env.local.example .env.local
npm run dev
```

## Deploy
- **Frontend**: push `frontend/` to Vercel (set `NEXT_PUBLIC_API_BASE` env to your API URL).
- **Backend**: deploy `backend/` to Render/Railway (Python), start command: `uvicorn main:app --host 0.0.0.0 --port 10000`.

## Next Steps
- Add authentication & user accounts.
- Persist IPS + simulations to database (Postgres/Supabase).
- Integrate real market data + brokerage/custody.
- Add rebalancing logic & education modules.
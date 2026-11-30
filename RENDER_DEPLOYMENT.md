# Deploying Raahi360 on Render 🚀

This guide provides simple, step-by-step instructions to get **Raahi360** live on Render in minutes.

---

## Architecture for Render

Raahi360 is configured as a **unified full-stack web service**:
- The React + TypeScript frontend is pre-built into `frontend/dist/`.
- The FastAPI backend serves the REST API (`/api/v1/*`), OpenAPI documentation (`/docs`), and mounts the production frontend at the root (`/`).
- Open-Meteo provides real-time Himalayan weather forecasts, visibility, snow probability, and air quality telemetry with **no external API keys required**.
- The SQLite database with all 29 initial destinations is auto-seeded on deployment.

---

## Step 1: Push Code to GitHub

From the project root:

```bash
cd /Users/parikshit/.gemini/antigravity/scratch/raahi360
git init
git add .
git commit -m "feat: complete Raahi360 AI travel intelligence platform"
git branch -M main
git remote add origin https://github.com/<your-username>/raahi360.git
git push -u origin main
```

---

## Step 2: Deploy on Render

1. Go to [dashboard.render.com](https://dashboard.render.com/) and sign in.
2. Click **New +** → **Web Service**.
3. Select **Build and deploy from a Git repository** and connect your `raahi360` repository.
4. Configure the service settings:
   - **Name:** `raahi360` (or your preferred name)
   - **Region:** Any (e.g. *Oregon* or *Singapore*)
   - **Branch:** `main`
   - **Root Directory:** *(leave blank / project root)*
   - **Runtime:** `Python 3`
   - **Build Command:** `./build.sh`
   - **Start Command:** `cd backend && python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Instance Type:** `Free`

5. (Optional) Under **Environment Variables**, you can set:
   - `DEBUG`: `false`
   - `APP_NAME`: `Raahi360`
   - `OWM_API_KEY`: *(Optional OpenWeatherMap key if you have one)*

6. Click **Deploy Web Service**.

---

## Step 3: Verify Your Live Deployment

Once Render finishes building:
- Your application will be live at: `https://raahi360.onrender.com`
- **Interactive UI:** Open `https://raahi360.onrender.com` to explore the Landing Page, Destination Dashboards, Comparison Engine, Trip Planner, Interactive Map, and AI Travel Assistant.
- **REST API Docs:** `https://raahi360.onrender.com/docs`
- **Health Probe:** `https://raahi360.onrender.com/api/health`

# 🧭 Raahi360 — Travel Intelligence Platform

<p align="center">
  <img src="https://raw.githubusercontent.com/parikshit-thakur25/raahi360/main/frontend/public/images/destinations/manali.jpg" alt="Raahi360 Banner" width="100%" style="border-radius: 12px; max-height: 380px; object-fit: cover;" />
</p>

<p align="center">
  <strong>Know Your Destination Before You Go.</strong><br />
  Real-time weather telemetry, visibility & fog forecasts, Raahi Score™ suitability modeling, and AI-grounded trip planning across 40+ iconic tourist destinations in India.
</p>

<p align="center">
  <a href="https://raahi360.parikshit07.tech"><img src="https://img.shields.io/badge/Live_Platform-raahi360.parikshit07.tech-0284c7?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Live Demo" /></a>
  <a href="https://raahi360.onrender.com"><img src="https://img.shields.io/badge/Render-Hosted-46e3b7?style=for-the-badge&logo=render&logoColor=black" alt="Render" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.12" />
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Destinations-40+_Across_16_States-blueviolet?style=flat-square" alt="40+ Destinations" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="MIT License" />
</p>

---

## 🌟 Overview

Most travel platforms are booking-first — pushing hotel listings and flights without helping travelers understand real destination ground realities. **Raahi360** is an intelligence-first platform that aggregates live meteorological telemetry, air quality indices, visibility forecasts, and seasonal profiles to answer three critical questions:

1. **Where should I go right now?** — Compare real-time weather and suitability scores across beaches, hill stations, royal heritage forts, and backwaters.
2. **When is the ideal time to travel?** — Review verified historical best and avoid months, winter profiles, and monsoon advisories.
3. **Are my specific travel dates suitable?** — Simulate planned itinerary dates through the proprietary **Raahi Score™** engine to receive personalized luggage packing lists and risk advisories.

---

## ⚡ Core Platform Capabilities

### 1. 🔍 Pan-India Destination Discovery (40+ Destinations)
- Curated across **16 States & Union Territories**: Uttarakhand, Himachal Pradesh, Jammu & Kashmir, Ladakh, Rajasthan, Kerala, Goa, Karnataka, Tamil Nadu, Maharashtra, Uttar Pradesh, Punjab, West Bengal, Sikkim, Meghalaya, and Andaman & Nicobar.
- Filter by dynamic categories: `❄️ Snow & Skiing`, `🏰 Royal Heritage`, `🌴 Beaches & Coast`, `☕ Tea Estates & Hills`, `🛶 Lakes & Backwaters`, `🕉️ Sacred Ghats`, and `🎒 Adventure`.
- Local high-resolution landmark photography and verified geographic elevation metadata.

### 2. 🛰️ Real-Time Atmospheric Telemetry
- Synchronized with Open-Meteo atmospheric observation networks every 15 minutes.
- Live measurements: Ambient Temperature, Feels-Like index, Relative Humidity, Wind Speed, UV Index, Precipitation Probability, and Mountain/Highway Visibility (meters).
- 7-day daily high/low curves and hourly weather trend graphs powered by Recharts.

### 3. 🎯 The Raahi Score™ (0–100 Suitability Index)
A transparent, explainable composite score calculated using calibrated environmental parameters:
- **General Traveler**: Balances temperature comfort, moderate humidity, and clear skies.
- **Snow Seeker**: Rewards active sub-zero temperatures and high snowfall probability.
- **Clear Skies**: Maximizes atmospheric visibility, zero cloud cover, and low rain risk.
- **Family & Elderly Friendly**: Penalizes extreme cold, steep elevation variance, high winds, and dense fog.
- **Adventure & Trekker**: Evaluates wind chill, road transit visibility, and precipitation stability.

### 4. ⚖️ Tri-Destination Side-by-Side Comparison
- Directly evaluate up to 3 destinations concurrently (e.g., *Manali vs Auli vs Gulmarg* or *Goa vs Alleppey vs Gokarna*).
- Comparative metrics: Raahi Score winner, temperature delta, fog probability, elevation differences, and best season match.

### 5. 🗓️ Smart Trip Planner
- Evaluates future travel dates (1 to 14 days) against meteorological forecasts and seasonal trends.
- Outputs day-by-day suitability ratings, precipitation risks, and an automated **Layering & Luggage Packing Checklist**.

### 6. 🗺️ Geospatial Travel Radar Map
- Interactive Leaflet-powered map centered on the Indian subcontinent (`[22.5, 79.5]`).
- Visual color-coded pins indicating real-time destination suitability and instant link to full destination analytics.

### 7. 🤖 Grounded AI Travel Intelligence Assistant
- Natural language conversational assistant answering queries across India.
- Eliminates AI hallucinations by injecting live meteorological telemetry into every recommendation prompt.

---

## 🏛️ System Architecture

```
                          ┌─────────────────────────────┐
                          │   Raahi360 Web Client       │
                          │  (React 18 + Vite + Tailwind│
                          │   Recharts + Lucide Icons)  │
                          └──────────────┬──────────────┘
                                         │ HTTPS / REST
                                         ▼
                          ┌─────────────────────────────┐
                          │     FastAPI Gateway         │
                          │    Single-Service Mount     │
                          │  (SPA Router + API Routing) │
                          └──────────────┬──────────────┘
                                         │
                 ┌───────────────────────┼───────────────────────┐
                 ▼                       ▼                       ▼
      ┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐
      │ Destination Model  │  │ Raahi Score™ Engine│  │ Grounded Assistant │
      │  & SQLite Store    │  │ (Multi-Profile ML) │  │ (Telemetry Ground) │
      │  40+ Curated Places│  │ Temp, Fog, AQI, Vis│  │ Context Injection  │
      └────────────────────┘  └────────────────────┘  └────────────────────┘
                 │                       │                       │
                 └───────────────────────┼───────────────────────┘
                                         ▼
                          ┌─────────────────────────────┐
                          │  Open-Meteo Observation API │
                          │ (Live Telemetry & Forecasts)│
                          └─────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Domain | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons, Leaflet / React-Leaflet |
| **Backend** | Python 3.12, FastAPI, SQLAlchemy (Async), Pydantic v2, Uvicorn |
| **Telemetry & Data** | Open-Meteo Weather API, SQLite, Scikit-Learn |
| **Deployment** | Docker, Render Cloud Platform, Custom DNS (`raahi360.parikshit07.tech`) |

---

## 🚀 Quickstart Guide

### 1. Clone the Repository
```bash
git clone https://github.com/parikshit-thakur25/raahi360.git
cd raahi360
```

### 2. Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python seed_data.py       # Seeds 40+ destinations across 16 states
uvicorn app.main:app --reload --port 8000
```
Backend API interactive documentation will be accessible at: `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
Client application will be running at: `http://localhost:5173`

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/destinations` | List destinations with state, tag, and search filtering |
| `GET` | `/api/v1/destinations/{slug}` | Detailed metadata, seasonal profiles, and attractions |
| `GET` | `/api/v1/weather/{slug}` | Live weather observation, 7-day forecast & hourly trend |
| `GET` | `/api/v1/score/{slug}` | Multi-profile Raahi Score™ (0–100) computation |
| `POST` | `/api/v1/compare` | Tri-destination side-by-side comparative matrix |
| `POST` | `/api/v1/trip/evaluate` | Custom itinerary date range evaluation & packing checklist |
| `POST` | `/api/v1/assistant/ask` | Natural language grounded travel intelligence query |

---

## 👨‍💻 Author

**Parikshit Thakur**
- Portfolio: [parikshit07.tech](https://parikshit07.tech)
- GitHub: [@parikshit-thakur25](https://github.com/parikshit-thakur25)
- LinkedIn: [linkedin.com/in/parikshit-thakur](https://linkedin.com/in/parikshit-thakur)

---

## 📄 License
This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

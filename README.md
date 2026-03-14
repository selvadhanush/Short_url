# 🔗 ShortURL — Production-Ready URL Shortener

A full-stack URL shortener with analytics, QR codes, custom aliases, and link expiry.

**Frontend:** React (Vite) · **Backend:** Node.js + Express · **DB:** MongoDB · **Cache:** Redis

---

## 📐 Architecture

```
Short-URL/
├── backend/                  ← Express API
│   ├── config/db.js          ← MongoDB connection
│   ├── controllers/          ← Business logic
│   │   ├── urlController.js
│   │   └── analyticsController.js
│   ├── middleware/
│   │   ├── rateLimiter.js    ← express-rate-limit (10 req/min/IP)
│   │   └── errorHandler.js   ← Global JSON error handler
│   ├── models/Url.js         ← Mongoose schema + TTL index
│   ├── routes/
│   │   ├── urlRoutes.js
│   │   └── analyticsRoutes.js
│   ├── utils/
│   │   ├── generateShortId.js ← nanoid (7-char)
│   │   └── redisClient.js     ← ioredis w/ graceful fallback
│   ├── swagger.yaml           ← OpenAPI 3.0 spec
│   ├── Dockerfile             ← Multi-stage Docker build
│   └── server.js              ← Express entry point
│
└── frontend/                 ← React + Vite
    └── src/
        ├── components/
        │   ├── UrlForm.jsx       ← Input form
        │   ├── ResultCard.jsx    ← Short URL + QR + Copy
        │   └── AnalyticsTable.jsx
        ├── pages/
        │   ├── Home.jsx
        │   └── Dashboard.jsx
        ├── services/api.js    ← Axios helpers
        ├── App.jsx            ← Router + Navbar
        └── index.css          ← Dark glassmorphism design
```

---

## 🚀 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/url/shorten` | Create a short URL |
| `GET` | `/:shortId` | Redirect to original URL |
| `GET` | `/api/url/qr/:shortId` | Get QR code (base64) |
| `GET` | `/api/analytics` | Analytics: total links, clicks, top links |
| `GET` | `/health` | Health check |
| `GET` | `/api-docs` | Swagger UI |

### POST `/api/url/shorten` — Request Body

```json
{
  "originalUrl": "https://your-very-long-url.com/path",
  "customUrl": "myportfolio",       // optional, alphanumeric 3–30 chars
  "expireAt": "2026-12-31T23:59:59Z" // optional ISO 8601 date
}
```

### Rate Limiting
- **10 requests/minute per IP** on the shorten endpoint
- Returns `429 Too Many Requests` when exceeded

---

## 🛠️ Local Setup

### Prerequisites
- Node.js ≥ 18
- MongoDB Atlas (free) or local MongoDB
- Redis (Upstash free tier, or local)

### 1. Clone & install

```bash
git clone https://github.com/your-repo/Short-URL.git
cd Short-URL
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI, REDIS_URL, BASE_URL, PORT
npm install
npm run dev          # → http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000
npm install
npm run dev          # → http://localhost:5173
```

---

## 🌍 Deployment

### Backend → Render

1. Push `backend/` to GitHub
2. Create a **Web Service** on [render.com](https://render.com)
3. Set **Root Directory** to `backend`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add environment variables:
   - `MONGO_URI` — MongoDB Atlas connection string
   - `REDIS_URL` — Upstash Redis URL
   - `BASE_URL` — Your Render URL (e.g. `https://short-url-api.onrender.com`)
   - `PORT` — `5000`

### Frontend → Vercel

1. Push `frontend/` to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Set **Root Directory** to `frontend`
4. Add environment variable:
   - `VITE_API_URL` — Your Render backend URL

---

## 🐳 Docker (Backend)

```bash
cd backend
cp .env.example .env    # fill in your values
docker build -t shorturl-backend .
docker run -p 5000:5000 --env-file .env shorturl-backend
```

---

## ✨ Features

| Feature | Details |
|---------|---------|
| URL Shortening | nanoid 7-char IDs, collision-safe |
| Custom Aliases | `short.ly/your-brand-name` |
| QR Codes | Base64 PNG, downloadable, violet branded |
| Click Analytics | Per-link + aggregate totals |
| Link Expiry | ISO 8601 date; MongoDB TTL auto-cleanup |
| Redis Cache | 1-hour TTL, graceful fallback if unavailable |
| Rate Limiting | 10 req/min/IP on shorten endpoint |
| Swagger UI | `/api-docs` — live interactive docs |
| Docker | Multi-stage build with non-root user |
| Copy Button | Clipboard API with legacy fallback |

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 7, React Router v6 |
| Styling | Vanilla CSS (dark glassmorphism) |
| HTTP | Axios |
| Backend | Node.js 20, Express 4 |
| Database | MongoDB 8 + Mongoose |
| Cache | Redis (ioredis) |
| Short ID | nanoid |
| QR Code | qrcode |
| Rate Limit | express-rate-limit |
| Validation | express-validator |
| API Docs | swagger-ui-express + YAML |
| Container | Docker (multi-stage) |



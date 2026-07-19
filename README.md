# StadiumIQ — FIFA World Cup 2026

AI-powered fan assistant for the FIFA World Cup 2026 at MetLife Stadium, New Jersey.

## Architecture

```
Fan Browser
    │
Next.js 14 (Google Cloud Run)
    ├── /api/chat      → NVIDIA NIM (LLaMA 3.3 Nemotron Super 49B)
    ├── /api/navigate  → NVIDIA NIM + Firestore
    ├── /api/alerts    → NVIDIA NIM + Firestore
    └── /api/upload    → Firestore Admin SDK

Google Maps JS API    → Stadium heatmap
Firebase Firestore    → crowd_data, alerts, chat_logs
```

## Local Setup

```bash
git clone <repo>
cp .env.example .env.local
# Fill in all env vars
npm install
npm run dev
# Open http://localhost:3000
```

## Run Tests

```bash
npx jest --coverage
```

## Deploy to Google Cloud Run

```bash
chmod +x deploy.sh
./deploy.sh YOUR_GCP_PROJECT_ID
```

## Judge Testing Guide

1. Open the deployed URL
2. Go to `/admin`
3. Click "Download Sample CSV"
4. Click "Upload" and select the downloaded CSV
5. Observe: table preview appears, green toast shows
6. Go to `/navigate` — heatmap updates with uploaded data
7. Go to `/alerts` — new AI recommendations generated
8. Go to `/assistant` — chat in any language (EN/ES/FR/AR/PT)

## Sample CSV Format

```csv
zone_id,zone_name,capacity,current_count,timestamp
gate-a,Gate A Main Entry,3000,2450,2026-07-19T14:00:00Z
gate-b,Gate B North Entry,2500,1200,2026-07-19T14:00:00Z
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NVIDIA_API_KEY` | NVIDIA NIM API key (server only) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps JS API key |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase project API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | yourproject.firebaseapp.com |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | yourproject.appspot.com |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | FCM sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase app ID |
| `FIREBASE_ADMIN_PRIVATE_KEY` | Service account private key |
| `FIREBASE_ADMIN_CLIENT_EMAIL` | Service account email |

## Firestore Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read: if true;
      allow write: if false; // only server writes via Admin SDK
    }
  }
}
```

## Firestore Collections

- `crowd_data/{zone_id}` — ZoneData documents
- `chat_logs/{sessionId}` — Chat history (last 50 messages)
- `alerts/{alertId}` — Generated alerts with timestamps

## Tech Stack

- **Framework**: Next.js 14 App Router, TypeScript strict mode
- **Styling**: Tailwind CSS (Navy #003F72, Gold #C8A951, White #FFFFFF)
- **AI**: NVIDIA NIM via openai SDK (server-side only)
- **Maps**: @googlemaps/js-api-loader + HeatmapLayer
- **Database**: Firebase Firestore (firebase + firebase-admin)
- **Hosting**: Google Cloud Run via Docker container
- **Testing**: Jest + ts-jest

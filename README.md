# FROZYN — AI Personal Trainer

FROZYN is an AI-powered personal trainer web application built with **Next.js 16**, **React 19**, and **MediaPipe Pose Landmarker**. It provides real-time webcam posture detection, form correction feedback, rep counting, personalized workout plans, and local progress analytics.

## Features

- **Real-Time AI Posture Detection (`/workout`):** Uses `@mediapipe/tasks-vision` in the browser to track 33 body landmarks, draw a live skeleton overlay, analyze joint angles, count reps, and deliver visual + optional voice form feedback.
- **Exercise Browser (`/workout/select`):** Searchable library organized by muscle groups and equipment subcategories, supporting AI pose tracking and manual rep tracking.
- **Personalized Workout Plans (`/plans`):** Rule-based workout plan generator tailored to fitness level, goals, and joint/health conditions.
- **Progress & Analytics (`/progress`):** Tracks workout history, weekly activity charts, form score trends, monthly calendar streaks, personal records, achievement badges, and JSON export via `localStorage`.
- **Health Profile (`/profile`):** Calculates BMI, BMR, TDEE, daily calorie/protein targets, WHR, and ideal weight range.

## Tech Stack

- **Framework:** Next.js 16.2.4 (App Router)
- **UI:** React 19, React Icons
- **Computer Vision:** `@mediapipe/tasks-vision` (Pose Landmarker)

## Getting Started Locally

```bash
npm install
npm run dev
```

> **Note:** On Windows inside OneDrive-synced folders, if Next.js Turbopack dev server experiences file-watcher issues, run:
> ```bash
> npx next dev --webpack
> ```

Open [http://localhost:3000](http://localhost:3000) in your browser (`localhost` or HTTPS is required by browsers for webcam access).

## Production Build

```bash
npm run build
npm run start
```

## Deploy on Vercel

1. Go to [Vercel New Project](https://vercel.com/new/clone?repository-url=https://github.com/vharshavardhan45-bit/FROZYN) and import **`vharshavardhan45-bit/FROZYN`**.
2. Keep the default **Next.js** framework preset (`npm run build`).
3. Click **Deploy** — Vercel serves the app over HTTPS with `Permissions-Policy: camera=(self)` configured in `vercel.json` so webcam tracking works immediately.

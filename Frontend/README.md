# Quota-Limited Request Management System — Frontend

This repository contains only the React + Vite frontend. The backend is deployed separately on Render.

## Configure the API

For local development, create a `.env` file in this folder with:

```env
VITE_API_URL=http://localhost:5000/api
```

For Vercel deployment, add this environment variable in **Project Settings → Environment Variables**:

```text
VITE_API_URL=https://quota-limited-system-backend.onrender.com/api
```

Set it for Production (and Preview if needed), then redeploy. `VITE_` variables are exposed to the browser; do not put secrets in them.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy as a separate GitHub repository

Upload the contents of this folder to the root of a new GitHub repository. In Vercel, import that repository and use:

- Framework preset: Vite
- Root directory: `.`
- Build command: `npm run build`
- Output directory: `dist`

The backend must allow the deployed Vercel URL in its `CLIENT_URL` environment variable.

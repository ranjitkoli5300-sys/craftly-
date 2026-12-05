# JobFlow

### Work In / Work Out Dashboard

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20JobFlow-7357cf?style=for-the-badge)](https://craftly-beige.vercel.app/)

**Explore the live app:** [https://craftly-beige.vercel.app/](https://craftly-beige.vercel.app/)

JobFlow is a work register dashboard for tracking traders, lots, work-in and work-out quantities, balances, and entry status.

## Features

- View work summaries and register entries
- Search entries by trader or lot
- Filter entries by status and date
- Review trader and lot details
- Explore the reports dashboard

## Built With

- React
- Vite
- Node.js and Express

## Deployment

The frontend is deployed on Vercel and the demo API can be deployed on Render.

### Render API

Create a Render Web Service from this repository with:

- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`

The API serves demo entries from memory, so no MongoDB connection or environment variable is required. Added or deleted entries reset when the service restarts.

### Vercel frontend

Set the Vercel project root directory to `client`, then add this environment variable:

```text
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com
```

Replace the example value with the Render service URL, without a trailing slash, then redeploy the Vercel project. The frontend calls the Render API for entries, adding entries, and deleting entries.

For local development, install the dependencies and start both services from the project root:

```bash
npm run install:all
npm run dev
```

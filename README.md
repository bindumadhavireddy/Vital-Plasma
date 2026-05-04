# Vital Plasma FSD

Vital Plasma FSD is a full-stack plasma donor management application. It connects donors, hospitals, and administrators through role-based dashboards, donor search, hospital plasma requests, notifications, and an AI chat assistant.

## Features

- Donor, hospital, and admin authentication
- Role-based dashboards
- Donor profile and availability management
- Hospital donor search and plasma request flow
- Admin user, request, and log management
- Real-time notifications with Socket.IO
- AI chat support through OpenRouter

## Tech Stack

- Frontend: React, Vite, React Router, Axios, Framer Motion, Lucide React
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, Socket.IO
- Development: Nodemon, Concurrently

## Project Structure

```text
.
├── backend/      # Express API, MongoDB models, routes, controllers
├── frontend/     # React/Vite client application
├── package.json  # Root scripts for running both apps
└── README.md
```

## Prerequisites

- Node.js
- npm
- MongoDB running locally, or a MongoDB connection string

## Environment Variables

Create a `.env` file inside `backend/`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/vitalplasma
JWT_SECRET=your_jwt_secret
OPENROUTER_API_KEY=your_openrouter_api_key
```

For local testing without a MongoDB service, you can use:

```env
USE_MEMORY_DB=true
```

## Installation

Install dependencies from the root, backend, and frontend folders:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

## Run Locally

Start both frontend and backend from the root folder:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

The frontend runs on:

```text
http://localhost:5173
```

## Useful Scripts

```bash
npm run dev --prefix backend
npm run dev --prefix frontend
npm run build --prefix frontend
```

## Repository

GitHub: https://github.com/bindumadhavireddy/Vital-Plasma-FSD-

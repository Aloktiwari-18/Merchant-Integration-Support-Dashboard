# Merchant Integration Support Dashboard

MERN stack support ticketing system with JWT auth, SLA tracking, knowledge base, and webhooks.

## Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Add MongoDB URI to .env
npm run seed
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

**Open:** http://localhost:5173

**Login:**
- merchant1@demo.com / password123
- agent@demo.com / password123

## Features

- **Tickets** - Create, assign, SLA tracking (Critical 2h, High 4h, Medium 8h, Low 24h)
- **Comments** - Real-time thread between merchant & agent
- **Knowledge Base** - Search articles + feedback
- **Webhooks** - Register, test, logs, retry failed
- **Dashboard** - Stats, metrics, recent activity
- **Auth** - JWT + bcryptjs, role-based (merchant/agent)
- **UI** - Responsive, Tailwind CSS

## Stack

- Node.js, Express, MongoDB, Mongoose
- React 18, Vite, Tailwind CSS, React Router
- JWT + bcryptjs
- Socket.io (real-time ready)

## Demo Data

`npm run seed` creates:
- 2 merchants + 1 agent
- 15 tickets (mixed statuses/priorities)
- 6 KB articles
- 10 webhook logs

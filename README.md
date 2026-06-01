# Merchant Integration Support Dashboard

A full-stack support management platform designed for merchants and support agents to streamline issue tracking, webhook monitoring, and knowledge management. The application provides role-based authentication, ticket lifecycle management, webhook testing, SLA monitoring, and a searchable knowledge base.

## Features

### Authentication & Authorization

* JWT-based authentication
* Secure password hashing with bcryptjs
* Role-based access control (Merchant & Agent)
* Protected routes and API endpoints

### Ticket Management

* Create and manage support tickets
* Categories:

  * API Integration
  * Payment Failure
  * Webhook Not Received
  * Onboarding
  * Other
* Priority Levels:

  * Low
  * Medium
  * High
  * Critical
* Ticket Status Workflow:

  * Open
  * In Progress
  * Awaiting Merchant Reply
  * Resolved
  * Closed
* Comment thread between merchants and agents
* Ticket assignment and tracking
* SLA countdown monitoring

### Webhook Monitoring

* Register merchant webhook URLs
* Trigger test webhooks
* Store webhook request logs
* Track response status and timestamps
* Retry failed webhook deliveries

### Knowledge Base

* Create and manage support articles
* Search articles by keyword
* Category-based filtering
* Helpful / Not Helpful feedback system
* Suggested articles for common issues

### Dashboard Analytics

#### Merchant Dashboard

* Total tickets
* Open tickets
* Resolved tickets
* Average resolution time

#### Agent Dashboard

* Assigned tickets
* SLA breaching tickets
* Tickets resolved today
* Recent activity tracking

## Tech Stack

### Frontend

* React.js
* Vite
* Tailwind CSS
* Axios
* React Router DOM
* Socket.io Client

### Backend

* Node.js
* Express.js
* MongoDB Atlas
* Mongoose
* JWT Authentication
* bcryptjs
* Socket.io

## Project Structure

```text
merchant-dashboard/
├── backend/
├── frontend/
└── README.md
```

## Environment Variables

### Backend (.env)

```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd merchant-dashboard
```

### Backend Setup

```bash
cd backend
npm install
npm run seed
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## Demo Accounts

### Merchant

```text
merchant1@demo.com
password123
```

```text
merchant2@demo.com
password123
```

### Agent

```text
agent@demo.com
password123
```

## API Modules

* Authentication API
* Ticket Management API
* Knowledge Base API
* Webhook Simulation API
* Dashboard Analytics API

## Future Enhancements

* Email notifications
* File attachments in tickets
* Multi-agent assignment
* Advanced reporting dashboard
* AI-powered ticket categorization
* Real-time notifications

## Author

**Alok Tiwari**

B.Tech CSE (AI & ML) | MERN Stack Developer | Data Science Enthusiast

GitHub: https://github.com/Aloktiwari-18
Email: alok.careers21@gmail.com


**About the Developer**

Passionate full-stack developer with experience in building scalable MERN applications, machine learning projects, and data-driven solutions. Strong foundation in Data Structures & Algorithms, REST APIs, MongoDB, React.js, and backend development. Interested in Software Development Engineering, Data Science, and Product Engineering roles.
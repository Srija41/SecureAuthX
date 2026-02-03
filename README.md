# PrimeTrade Backend Intern Assignment

A scalable REST API with JWT Authentication, Role-Based Access Control (RBAC), and a premium glassmorphic frontend UI.

## Tech Stack
- **Backend**: Node.js, Express, TypeScript, SQLite (via `sqlite` & `sqlite3`), JWT, Zod.
- **Frontend**: Vanilla JS, CSS3 (Glassmorphism), Lucide Icons.
- **Tooling**: `tsx` (for fast TS execution), `dotenv`.

## Features
- **Secure Authentication**: Password hashing with `bcrypt` and token-based auth with `jwt`.
- **Role-Based Access**: 
    - `USER`: Can manage their own tasks.
    - `ADMIN`: Can view and manage tasks across all users.
- **RESTful API**: Versioned endpoints (`/api/v1`) with proper status codes.
- **Database Schema**: Relational design with Users and Tasks.
- **Validation**: Strict input validation using Zod.
- **Premium UI**: Modern dark theme with glassmorphic cards and smooth transitions.

## Project Structure
```
primetrade/
├── backend/            # Express API
│   ├── src/
│   │   ├── config/     # DB initialization
│   │   ├── controllers/# Business logic
│   │   ├── middlewares/# Auth & RBAC
│   │   ├── routes/     # Route definitions
│   │   ├── schema/     # Zod validations
│   │   └── index.ts    # Entry point
│   └── database.sqlite # Local DB
└── frontend/           # Vanilla JS Web App
    ├── css/            # Premium styles
    ├── js/             # API & App logic
    └── index.html      # UI Shell
```

## How to Run

### 1. Backend
1. `cd backend`
2. `npm install`
3. `npm run dev`
The server will start at `http://localhost:5000`.

### 2. Frontend
Simply open `frontend/index.html` in your browser. (Note: Ensure the backend is running for API connectivity).
Alternatively, use a local server like Live Server (VS Code extension).

## Scalability Note
For a production environment, the following improvements would be implemented:
1. **Database**: Migrate from SQLite to a managed **PostgreSQL** or **MongoDB** for horizontal scaling.
2. **Caching**: Implement **Redis** for session management and frequently accessed task lists.
3. **Microservices**: Split the Auth service and Task service into separate microservices communicating via gRPC or message queues (RabbitMQ/Kafka).
4. **Load Balancing**: Deploy multiple instances behind an **Nginx** or **AWS ALB** for traffic distribution.
5. **Containerization**: Use **Docker** and Kubernetes (K8s) for consistent deployment and auto-scaling.
6. **Logging**: Integrate **ELK Stack** or Winston for centralized logging and monitoring.

## API Endpoints
- `POST /api/v1/auth/register` - Create account
- `POST /api/v1/auth/login` - Get JWT token
- `GET /api/v1/tasks` - List tasks (RBAC applied)
- `POST /api/v1/tasks` - Create task
- `PUT /api/v1/tasks/:id` - Update task status/content
- `DELETE /api/v1/tasks/:id` - Remove task

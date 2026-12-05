# BR Pro (Books & Records Professional)

A web application for SME business registration, compliance tracking, document
management, and user authentication. Built with the MERN stack:

- **Backend** (`/backend`): Node.js, Express 5, MongoDB Atlas (Mongoose), JWT, bcryptjs, MVC
- **Frontend** (`/frontend`): React 19 (Vite), React Router, plain CSS

## Run it locally

You need Node 20.19+ (or 22+) and a MongoDB Atlas connection string.

**1. Backend** (http://localhost:3000)

```bash
cd backend
npm install
cp .env.example .env        # then fill in MONGO_URI and JWT_SECRET
npm run dev
```

**2. Frontend** (http://localhost:5173), in a second terminal

```bash
cd frontend
npm install
npm run dev
```

In development Vite forwards `/api` requests to the backend, so no extra setup
is needed. Open http://localhost:5173, create an account and add a registration.

Optional: make a user an admin (admins can list all users and see everyone's records):

```bash
cd backend
npm run make-admin -- you@example.com
```

## Environment variables

| File | Variable | Purpose |
|---|---|---|
| `backend/.env` | `MONGO_URI` | MongoDB Atlas connection string |
| `backend/.env` | `JWT_SECRET` | secret used to sign login tokens |
| `backend/.env` | `PORT` | server port (default 3000) |
| `backend/.env` | `CLIENT_URL` | frontend URL(s) allowed by CORS, comma-separated |
| `frontend/.env` | `VITE_API_URL` | backend URL in production (empty in development) |

## Pages

| Route | Page | Access |
|---|---|---|
| `/` | Home: site name, logo, welcome text, your registrations | everyone |
| `/register` | Sign Up | guests |
| `/login` | Sign In | guests |
| `/registrations` | list, add, edit and delete business registrations | signed in |
| `/profile` | update or delete your account | signed in |

The navigation bar changes with the sign-in state and highlights the current page.

## API

Protected routes need `Authorization: Bearer <token>`.

| Method & path | Purpose | Access |
|---|---|---|
| `POST /api/users/register` | create an account | public |
| `POST /api/users/login` | sign in, returns a token | public |
| `GET /api/users/me` | current user | signed in |
| `GET /api/users` | list all users | admin |
| `GET /api/users/:id` | read a user | self or admin |
| `PUT /api/users/:id` | update name, email, password (role: admin only) | self or admin |
| `DELETE /api/users/:id` | delete a user and their registrations | self or admin |
| `POST /api/registrations` | create a registration | signed in |
| `GET /api/registrations` | list your registrations (admin: all) | signed in |
| `GET /api/registrations/:id` | read one | owner or admin |
| `PUT /api/registrations/:id` | update | owner or admin |
| `DELETE /api/registrations/:id` | delete | owner or admin |

Status codes: `400` invalid input, `401` missing/invalid token or bad
credentials, `403` not allowed, `404` not found, `409` email already registered.

## Project structure

```
backend/
  config/       database connection
  models/       User, BusinessRegistration
  controllers/  userController, registrationController
  routes/       userRoutes, registrationRoutes
  middleware/   authMiddleware (JWT + role check)
  scripts/      makeAdmin.js
  server.js
frontend/
  public/       logo
  src/
    api/        client.js (all backend calls, attaches the JWT)
    context/    AuthContext.jsx (who is signed in)
    components/ Navbar, ProtectedRoute, RegistrationForm
    pages/      Home, Register, Login, Registrations, Profile, NotFound
```

## Roadmap

Unit and end-to-end tests, cloud deployment, compliance guidance (which CRA
program accounts a business needs, and why), document management.

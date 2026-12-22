# Orbit — Social Community Platform

A responsive social-post application built for the 3W Business Full-Stack Development Internship assignment.

**Live application:** https://orbit-social-platform.vercel.app  
**Backend API:** https://orbit-social-platform-f7h8.onrender.com  
**Health check:** https://orbit-social-platform-f7h8.onrender.com/api/health

## Overview

Orbit gives members a shared community feed where they can register, publish text or image posts, discover posts from other members, and participate through likes and comments.

The interface uses a warm, editorial visual style with a responsive feed layout, community photo highlights, post discovery controls and a contextual community panel.

## Features

- Email/password registration and login.
- Password hashing and HTTP-only authentication cookies.
- Public, paginated community feed.
- Text-only, image-only and combined text/image posts.
- Image validation and Cloudinary uploads.
- Like and unlike actions.
- Comments on posts.
- Liker and commenter usernames retained with embedded engagement records.
- Search across currently loaded feed posts by username or text.
- Filters for all posts, photo posts and text posts.
- Responsive desktop and mobile layouts.
- Loading, empty, validation and error states.

## Technology

| Layer | Stack |
| --- | --- |
| Frontend | React, Vite, JavaScript, Material UI, CSS |
| Client data and routing | TanStack Query, Axios, React Router |
| Backend | Node.js, Express, JavaScript ES modules |
| Database | MongoDB Atlas, Mongoose |
| Validation and security | Zod, JWT, bcryptjs, Helmet, CORS, rate limiting |
| Media | Cloudinary, Multer |
| Hosting | Vercel (frontend), Render (backend) |

Tailwind CSS is not used.

## Repository structure

```text
orbit-social-platform/
├── frontend/       # React + Vite application
└── backend/        # Express API, Mongoose models and tests
```

## Database design

The application uses exactly two MongoDB collections:

- **users** — account and authentication-related user records.
- **posts** — post content, optional image metadata, likes and comments.

Likes and comments are embedded in post documents. Each engagement record stores the acting user's ID and username. No separate likes or comments collections are used.

## API routes

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Sign out |
| GET | `/api/auth/me` | Get current session user |
| GET | `/api/posts?page=&limit=` | Read paginated public feed |
| POST | `/api/posts` | Create a post |
| POST | `/api/posts/:id/like` | Like a post |
| DELETE | `/api/posts/:id/like` | Unlike a post |
| POST | `/api/posts/:id/comments` | Add a comment |
| GET | `/api/health` | Check API and database health |

## Local development

### Backend

```bash
cd backend
npm ci
```

Create a local `.env` file using `.env.example` as a reference. Configure the MongoDB connection, JWT secret, allowed frontend origin and Cloudinary credentials. Never commit real secrets.

Start the API:

```bash
npm run dev
```

Run backend tests:

```bash
npm test
```

### Frontend

```bash
cd frontend
npm ci
```

Create a local `.env` file using `.env.example`. Set `VITE_API_BASE_URL` to the API base URL, including `/api`.

Start the frontend:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

## Deployment and reviewer access

- Frontend: https://orbit-social-platform.vercel.app
- Backend: https://orbit-social-platform-f7h8.onrender.com
- Health check: https://orbit-social-platform-f7h8.onrender.com/api/health
- MongoDB Atlas console: https://cloud.mongodb.com/

The Atlas project is private. Database inspection requires access to be granted by the project owner. Database connection strings, passwords, JWT secrets and Cloudinary secrets are intentionally excluded from this repository.

## Assignment alignment

Orbit implements the requested signup/login, post creation, public feed, likes, comments, two-collection MongoDB design and deployment setup. The implementation uses React, Node.js, Express and MongoDB, with Material UI and CSS for styling.

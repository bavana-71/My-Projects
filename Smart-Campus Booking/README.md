# Smart Campus Resource Booking System

## Setup

1. MongoDB: Install local or use Atlas, update backend/.env MONGO_URI.
2. Backend: `cd backend`, copy .env.example to .env, `npm start` (port 5000).
3. Seed: `node backend/seed.js`
4. Frontend: `cd frontend`, `npm start` (port 3000).
5. Test: Login with sample users.

## Sample Users
Demo access: available on request.

## Features
- Role dashboards
- Calendar booking with availability
- QR generate/scan check-in
- Auto-cancel
- Admin CRUD/analytics
- Socket notifications (console for now)

## Run Demo
Frontend ready at http://localhost:3000 after setup.

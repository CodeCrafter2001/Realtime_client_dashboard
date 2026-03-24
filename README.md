# Velozity Global Solutions - Technical Hiring Assessment

This is a full-stack starter solution for the **Real-Time Client Project Dashboard** assessment.

## Stack
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- Database: PostgreSQL + Prisma
- Realtime: Socket.io
- Auth: JWT access token + refresh token in HttpOnly cookie
- Jobs: node-cron

## Features covered
- Role-based authentication: Admin, PM, Developer
- API-level authorization middleware
- Projects and tasks with scoped visibility
- Activity logs stored in database
- Realtime activity + notifications via Socket.io
- Missed events endpoint returns latest 20 relevant records
- Dashboard endpoints by role
- Task filtering via URL query params
- Overdue task scheduler
- Seed data with required users, projects, tasks, and activity logs

## Demo credentials
- admin@velozity.com / Password@123
- pm1@velozity.com / Password@123
- pm2@velozity.com / Password@123
- dev1@velozity.com / Password@123

## Backend setup
```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev
```

## Frontend setup
```bash
cd frontend
npm install
npm run dev
```



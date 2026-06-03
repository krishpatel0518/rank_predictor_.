# Competitive Exam Rank Prediction and College Recommendation System

Full-stack web app (vanilla HTML/CSS/JS + Node.js/Express + MySQL).

## Features
- Signup/Login/Logout with hashed passwords (`bcrypt`)
- Home page with navigation to:
  - Rank Prediction
  - College Recommendation
- Rank Prediction form + predicted rank display
- College Recommendation using **per-exam** cutoff tables (`JEE_MAIN`, `NEET`, `GATE`, `CAT`) in MySQL
- Admin panel (basic CRUD):
  - Add/Edit/Delete `exams`
  - Add/Edit/Delete `colleges` (cutoff ranks)

## Tech Stack
- Frontend: HTML, CSS, JavaScript (vanilla)
- Backend: Node.js + Express
- Database: MySQL

## Project Structure
- `backend/` Express server + API routes
- `frontend/` static pages + frontend JS
- `database/` MySQL `schema.sql`, `seed.sql`, and `migrate_colleges_exam_key.sql` (for older DBs)
- `package.json` Node dependencies

## MySQL Setup
1. Create a MySQL database:
   - Database name from `.env`: `rankpredictor`
2. Make sure your MySQL server is running and reachable (host/port):
   - Default is `localhost:3306`
   - If you use XAMPP and MySQL runs on a different port (often `3307`), set `DB_PORT` in `.env`
2. Import schema:
   - `database/schema.sql`
3. (Optional) Import seed/demo data:
   - `database/seed.sql`

If you already created `colleges` before `exam_key` existed, run once:
- `database/migrate_colleges_exam_key.sql`
Then re-import or edit rows in Admin so each college row has the correct **Exam** (and optional **GATE branch**).

## Configure Environment
1. Copy and edit `.env.example` to `.env`
2. Set:
   - `ADMIN_EMAIL=you@example.com`
   - `JWT_SECRET=...` (change this)
   - MySQL credentials

## Create Admin User
- The admin panel is protected by checking the logged-in user's email against `ADMIN_EMAIL`.
- Use the app `Signup` page to create an account with your `ADMIN_EMAIL`.

## Run Locally
1. Install dependencies:
   - `npm install`
2. Start the server:
   - `npm run dev`
3. Open:
   - `http://localhost:3000`

## Admin Panel Usage
- Login with the admin account.
- Open `Admin Panel` and:
  - Add/Edit/Delete exams
  - Add/Edit/Delete colleges + `cutoff_rank`

## API Endpoints (Summary)
- Auth
  - `POST /api/auth/signup`
  - `POST /api/auth/login`
  - `POST /api/auth/logout`
  - `GET /api/auth/me`
- Exams
  - `GET /api/exams/names`
  - (admin) `GET|POST|PUT|DELETE /api/admin/exams`
- Prediction
  - `POST /api/prediction/predict`
- Recommendations
  - `POST /api/recommendations` (body: `predictedRank`, `examKey`, optional `gateBranch` for GATE)
- Admin
  - (admin) `GET|POST|PUT|DELETE /api/admin/colleges`

## Notes on Prediction Logic
- Predicted rank uses a simple inverse relation:
  - `predictedRank = round(1000000 / (marks + 1))`
- Recommendation rule:
  - A college is recommended when `predictedRank <= cutoff_rank`.


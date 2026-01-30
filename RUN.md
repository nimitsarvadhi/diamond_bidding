# How to Run the Diamond Bidding System

## Prerequisites

- Node.js 18+ 
- PostgreSQL (running locally with a database named `diamond_bidding`)

## 1. Install Dependencies (Required First!)

Open a **new terminal** (PowerShell or Command Prompt) in the project root and run:

```bash
cd backend
npm install
cd ../frontend
npm install
```

Or from the project root:

```bash
npm run install:all
```

> **Note:** If you see `ENOTCACHED` or network errors, ensure you're not in a restricted environment. Run `npm install` directly in your system terminal.

## 2. Configure Environment

Copy the example env file and update values:

**Backend** (`backend/.env`):
```bash
cp backend/.env.example backend/.env
# Edit backend/.env - set DB_PASSWORD to your PostgreSQL password
```

## 3. Create Database & Seed (Required for login!)

**You must run the seed** or no admin/user accounts exist and login will fail with "Invalid email or password".

```bash
# Create database (in psql or pgAdmin):
# CREATE DATABASE diamond_bidding;

# From project root, seed initial data (5 users, 2 diamonds, 2 bids):
cd backend
npm run seed
```

**Login credentials (created by seed):**
- Admin: `admin@diamond.com` / `password123`
- User: `john@example.com` / `password123`
- Password is exactly: `password123` (no spaces)

## 4. Run the Project

**Option A: Two terminals**

Terminal 1 - Backend (port 5000):
```bash
npm run backend
```

Terminal 2 - Frontend (port 5173):
```bash
npm run frontend
```

**Option B: One terminal (run in background)**

```bash
npm run backend &
npm run frontend
```

## 5. Open the App

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

Login with `admin@diamond.com` / `password123` for admin access.

---

## Login not working?

1. **Run the seed** (from `backend` folder): `npm run seed`  
   If you see "Database already has data. Skipping seed", users already exist.
2. **Use exact credentials:** `admin@diamond.com` and `password123` (all lowercase, no spaces).
3. **Backend must be running** on port 5000; frontend on 5173 (so the proxy works).
4. **Open the app at** http://localhost:5173 (not by opening the built HTML file).

---

## App crashed: "Port 5000 is already in use"

The backend crashed because something else is using port 5000 (often a previous server instance after nodemon restarted).

**Option A – Free port 5000 (Windows PowerShell):**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill it (replace <PID> with the number from the last column)
taskkill /PID <PID> /F
```

**Option B – Use a different port:**  
Add to `backend/.env`:
```
PORT=5001
```
Then restart the backend. Use http://localhost:5001/api for the API and set `VITE_API_BASE_URL=http://localhost:5001/api` in `frontend/.env` if the frontend talks to the API directly.

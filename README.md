# Diamond Bidding System

A full-stack auction platform for diamond bidding with role-based access (Admin & User).

## Tech Stack

- **Backend:** Node.js, Express, TypeScript, PostgreSQL, Sequelize
- **Frontend:** React, TypeScript, Vite

## Prerequisites

- **Node.js** 18+
- **PostgreSQL** 14+
- **npm** or **yarn**

## Quick Start

### 1. Clone & Install

```bash
cd Diamond_project
```

### 2. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE diamond_bidding;
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file and configure
# Windows: copy .env.example .env
# Mac/Linux: cp .env.example .env
# Edit .env with your PostgreSQL credentials:
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=diamond_bidding
# DB_USER=postgres
# DB_PASSWORD=your_password

# Run database seed (5 users, 2 diamonds, 2 bids)
npm run seed

# Start development server
npm run dev
```

Backend runs at **http://localhost:5000**

### 4. Frontend Setup

```bash
# From project root
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at **http://localhost:5173**

## Seed Data

After running `npm run seed` in the backend:

| Role  | Email              | Password    |
|-------|--------------------|-------------|
| Admin | admin@diamond.com  | password123 |
| User  | john@example.com   | password123 |
| User  | jane@example.com   | password123 |
| User  | bob@example.com    | password123 |
| User  | alice@example.com  | password123 |

- **Bid #1** (Blue Star Diamond) - **Active** - Open for bidding
- **Bid #2** (Royal Emerald Cut) - **Draft**

## API Endpoints

| Method | Endpoint                 | Access | Description          |
|--------|--------------------------|--------|----------------------|
| POST   | /api/auth/login          | Public | Login                |
| POST   | /api/auth/register       | Public | Register             |
| GET    | /api/auth/profile        | Auth   | Get profile          |
| GET    | /api/users               | Admin  | List users           |
| POST   | /api/users               | Admin  | Create user          |
| GET    | /api/diamonds            | Admin  | List diamonds        |
| POST   | /api/diamonds            | Admin  | Create diamond       |
| GET    | /api/bids                | Admin  | List bids            |
| POST   | /api/bids                | Admin  | Create bid           |
| GET    | /api/bidding/active-bids | User   | Active auctions      |
| GET    | /api/bidding/my-bids     | User   | My bids              |
| POST   | /api/bidding             | User   | Place bid            |
| PUT    | /api/bidding/bids/:id    | User   | Update bid amount    |
| GET    | /api/bidding/bids/:id/history | User | Bid history     |
| GET    | /api/bidding/bids/:id/result  | User | Get result       |

## Project Structure

```
Diamond_project/
├── backend/
│   ├── src/
│   │   ├── config/       # Database, JWT config
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   └── utils/
│   ├── scripts/
│   │   └── seed.ts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── routes/
│   │   └── types/
│   └── package.json
└── README.md
```

## Development Commands

### Backend
- `npm run dev` - Start with hot reload
- `npm run build` - Build for production
- `npm run start` - Run production build
- `npm run seed` - Seed database

### Frontend
- `npm run dev` - Start dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Environment Variables

### Backend (.env)
```
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=diamond_bidding
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

### Frontend (.env)
```
VITE_API_BASE_URL=/api
```
(Vite proxies /api to backend in development)

## Troubleshooting

**Database connection failed**
- Ensure PostgreSQL is running
- Verify credentials in `.env`
- Check database exists: `psql -U postgres -l`

**Port already in use**
- Backend: Change `PORT` in `.env`
- Frontend: Edit `vite.config.ts` server.port

**401 on API calls**
- Ensure you're logged in
- Check JWT_SECRET matches between requests
- Clear localStorage and login again

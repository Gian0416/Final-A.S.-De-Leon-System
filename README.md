# A.S. De Leon Glass and Aluminum Fabrication Order Management and Payroll System

Glass and Aluminum Fabrication System for A.S. De Leon.

## Requirements

- Node.js 18+
- MySQL 8 / MariaDB 10.4+
- A Gmail account with an **App Password** (required for Sign up OTP)

## Setup

### 1. Import the database

```bash
mysql -u root -p < database/schema.sql
```

This creates the `asdeleon` database with all tables and demo data.  
Demo employee credentials:
- Username: `jane.doe` — Password: `****123GO!` (has PIN set)
- Username: `juan.delacruz` — Password: `**********Juan_na_mahal_na_mahal_ka`

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` and fill in:

| Key | Description |
|---|---|
| `DB_PASSWORD` | Your MySQL root password (leave empty if none) |
| `SESSION_SECRET` | Any long random string |
| `EMAIL_USER` | Your Gmail address |
| `EMAIL_PASS` | Your Gmail **App Password** (not your login password) |

**Getting a Gmail App Password:**
1. Go to your Google Account → Security → 2-Step Verification (must be enabled)
2. Search for "App passwords" → create one for "Mail"
3. Paste the 16-character password into `EMAIL_PASS`

> Sign up will fail without a valid `EMAIL_USER` and `EMAIL_PASS`.

### 3. Install dependencies and run

**Terminal 1 — Backend:**
```bash
cd backend
npm install
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:#####** in your browser.

## Project Structure

```
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/         (mailer, otp)
│   ├── db.js
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── employee/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── VerifyOtp.jsx
│   │   │   └── Welcome.jsx
│   │   └── styles/
│   ├── index.html
│   └── vite.config.js
├── database/
│   └── schema.sql
└── .gitignore
```

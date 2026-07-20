# EMCOBE Engineering & Consultants

Job Management System — a full-stack MERN application for managing job inquiries, fabrication records, and users.

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React (Vite), Tailwind CSS, Axios   |
| Backend  | Node.js, Express.js                 |
| Database | MongoDB + Mongoose                  |
| Auth     | JWT, bcrypt, Nodemailer (OTP)       |

## Features

- **Authentication** — Sign Up, Login, Forgot Password (6-digit OTP via email)
- **Roles** — Admin (full CRUD) & User (own records only)
- **Job Inquiry** — Full CRUD with search & pagination
- **Fabrication Inquiry** — Full CRUD with search & pagination
- **User Management** — Admin-only user CRUD
- **Profile** — Edit name/username/email, change password
- **Modern UI** — Sidebar layout, tables, modals, toasts, confirmations

## Project Structure

```
Project/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/auth.js
│   ├── models/
│   ├── routes/
│   ├── utils/sendEmail.js
│   ├── seed.js
│   ├── server.js
│   └── .env
└── frontend/
    └── src/
        ├── api/
        ├── components/
        ├── context/
        └── pages/
```

## Prerequisites

- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas URI)

## Setup Instructions

### 1. Backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and update values:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/emcobe
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=EMCOBE <your_email@gmail.com>
```

> **Email tip:** For Gmail, create an [App Password](https://myaccount.google.com/apppasswords).  
> If email is not configured, OTP is returned in the API response (dev mode) so you can still test the flow.

Seed default users:

```bash
npm run seed
```

| Role  | Username  | Email             | Password  |
|-------|-----------|-------------------|-----------|
| Admin | admin     | admin@emcobe.com  | admin123  |
| User  | demouser  | user@emcobe.com   | user123   |

Start the server:

```bash
npm run dev
```

API runs at `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`

## API Endpoints

### Auth
| Method | Endpoint                  | Description        |
|--------|---------------------------|--------------------|
| POST   | /api/auth/signup          | Register           |
| POST   | /api/auth/login           | Login              |
| POST   | /api/auth/forgot-password | Send OTP           |
| POST   | /api/auth/verify-otp      | Verify OTP         |
| POST   | /api/auth/reset-password  | Reset password     |
| GET    | /api/auth/me              | Current user       |

### Users (Admin)
| Method | Endpoint          | Description   |
|--------|-------------------|---------------|
| GET    | /api/users        | List users    |
| POST   | /api/users        | Create user   |
| PUT    | /api/users/:id    | Update user   |
| DELETE | /api/users/:id    | Delete user   |

### Jobs
| Method | Endpoint        | Description  |
|--------|-----------------|--------------|
| GET    | /api/jobs       | List jobs    |
| POST   | /api/jobs       | Create job   |
| PUT    | /api/jobs/:id   | Update job   |
| DELETE | /api/jobs/:id   | Delete job   |

### Fabrication
| Method | Endpoint               | Description         |
|--------|------------------------|---------------------|
| GET    | /api/fabrication       | List fabrications   |
| POST   | /api/fabrication       | Create fabrication  |
| PUT    | /api/fabrication/:id   | Update fabrication  |
| DELETE | /api/fabrication/:id   | Delete fabrication  |

## License

ISC

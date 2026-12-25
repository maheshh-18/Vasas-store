# VASAS — Clothing Brand Store

A full-stack print-on-demand clothing store built with the MERN stack. Customers browse products, place orders and pay online; orders are sent for printing and shipping through the Qikink API.

## Live Demo

- **Store:** https://vasas-store.vercel.app/
- **Backend API:** https://vasas-store.onrender.com

Frontend deployed on Vercel, backend deployed on Render.

## Features

- **Print-on-demand fulfilment** — Qikink API integration for printing and shipping orders
- **Online payments** — Razorpay payment gateway
- **Customer data** — MongoDB (Mongoose) for storing customer and order details
- **Image storage** — AWS S3 bucket for product image uploads (Multer + multer-s3)
- **Authentication** — JWT-based auth with bcrypt password hashing and Google OAuth login
- **Responsive storefront** — React + Tailwind CSS single-page app with client-side routing

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Storage | AWS S3 |
| Payments | Razorpay |
| Fulfilment | Qikink API |
| Auth | JWT, bcrypt, Google OAuth |

## Project Structure

```
Vasas-store/
├── client/   # React frontend (Vite)
└── server/   # Express backend API
    ├── models/
    ├── routes/
    └── middleware/
```

## Getting Started

### Prerequisites

- Node.js
- MongoDB connection string
- Razorpay, Qikink and AWS S3 credentials

### Environment Variables

Create a `.env` file in `server/` (and `client/` if needed) with your own credentials. Never commit `.env` files.

### Run the backend

```bash
cd server
npm install
npm run dev
```

### Run the frontend

```bash
cd client
npm install
npm run dev
```

## Author

**Pathlavath Mahesh** — B.Tech CSE, MLRIT
GitHub: [@maheshh-18](https://github.com/maheshh-18)

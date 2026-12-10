# Wardrobix

A full-stack (MERN + TypeScript) clothing e-commerce platform with a customer storefront and an admin panel. Customers browse collections, manage a cart and wishlist, apply promo codes, and check out with **Khalti** or with reward **points**. Admins manage products, categories, promos, orders and homepage banners from a dashboard.

---

## Features

### Customer storefront
- **Home page** with admin-managed banners
- **Collections**: product listing with filters (category, size, color and more) and a product details page with a gallery and related products
- **Cart & wishlist**: add, remove, change quantity, and sync a guest cart after sign-in
- **Promo codes** applied at checkout
- **Saved addresses**: create, edit, delete
- **Checkout**
  - Online payment through **Khalti** (sandbox or live), with server-side payment verification
  - **Pay with points** from the user's reward balance
- **Orders**: order history and return requests
- **Profile** dialog

### Admin panel (`/admin`)
- **Dashboard** with store stats
- **Products**: create and edit products with multiple images (uploaded to Cloudinary), sizes and colors; manage categories
- **Coupons**: create, edit and delete promo codes
- **Orders**: view and manage customer orders
- **Settings**: manage homepage banners

### Authentication & roles
- Sign-in and sign-up through **Clerk**
- Role-based access (`user` / `admin`). Emails listed in `ADMIN_EMAILS` get the admin role automatically on sign-in.

---

## Tech stack

| Layer    | Technologies |
| -------- | ------------ |
| Frontend | React 19, TypeScript, Vite, React Router 7, Zustand, Tailwind CSS 4, shadcn/ui (Radix), Axios, Sonner |
| Backend  | Node.js, Express 5, TypeScript, Mongoose 9, Zod, Multer, Morgan |
| Database | MongoDB |
| Auth     | Clerk (`@clerk/react`, `@clerk/express`) |
| Media    | Cloudinary |
| Payments | Khalti ePayment API |
| Hosting  | Vercel config for the client (SPA rewrites) |

---

## Project structure

```
Wardrobix/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # UI, layout, auth guards, admin & customer components
│   │   ├── features/        # Per-feature API calls, Zustand stores and types
│   │   ├── pages/           # Route pages (auth, customer, admin)
│   │   ├── lib/             # Axios instance, env, helpers
│   │   └── router.tsx       # Route definitions
│   ├── .env.example
│   └── vercel.json
│
└── server/                  # Express + TypeScript API
    ├── src/
    │   ├── controllers/     # Request handlers (admin, auth, customer)
    │   ├── services/        # Business logic
    │   ├── routes/          # Express routers
    │   ├── models/          # Mongoose models
    │   ├── middleware/      # Auth, error handling, 404
    │   ├── utils/           # Cloudinary, Khalti, helpers
    │   ├── db.ts            # MongoDB connection
    │   └── server.ts        # App entry point
    └── .env.example
```

---

## Getting started

### Prerequisites
- **Node.js** 20 or newer and npm
- A **MongoDB** database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A **[Clerk](https://clerk.com)** application
- A **[Cloudinary](https://cloudinary.com)** account
- A **[Khalti](https://khalti.com)** merchant account (a sandbox account from [test-admin.khalti.com](https://test-admin.khalti.com) is enough for development)

### 1. Clone the repository

```bash
git clone https://github.com/arjinjoshi/Wardrobix.git
```

```bash
cd Wardrobix
```

### 2. Set up the backend

```bash
cd server
```

```bash
npm install
```

```bash
cp .env.example .env
```

Fill in `server/.env` (see [Environment variables](#environment-variables)), then start the API:

```bash
npm run dev
```

The API runs on **http://localhost:8001**. Check it with `GET /health`.

### 3. Set up the frontend

In a second terminal, from the repository root:

```bash
cd client
```

```bash
npm install
```

```bash
cp .env.example .env
```

Fill in `client/.env`, then start the dev server:

```bash
npm run dev
```

The app runs on **http://localhost:5173**.

### 4. Create an admin account
Add your email to `ADMIN_EMAILS` in `server/.env`, restart the server, then sign up or sign in with that email. You can now open `/admin`.

---

## Environment variables

### Backend: `server/.env`

| Variable | Required | Description |
| -------- | :------: | ----------- |
| `CORS_ORIGINS` | No | Comma-separated origins allowed to call the API. Default: `http://localhost:5173` |
| `FRONTEND_URL` | No | Public URL of the frontend, used for Khalti return URLs. Default: `http://localhost:5173` |
| `MONGO_URI` | Yes | MongoDB connection string |
| `CLERK_PUBLISHABLE_KEY` | Yes | Clerk publishable key |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key |
| `ADMIN_EMAILS` | No | Comma-separated emails that get the admin role |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `KHALTI_ENV` | No | `sandbox` (default) or `live` |
| `KHALTI_SECRET_KEY` | Yes | Khalti secret key for the chosen environment |

### Frontend: `client/.env`

| Variable | Required | Description |
| -------- | :------: | ----------- |
| `VITE_BACKEND_URL` | Yes | Base URL of the API, e.g. `http://localhost:8001` |
| `VITE_CLERK_PUBLISHABLE_KEY` | Yes | Clerk publishable key (same Clerk app as the server) |

> `.env` files are git-ignored. Never commit real keys; only the `.env.example` files belong in the repository.

---

## Available scripts

### Server (`server/`)
| Command | Description |
| ------- | ----------- |
| `npm run dev` | Start the API with hot reload (nodemon + tsx) |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Run the compiled build (`dist/server.js`) |

### Client (`client/`)
| Command | Description |
| ------- | ----------- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

---

## API overview

All routes are prefixed by their group. Protected routes need a Clerk session; `/admin` routes also need the admin role.

| Group | Endpoints |
| ----- | --------- |
| Health | `GET /health` |
| Auth | `POST /auth/sync` (sync the signed-in Clerk user to the database), `GET /auth/me` |
| Customer | `GET /customer/home`, `GET /customer/products`, `GET /customer/products/:id` |
| | `GET/POST/PATCH/DELETE /customer/addresses` |
| | `GET /customer/cart`, `POST /customer/cart/items`, `POST /customer/cart/sync`, `PATCH /customer/cart/items/:productId/increase` · `/decrease`, `DELETE /customer/cart/items/:productId` |
| | `GET /customer/wishlist`, `POST /customer/wishlist/items`, `DELETE /customer/wishlist/items/:productId` |
| | `POST /customer/promos/apply` |
| | `POST /customer/checkout/create-session`, `GET /customer/checkout/verify`, `POST /customer/checkout/confirm` |
| | `GET /customer/checkout/points`, `POST /customer/checkout/pay-with-points` |
| | `GET /customer/orders`, `PATCH /customer/orders/:orderId/return` |
| Admin | Products and categories, promos, orders, settings (banners) and dashboard under `/admin/*` |

---

## Payment flow (Khalti)

1. The client calls `POST /customer/checkout/create-session`. The server sends the order to Khalti and returns a `payment_url`.
2. The customer pays on Khalti and is redirected to `FRONTEND_URL/checkout/verify`.
3. The client asks the server to verify the payment. The server looks up the payment (`pidx`) with Khalti and confirms the order only when the status is `Completed`.

Khalti rejects amounts below **Rs 10**. In sandbox mode, use the test credentials from the [Khalti docs](https://docs.khalti.com).

---

## Deployment notes
- **Client**: `client/vercel.json` rewrites every path to `index.html`, so client-side routing works on Vercel. Set `VITE_BACKEND_URL` to your deployed API URL.
- **Server**: run `npm run build`, then `npm start`. Set `CORS_ORIGINS` and `FRONTEND_URL` to your deployed frontend URL and `KHALTI_ENV=live` with a live secret key for production.
- The server port is currently fixed at `8001` in `server/src/server.ts`.

---

## Author

**Arjin Joshi** · [GitHub](https://github.com/arjinjoshi)

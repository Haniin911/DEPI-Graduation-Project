# Donicci

**A calm, colorful online store for socks.** Donicci is a full-stack e-commerce web app: customers browse categories, save favorites, build a cart and place cash-on-delivery orders, while admins manage products, categories, offers, orders and sales from a dedicated dashboard.

**Live demo:** [depi-graduation-project-4y4h.vercel.app](https://depi-graduation-project-4y4h.vercel.app/)

> Built as a graduation project for the DEPI program.

<img width="1879" height="841" alt="image" src="https://github.com/user-attachments/assets/98b9d6d1-0e2b-493c-9e82-99ed57f28d48" />

<img width="1879" height="840" alt="image" src="https://github.com/user-attachments/assets/2d50252a-14d6-4ff1-b71f-60cc30dbabca" />

<img width="1881" height="840" alt="image" src="https://github.com/user-attachments/assets/793f1155-c4af-4974-bf9f-7031d0c60fb0" />




---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Project structure](#project-structure)
4. [Getting started](#getting-started)
5. [Environment variables](#environment-variables)
6. [Main API endpoints](#main-api-endpoints)
7. [Design notes](#design-notes)
8. [Deployment](#deployment)
9. [Roadmap](#roadmap)
10. [Author](#author)

---

## Features

### For customers
- **Dynamic shop menu:** categories are loaded from the database, so any category an admin creates appears in the navigation and on the home page automatically.
- **Product browsing:** category pages with sorting by price, product cards with discount badges and low-stock / out-of-stock indicators.
- **Product details:** image, price and old price, rating, description, related products and a star-rating form.
- **Favorites:** save products with a heart button (on cards and on the product page). Favorites persist in the browser.
- **Shopping cart:** a slide-in cart modal with quantity controls, subtotal, shipping and total. Shipping is free above a threshold.
- **Checkout:** cash on delivery, with the form pre-filled from the customer's account and phone-number validation.
- **Account area:** dashboard, order history (with the option to delete an order until it is confirmed), shipping details and password change with a live requirements checklist.
- **Offers page:** special deals managed by the admin.
- **Authentication:** register and login with JWT, protected routes, and automatic logout on an expired session.
- **Responsive and accessible:** mobile-first layout, keyboard-friendly controls, ARIA labels and reduced-motion support.

### For admins
- **Orders:** review pending orders and confirm them.
- **Sales:** revenue, number of confirmed orders and average order value.
- **Products:** add, edit and delete products with image upload, stock and pricing.
- **Categories:** create, rename and delete categories (IDs are assigned automatically).
- **Offers:** create, edit and delete offers with images.
- **Users:** searchable list of registered users.

---

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Create React App, React Router 6 |
| State | Redux Toolkit (auth, cart, favorites, categories) |
| UI | Bootstrap 5, React-Bootstrap, custom CSS design tokens, React Icons |
| HTTP | Axios with request/response interceptors (token injection, 401 handling) |
| Feedback | SweetAlert2 (toasts and delete confirmations) |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Mongoose |
| Auth | JWT, bcrypt password hashing |
| Uploads | Multer (Cloudinary configuration included) |
| Hosting | Vercel (frontend) |

---

## Project structure

```
.
├── backend/
│   ├── config/          # database and Cloudinary configuration
│   ├── controllers/     # request handlers
│   ├── middleware/      # authentication, uploads, error handling
│   ├── models/          # Mongoose schemas (User, Product, Category, Order, Offer, ...)
│   ├── routes/          # Express routers
│   └── uploads/         # local uploads (development only)
│
├── public/
├── src/
│   ├── app/             # App, store, typed Redux hooks
│   ├── assets/          # images
│   ├── components/
│   │   ├── common/      # SocksCard, ProtectedRoute
│   │   └── layout/      # Header, Footer, AccountSidebar
│   ├── features/        # Redux slices: auth, cart, favorites, categories
│   ├── Pages/           # Home, CategoryPage, ProductDetails, Offers, Contact,
│   │                    # Login, Register, OrderedForm, Account*, admin/
│   ├── services/        # axios setup and API config
│   ├── styles/          # theme.css (design tokens), shared auth/account/admin CSS
│   ├── types/           # shared TypeScript interfaces
│   ├── utils/           # helpers (formatting, toasts, list extraction)
│   └── index.tsx
├── tsconfig.json
├── vercel.json          # SPA rewrites for client-side routing
└── package.json
```

---

## Getting started

### Prerequisites
- Node.js 18 or newer
- npm
- A MongoDB Atlas cluster (or a local MongoDB instance)

### 1. Clone the repository

```bash
git clone https://github.com/Haniin911/DEPI-Graduation-Project.git
cd DEPI-Graduation-Project
```

### 2. Run the backend

```bash
cd backend
npm install
```

Create `backend/.env` (see [Environment variables](#environment-variables)), then:

```bash
npm start
```

The API runs on the port you set in `PORT` (the frontend defaults to `http://localhost:8080/api`).

### 3. Run the frontend

From the project root:

```bash
npm install
npm start
```

The app opens at [http://localhost:3000](http://localhost:3000).

### Useful scripts

| Command | What it does |
|---|---|
| `npm start` | Start the frontend in development mode |
| `npm run build` | Create a production build |
| `npx tsc --noEmit` | Type-check the whole project |

### Creating an admin

New accounts are created with the `user` role. To make an admin, change that user's `role` to `admin` directly in the database (for example from MongoDB Atlas or Compass).

---

## Environment variables

**Never commit `.env` files.** They are listed in `.gitignore`.

### Frontend (`.env` in the project root)

| Variable | Description | Example |
|---|---|---|
| `REACT_APP_API_URL` | Base URL of the backend (the app adds `/api` where needed, see `src/services/config`) | `http://localhost:8080` |

### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `PORT` | Port the API listens on |
| `CLOUDINARY_*` | Cloudinary credentials, if image uploads go through Cloudinary |

Provide a `.env.example` with the variable names only, so others know what to set.

---

## Main API endpoints

All routes are served under the `/api` prefix.

| Resource | Endpoints |
|---|---|
| Auth | `POST /register`, `POST /login`, `GET /me` |
| Products | `GET /products`, `GET /products/:id`, `GET /products/category/:categoryId`, plus admin create / update / delete |
| Categories | `GET /categories`, plus admin create / update / delete |
| Offers | `GET /offers`, plus admin create / update / delete |
| Orders | `POST /orders`, `GET /orders` (own orders), `DELETE /orders/:id`, admin: `GET /ordersall`, `PUT /orders/:id`, `GET /orderSubmited` |
| Reviews | `POST /reviews` |
| Users | `GET /users` (admin), `PUT /users/:id`, `PUT /users/:id/password` |

Protected routes expect an `Authorization: Bearer <token>` header. On the frontend this is added automatically by an Axios interceptor.

---

## Design notes

The interface was redesigned around a few simple rules:

- **Calm over busy:** a warm off-white background, generous spacing, thin borders instead of heavy shadows, and no gradients.
- **Color from content:** soft pastel panels (pink, blue, yellow, mint, lilac) sit behind photos and cards, while text and buttons stay neutral with one purple accent.
- **One typeface** (Outfit) and one consistent rhythm across pages.
- **Gentle motion:** a single soft fade-in, subtle hover transitions, and `prefers-reduced-motion` respected.
- **Design tokens** live in `src/styles/theme.css`, so colors, radius and timing can be changed in one place.

---

## Deployment

**Frontend (Vercel)**
- Framework preset: Create React App.
- Set `REACT_APP_API_URL` to the deployed backend URL, then redeploy.
- `vercel.json` rewrites all routes to `index.html`, so refreshing on a deep link such as `/category/3` works.

**Backend**
- Set `MONGODB_URI`, `JWT_SECRET` and the Cloudinary variables as environment variables on the host.
- In MongoDB Atlas, allow the host's IP addresses under Network Access.
- Restrict CORS to the frontend domain.
- Serverless platforms do not keep files on disk, so uploaded images must be stored on Cloudinary rather than in `backend/uploads`.

---

## Roadmap

- Online payment (card or wallet) alongside cash on delivery
- Product search and richer filters (price range, availability)
- Server-side favorites and cart sync across devices
- Email notifications for order status changes
- Automated tests for the Redux slices and API routes

---
## Demo access
- Customer: demo@example.com / (password)
- Admin: admin@donicci.com / admin123
## Author

**Haneen Shaban**
GitHub: [@Haniin911](https://github.com/Haniin911)

This project does not currently have a license. If you would like to use or contribute to it, please contact the author.

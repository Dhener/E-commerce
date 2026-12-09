# E-commerce (Fullstack)

A fullstack online clothing store built with React, Node.js/Express and MongoDB. It is split into three parts: a customer-facing **storefront** (`frontend/`), an internal **admin panel** (`admin/`) for managing the product catalogue, and a **REST API** (`backend/`) that serves both apps and stores data in MongoDB Atlas. Customers can browse products by category, sign up and log in, and manage a cart that is saved to their account. Admins can upload product images, add products and remove them.

| Folder | What it is | Dev port |
| --- | --- | --- |
| `frontend/` | Customer storefront: shop home, Men / Women / Kids pages, product detail, cart, login/sign-up | 3000 |
| `admin/` | Admin panel: add products (with image upload) and list/remove products | 5173 |
| `backend/` | Express REST API: products, images, users, authentication and carts | 4000 |

## Tech stack

- **Frontend (storefront):** React 18, React Router 6, Create React App (`react-scripts` 5), plain CSS per component, React Context for cart state.
- **Admin panel:** React 18, React Router 6, Vite 5, ESLint.
- **Backend:** Node.js, Express 4, Mongoose 8, MongoDB Atlas, `jsonwebtoken` (JWT auth), `multer` (image uploads), `cors`.
- **Database:** MongoDB (Atlas) with `products` and `users` collections.

## Features

**Storefront**
- Browse all products on the home page, plus "New Collections" and "Popular in Women" sections loaded from the API.
- Category pages for Men, Women and Kids, filtered from the product list returned by the API.
- Product detail page with price and an "Add to cart" button.
- Cart page with quantity display, per-item remove, and a subtotal/total calculated from the product prices.
- Cart badge in the navbar showing the number of items.
- Sign up and log in with email and password; a JWT is stored in `localStorage` and sent as an `auth-token` header. Logout clears it.
- For logged-in users, the cart is saved on the server and restored on the next visit. Guest carts live only in the browser session.

**Admin panel**
- Add a product: title, price, offer price, category (women / men / kid) and image upload.
- List all products with image, prices and category.
- Remove a product from the list.

**Backend**
- Product CRUD endpoints (create, list, delete) with auto-incremented numeric IDs.
- Image upload endpoint (multer, stored on disk and served from `/images`).
- Signup/login issuing JWTs; cart add/remove/get endpoints protected by token middleware.

**Not implemented (yet):** checkout, orders, payments, shipping calculation, promo codes, the newsletter subscription, product search, sorting and pagination, admin authentication, product editing, and password hashing. Some UI elements are static and do not call the API: the "Proceed to checkout" button, the promo-code box, the newsletter form, the sort dropdown, the "Showing 1-12 of 36" text, and the "Related Products" and product description sections (these read from a hardcoded `data.js`).

## Architecture

The storefront and the admin panel are independent React apps. Both talk to the backend over JSON REST calls; the backend is the only component that touches MongoDB.

```mermaid
flowchart LR
    Customer[Customer browser] -->|HTTP + JSON| FE[frontend<br/>React storefront]
    Admin[Admin browser] -->|HTTP + JSON| AD[admin<br/>React + Vite]
    FE -->|REST, auth-token header| API[backend<br/>Express API]
    AD -->|REST, multipart upload| API
    API -->|Mongoose| DB[(MongoDB Atlas<br/>products, users)]
    API -->|static files| IMG[/upload/images/]
    FE -->|image URLs| IMG
    AD -->|image URLs| IMG
```

Authentication is a bearer-style token: `POST /login` or `POST /signup` returns a JWT, the frontend stores it in `localStorage`, and sends it in the `auth-token` header on cart requests. The `fetchUser` middleware verifies it before the cart handlers run.

### Main API endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/` | – | Health check ("Express App is Running") |
| GET | `/allproducts` | – | All products |
| GET | `/newcollections` | – | Recent products, excluding the first one (home page) |
| GET | `/popularinwomen` | – | First four women's products (home page) |
| POST | `/upload` | – | Multipart upload of a product image (field `product`); returns the image URL |
| GET | `/images/:filename` | – | Serves uploaded images |
| POST | `/addproduct` | – | Create a product (used by the admin panel) |
| POST | `/removeproduct` | – | Delete a product by `id` (used by the admin panel) |
| POST | `/signup` | – | Create a user; returns a JWT |
| POST | `/login` | – | Log in; returns a JWT |
| POST | `/addtocart` | `auth-token` | Increment a cart item |
| POST | `/removefromcart` | `auth-token` | Decrement a cart item |
| POST | `/getcart` | `auth-token` | Get the user's cart |

Frontend routes: `/`, `/mens`, `/womens`, `/kids`, `/product/:productId`, `/cart`, `/login`. Admin routes: `/addproduct`, `/listproduct`.

## Getting started

### Prerequisites

- **Node.js 18 or newer** and npm (Vite 5 requires Node 18+).
- A **MongoDB Atlas** cluster (free M0 tier is enough) and its connection string. Create one at [mongodb.com/atlas](https://www.mongodb.com/atlas).

### Environment variables

Each part has an `.env.example` file with placeholder values. Copy it to `.env` and fill in your own values. Never commit a real `.env` file.

| File | Variable | Required | Description |
| --- | --- | --- | --- |
| `backend/.env` | `MONGODB_URI` | yes | MongoDB Atlas connection string |
| `backend/.env` | `JWT_SECRET` | yes | Secret used to sign login tokens (any long random string) |
| `backend/.env` | `PORT` | no | API port, default `4000` |
| `backend/.env` | `CORS_ORIGINS` | no | Comma-separated list of allowed frontend origins, e.g. `http://localhost:3000,http://localhost:5173`. If unset, all origins are allowed |
| `frontend/.env` | `REACT_APP_API_URL` | no | Backend base URL, default `http://localhost:4000` |
| `admin/.env` | `VITE_API_URL` | no | Backend base URL, default `http://localhost:4000` |

The backend reads `.env` through `dotenv`; the React apps read their variables at build time.

### Install and run

Run each part in its own terminal. Start the backend first.

**1. Backend (API on http://localhost:4000)**

```bash
cd backend
cp .env.example .env        # then edit MONGODB_URI and JWT_SECRET
npm install
npm start
```

**2. Storefront (http://localhost:3000)**

```bash
cd frontend
cp .env.example .env        # optional: change REACT_APP_API_URL
npm install
npm start
```

**3. Admin panel (http://localhost:5173)**

```bash
cd admin
cp .env.example .env        # optional: change VITE_API_URL
npm install
npm run dev
```

Production builds:

```bash
cd frontend && npm run build   # outputs frontend/build
cd admin && npm run build      # outputs admin/dist
cd backend && npm start        # runs the API with node index.js
```

The database starts empty. Add products through the admin panel at `/addproduct`, then browse them on the storefront.

## Known limitations

- Product images are saved to the backend's local disk (`backend/upload/images/`). On hosts with ephemeral disks, such as Render's free tier, new uploads are lost on restart or redeploy. Only the images committed to the repo persist.
- The admin panel has no login; anyone with its URL can add or remove products.
- User passwords are stored and compared in plain text.

## Screenshots

| Storefront home | Category page (Women) |
| --- | --- |
| ![Storefront home](docs/screenshots/storefront-home.png) | ![Category page](docs/screenshots/storefront-category.png) |

| Product detail | Cart |
| --- | --- |
| ![Product detail](docs/screenshots/product-detail.png) | ![Cart](docs/screenshots/cart.png) |

| Login / sign up | Admin: add product |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Admin add product](docs/screenshots/admin-add-product.png) |

| Admin: product list |
| --- |
| ![Admin product list](docs/screenshots/admin-product-list.png) |

## Live demo

- Storefront: https://e-commerce-one-tan-jthkv1w6h6.vercel.app/
- Admin panel: https://e-commerce-s3ta.vercel.app/ (no login, see Known limitations)
- API: https://e-commerce-api-5yz6.onrender.com (free tier: the first request after inactivity can take 30–60 seconds)

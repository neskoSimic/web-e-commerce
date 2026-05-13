A small e-commerce web app built with Vue.js. Users can browse products, create listings,
and place orders. Real-time stock updates are synced across all users viewing the same product.

## Tech Stack

- **Vue.js 3** + TypeScript
- **Pinia** — auth store with localStorage persistence
- **Vue Router** — client-side routing with route guards
- **WebSockets** — real-time product availability

## Features

- JWT authentication (register, login, logout)
- Browse and search products with pagination
- Create, edit, and delete your own products (images via Picsum Photos API)
- Buy products from other users; creators cannot buy their own listings
- Out of Stock indicator when quantity hits 0
- Real-time stock updates — all users on the same product page see live changes
- Order history on My Profile page

## Pages

| Route              | Access        |
| ------------------ | ------------- |
| `/`                | Public        |
| `/login`           | Guest only    |
| `/register`        | Guest only    |
| `/products`        | Public        |
| `/products/:id`    | Public        |
| `/products/create` | Authenticated |
| `/profile`         | Authenticated |

## Getting Started

```bash
npm install
npm run dev
```

Make sure the backend is running and set the API base URL in your `.env`:

```
VITE_API_URL=http://localhost:3000
```

## Backend

The app requires a running backend. Clone the backend repo and follow its setup instructions.

## Database

PostgreSQL is run via Docker:

```bash
docker compose up -d
```

Make sure Docker is running before starting the backend.

## Getting Started

1. Start the database:

```bash
   docker compose up -d
```

2. Start the backend:

```bash
   # from the backend directory
   npm install
   npm run dev
```

3. Start the frontend:

```bash
   npm install
   npm run dev
```

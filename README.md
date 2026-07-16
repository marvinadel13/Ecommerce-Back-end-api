# E-Commerce Backend API

This project is a Node.js/Express backend for an e-commerce system. It includes category, product, cart, and order APIs with persistent MongoDB storage.

## Available APIs

- `GET /api/categories`
- `POST /api/categories`
- `GET /api/categories/:id`
- `PATCH /api/categories/:id`
- `DELETE /api/categories/:id`

- `GET /api/products`
- `POST /api/products`
- `GET /api/products/:id`
- `PATCH /api/products/:id`
- `DELETE /api/products/:id`

- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:productId`
- `DELETE /api/cart/items/:productId`
- `DELETE /api/cart`

- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/:id`
- `PATCH /api/orders/:id/status`

## Setup

1. Copy `.env.example` to `.env` and set your MongoDB connection string.
2. Install dependencies: `npm install`
3. Start the server: `npm run dev`

## Notes

- Cart items use product price from the database to prevent tampering.
- Orders store product details and prices permanently so they remain valid after product changes.
- `.gitignore` excludes `node_modules/` and `.env`.

# E-Commerce Backend API

A complete backend API for an e-commerce application that supports categories, products, cart management, and order checkout. Built with **Node.js**, **Express.js**, **MongoDB**, and **Mongoose**.

## Features

- **Categories API**: Create, read, update, and delete categories.
- **Products API**: Create, read, update, delete, and filter products.
- **Cart API**: Add items, update quantities, remove items, clear cart, and maintain accurate totals.
- **Orders API**: Checkout cart into permanent orders with order details and status management.

## Prerequisites

- **Node.js** v18 or newer
- **MongoDB** (local installation or MongoDB Atlas)
- **npm** (included with Node.js)

## Installation

1. Clone the repository:

```bash
git clone <your-repo-url>
cd "Ecommerce Back-end"
```

2. Install dependencies:

```bash
npm install
```

3. Create the environment file:

```bash
cp .env.example .env
```

4. Update `.env` with your configuration:

```text
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/ecommerce
```

5. Seed the database (optional):

```bash
npm run seed
```

6. Start the server:

```bash
npm run dev
```

The API will be available at `http://localhost:3000`.

## Environment Variables

| Variable | Description |
| --- | --- |
| `PORT` | Port where the API server runs. |
| `NODE_ENV` | Application environment (e.g. `development`). |
| `MONGO_URI` | MongoDB connection string. |

## API Endpoints

### Categories

| Method | URL | Description |
| --- | --- | --- |
| GET | `/api/categories` | Get all categories |
| GET | `/api/categories/:id` | Get a single category by ID |
| POST | `/api/categories` | Create a new category |
| PATCH | `/api/categories/:id` | Update an existing category |
| DELETE | `/api/categories/:id` | Delete a category |

### Products

| Method | URL | Description |
| --- | --- | --- |
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get a single product by ID |
| POST | `/api/products` | Create a new product |
| PATCH | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

### Cart

| Method | URL | Description |
| --- | --- | --- |
| GET | `/api/cart` | View the current cart |
| POST | `/api/cart/items` | Add a product to the cart |
| PATCH | `/api/cart/items/:productId` | Update the quantity of a cart item |
| DELETE | `/api/cart/items/:productId` | Remove an item from the cart |
| DELETE | `/api/cart` | Clear the entire cart |

### Orders

| Method | URL | Description |
| --- | --- | --- |
| POST | `/api/orders` | Checkout the cart and create an order |
| GET | `/api/orders` | Get all orders |
| GET | `/api/orders/:id` | Get a single order by ID |
| PATCH | `/api/orders/:id/status` | Update order status |

## Project Structure

```text
.
├── app.js                 # Application entry point
├── config/                # Configuration modules
├── controllers/           # Route controllers
│   ├── cartController.js
│   ├── category.controller.js
│   ├── ordersController.js
│   └── productsController.js
├── db/                    # Database connection logic
│   └── connectDB.js
├── middleware/            # Express middleware
│   └── errorHandler.js
├── models/                # Mongoose schemas and models
│   ├── cart.model.js
│   ├── category.model.js
│   ├── order.model.js
│   └── product.model.js
├── postman/               # Postman collection and environment files
├── routes/                # Route definitions
│   ├── cart.js
│   ├── category.routes.js
│   ├── orders.js
│   └── products.js
├── seed.js                # Optional database seeding script
├── utils/                 # Utility helpers
│   ├── AppError.js
│   └── asyncHandler.js
├── .env.example           # Example environment variables
├── package.json           # Dependencies and scripts
└── README.md              # Project documentation
```
```

## Notes

- Cart item prices are always retrieved from the product database to prevent price tampering.
- Orders store product name and price details permanently so order history remains valid after product changes.
- This project includes a Postman collection in the `postman/` folder for testing the API.

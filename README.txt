E-Commerce Backend API

Repository: https://github.com/marvinadel13/Ecommerce-Back-end-api

Project Summary:
A backend API for an e-commerce application with category, product, cart, and order management. The API uses Node.js, Express.js, MongoDB, and Mongoose to provide a complete shopping backend.

Tech Stack:
- Node.js
- Express.js
- MongoDB
- Mongoose

Features:
- Categories API: create, read, update, delete categories.
- Products API: create, read, update, delete products.
- Cart API: add products to cart, update quantities, remove items, clear cart.
- Orders API: checkout cart into permanent orders, manage order status.

Prerequisites:
- Node.js v18 or newer
- MongoDB running locally or via Atlas
- npm

Installation:
1. Clone the repository:
   git clone https://github.com/marvinadel13/Ecommerce-Back-end-api
   cd "Ecommerce Back-end"
2. Install dependencies:
   npm install
3. Create environment file:
   cp .env.example .env
4. Update .env with your configuration:
   PORT=3000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/ecommerce
5. Seed the database (optional):
   npm run seed
6. Start the server:
   npm run dev

The API will be available at http://localhost:3000

Environment Variables:
- PORT: Application port
- NODE_ENV: Application environment (development)
- MONGO_URI: MongoDB connection string

API Endpoints:
Categories:
- GET /api/categories
- GET /api/categories/:id
- POST /api/categories
- PATCH /api/categories/:id
- DELETE /api/categories/:id

Products:
- GET /api/products
- GET /api/products/:id
- POST /api/products
- PATCH /api/products/:id
- DELETE /api/products/:id

Cart:
- GET /api/cart
- POST /api/cart/items
- PATCH /api/cart/items/:productId
- DELETE /api/cart/items/:productId
- DELETE /api/cart

Orders:
- POST /api/orders
- GET /api/orders
- GET /api/orders/:id
- PATCH /api/orders/:id/status

Project Structure:
- app.js: Application entry point
- config/: Configuration modules
- controllers/: Route handlers
- db/: Database connection logic
- middleware/: Express middleware
- models/: Mongoose models and schemas
- postman/: Postman collection and environment files
- routes/: API route definitions
- seed.js: Optional data seed script
- utils/: Utility helpers
- .env.example: Environment variable template
- README.md: Markdown project documentation

Notes:
- Cart prices are loaded from the product database to prevent tampering.
- Orders store product details permanently for order history accuracy.
- A Postman collection is included in the postman folder for direct API testing.

require('dotenv').config();

const mongoose = require('mongoose');
const Category = require('./models/category.model');
const Product = require('./models/product.model');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    let Order;
    try {
      Order = require('./models/order.model');
    } catch {
      Order = null;
    }

    if (Order) {
      await Order.deleteMany({});
    } else {
      await mongoose.connection.collection('orders').deleteMany({}).catch(() => {});
    }

    await Product.deleteMany({});
    await Category.deleteMany({});

    const categories = await Category.insertMany([
      {
        name: 'Electronics',
        description: 'Gadgets, devices, and tech accessories',
      },
      {
        name: 'Clothing',
        description: 'Apparel and fashion for every season',
      },
      {
        name: 'Home & Garden',
        description: 'Furniture, decor, and outdoor essentials',
      },
    ]);

    const [electronics, clothing, homeGarden] = categories;

    const products = await Product.insertMany([
      {
        name: 'Wireless Bluetooth Headphones',
        description: 'Noise-cancelling over-ear headphones with 30-hour battery life',
        price: 149.99,
        stock: 25,
        category: electronics._id,
        images: ['https://example.com/images/headphones.jpg'],
      },
      {
        name: 'Smartphone Pro 128GB',
        description: '6.7-inch display, triple camera system, and fast charging',
        price: 899.0,
        stock: 15,
        category: electronics._id,
        images: ['https://example.com/images/smartphone.jpg'],
      },
      {
        name: 'Classic Cotton T-Shirt',
        description: 'Soft, breathable cotton tee available in multiple colors',
        price: 24.99,
        stock: 100,
        category: clothing._id,
        images: ['https://example.com/images/tshirt.jpg'],
      },
      {
        name: 'Denim Jacket',
        description: 'Timeless medium-wash denim jacket with a relaxed fit',
        price: 79.99,
        stock: 40,
        category: clothing._id,
        images: ['https://example.com/images/denim-jacket.jpg'],
      },
      {
        name: 'Ceramic Plant Pot Set',
        description: 'Set of 3 minimalist ceramic pots for indoor plants',
        price: 34.99,
        stock: 60,
        category: homeGarden._id,
        images: ['https://example.com/images/plant-pots.jpg'],
      },
      {
        name: 'LED Desk Lamp',
        description: 'Adjustable brightness desk lamp with USB charging port',
        price: 45.5,
        stock: 0,
        category: homeGarden._id,
        images: [],
      },
    ]);

    console.log(
      `Successfully seeded ${categories.length} categories and ${products.length} products.`
    );
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();

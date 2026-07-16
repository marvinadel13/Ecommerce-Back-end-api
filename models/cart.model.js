const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Cart item must reference a product'],
    },
    quantity: {
      type: Number,
      required: [true, 'Cart item quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      default: 1,
    },
    price: {
      type: Number,
      required: [true, 'Cart item price is required'],
      min: [0, 'Price cannot be negative'],
    },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    sessionId: {
      type: String,
      trim: true,
    },
    items: {
      type: [cartItemSchema],
      default: [],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, 'Total price cannot be negative'],
      default: 0,
    },
  },
  { timestamps: true }
);

cartSchema.index({ sessionId: 1 }, { unique: true, sparse: true });
cartSchema.index({ user: 1 }, { unique: true, sparse: true });

cartSchema.methods.calculateTotalPrice = function () {
  this.totalPrice = this.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  return this.totalPrice;
};

const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;

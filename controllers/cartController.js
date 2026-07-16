const Product = require('../models/product.model');
const Cart = require('../models/cart.model');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getCartFilter = (req) => {
  if (req.user?.id) {
    return { user: req.user.id };
  }

  const sessionId =
    req.headers['x-session-id'] || req.query.sessionId || req.body.sessionId;
  return sessionId ? { sessionId } : null;
};

const getCartOwnership = (req) => {
  if (req.user?.id) {
    return { user: req.user.id };
  }

  return {
    sessionId: req.headers['x-session-id'] || req.query.sessionId || req.body.sessionId,
  };
};

const findOrCreateCart = async (query, data) => {
  let cart = await Cart.findOne(query).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ ...data, items: [], totalPrice: 0 });
    cart = await Cart.findById(cart._id).populate('items.product');
  }
  return cart;
};

exports.getCart = asyncHandler(async (req, res, next) => {
  const filter = getCartFilter(req);
  if (!filter) {
    return next(new AppError('sessionId is required for cart access', 400));
  }

  const cart = await findOrCreateCart(filter, getCartOwnership(req));

  res.status(200).json({
    status: 'success',
    message: 'Cart retrieved successfully',
    data: { cart },
  });
});

exports.addCartItem = asyncHandler(async (req, res, next) => {
  const filter = getCartFilter(req);
  if (!filter) {
    return next(new AppError('sessionId is required for cart access', 400));
  }

  const { productId, quantity = 1 } = req.body;
  if (!productId) {
    return next(new AppError('productId is required', 400));
  }

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1) {
    return next(
      new AppError('Quantity must be an integer greater than or equal to 1', 400)
    );
  }

  const product = await Product.findById(productId);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  if (product.stock <= 0) {
    return next(new AppError('Product is out of stock', 400));
  }

  const ownership = getCartOwnership(req);
  let cart = await Cart.findOne(filter);
  if (!cart) {
    cart = new Cart({ ...ownership, items: [], totalPrice: 0 });
  }

  const existingItem = cart.items.find((item) =>
    item.product.toString() === productId.toString()
  );

  if (existingItem) {
    const newQuantity = existingItem.quantity + qty;
    if (newQuantity > product.stock) {
      return next(
        new AppError('Requested quantity exceeds available stock', 400)
      );
    }

    existingItem.quantity = newQuantity;
    existingItem.price = product.price;
  } else {
    cart.items.push({
      product: product._id,
      quantity: qty,
      price: product.price,
    });
  }

  cart.calculateTotalPrice();
  await cart.save();
  await cart.populate('items.product');

  res.status(200).json({
    status: 'success',
    message: 'Product added to cart',
    data: { cart },
  });
});

exports.updateCartItem = asyncHandler(async (req, res, next) => {
  const filter = getCartFilter(req);
  if (!filter) {
    return next(new AppError('sessionId is required for cart access', 400));
  }

  const { productId } = req.params;
  const { quantity } = req.body;

  if (quantity === undefined) {
    return next(new AppError('quantity is required', 400));
  }

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 0) {
    return next(
      new AppError('Quantity must be an integer greater than or equal to 0', 400)
    );
  }

  const product = await Product.findById(productId);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  const cart = await Cart.findOne(filter);
  if (!cart) {
    return next(new AppError('Cart not found', 404));
  }

  const itemIndex = cart.items.findIndex((item) =>
    item.product.toString() === productId.toString()
  );

  if (itemIndex === -1) {
    return next(new AppError('Product not found in cart', 404));
  }

  if (qty === 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    if (qty > product.stock) {
      return next(
        new AppError('Requested quantity exceeds available stock', 400)
      );
    }

    cart.items[itemIndex].quantity = qty;
    cart.items[itemIndex].price = product.price;
  }

  cart.calculateTotalPrice();
  await cart.save();
  await cart.populate('items.product');

  res.status(200).json({
    status: 'success',
    message: 'Cart item updated successfully',
    data: { cart },
  });
});

exports.removeCartItem = asyncHandler(async (req, res, next) => {
  const filter = getCartFilter(req);
  if (!filter) {
    return next(new AppError('sessionId is required for cart access', 400));
  }

  const { productId } = req.params;
  const cart = await Cart.findOne(filter);
  if (!cart) {
    return next(new AppError('Cart not found', 404));
  }

  const itemIndex = cart.items.findIndex((item) =>
    item.product.toString() === productId.toString()
  );

  if (itemIndex === -1) {
    return next(new AppError('Product not found in cart', 404));
  }

  cart.items.splice(itemIndex, 1);
  cart.calculateTotalPrice();
  await cart.save();
  await cart.populate('items.product');

  res.status(200).json({
    status: 'success',
    message: 'Product removed from cart',
    data: { cart },
  });
});

exports.clearCart = asyncHandler(async (req, res, next) => {
  const filter = getCartFilter(req);
  if (!filter) {
    return next(new AppError('sessionId is required for cart access', 400));
  }

  const ownership = getCartOwnership(req);
  let cart = await Cart.findOne(filter);
  if (!cart) {
    cart = await Cart.create({ ...ownership, items: [], totalPrice: 0 });
  } else {
    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();
  }

  await cart.populate('items.product');

  res.status(200).json({
    status: 'success',
    message: 'Cart emptied successfully',
    data: { cart },
  });
});

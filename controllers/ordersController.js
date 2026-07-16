const mongoose = require('mongoose');
const Product = require('../models/product.model');
const Cart = require('../models/cart.model');
const Order = require('../models/order.model');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getOwnershipFilter = (req) => {
  if (req.user?.id) {
    return { user: req.user.id };
  }

  const sessionId =
    req.headers['x-session-id'] || req.query.sessionId || req.body.sessionId;
  return sessionId ? { sessionId } : null;
};

exports.createOrder = asyncHandler(async (req, res, next) => {
  const filter = getOwnershipFilter(req);
  if (!filter) {
    return next(new AppError('sessionId is required to create an order', 400));
  }

  const shippingAddress = req.body.shippingAddress;
  if (
    !shippingAddress ||
    !shippingAddress.street ||
    !shippingAddress.city ||
    !shippingAddress.country
  ) {
    return next(
      new AppError(
        'shippingAddress with street, city, and country is required',
        400
      )
    );
  }

  const cart = await Cart.findOne(filter).populate('items.product');
  if (!cart || cart.items.length === 0) {
    return next(new AppError('Cart is empty', 400));
  }

  const productIds = cart.items.map((item) => item.product._id.toString());
  const products = await Product.find({ _id: { $in: productIds } });
  const productsById = new Map(products.map((product) => [product._id.toString(), product]));

  const orderItems = [];
  let calculatedTotal = 0;

  for (const cartItem of cart.items) {
    const productId = cartItem.product._id.toString();
    const product = productsById.get(productId);

    if (!product) {
      return next(
        new AppError(
          `Product ${cartItem.product.name || cartItem.product._id} is no longer available`,
          400
        )
      );
    }

    if (cartItem.quantity > product.stock) {
      return next(
        new AppError(
          `Not enough stock for ${product.name}. Available: ${product.stock}`,
          400
        )
      );
    }

    const itemPrice = product.price;
    const itemQuantity = cartItem.quantity;
    orderItems.push({
      product: product._id,
      name: product.name,
      price: itemPrice,
      quantity: itemQuantity,
    });
    calculatedTotal += itemPrice * itemQuantity;
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const order = await Order.create(
      [
        {
          items: orderItems,
          totalPrice: calculatedTotal,
          shippingAddress,
          ...filter,
        },
      ],
      { session }
    );

    await Promise.all(
      orderItems.map((orderItem) =>
        Product.findByIdAndUpdate(
          orderItem.product,
          { $inc: { stock: -orderItem.quantity } },
          { session, new: true }
        )
      )
    );

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save({ session });

    await session.commitTransaction();
    session.endSession();

    const createdOrder = await Order.findById(order[0]._id);

    res.status(201).json({
      status: 'success',
      message: 'Order created successfully',
      data: { order: createdOrder },
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    return next(err);
  }
});

exports.getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find();

  res.status(200).json({
    status: 'success',
    message: 'Orders retrieved successfully',
    results: orders.length,
    data: { orders },
  });
});

exports.getOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Order retrieved successfully',
    data: { order },
  });
});

exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  const allowedStatuses = [
    'pending',
    'confirmed',
    'shipped',
    'delivered',
    'cancelled',
  ];

  if (!status || !allowedStatuses.includes(status)) {
    return next(
      new AppError(
        `Status is required and must be one of: ${allowedStatuses.join(', ')}`,
        400
      )
    );
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );

  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'Order status updated successfully',
    data: { order },
  });
});

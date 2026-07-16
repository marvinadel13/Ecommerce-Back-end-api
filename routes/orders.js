const express = require('express');
const ordersController = require('../controllers/ordersController');

const router = express.Router();

router.route('/').post(ordersController.createOrder).get(ordersController.getAllOrders);
router.route('/:id').get(ordersController.getOrder);
router.route('/:id/status').patch(ordersController.updateOrderStatus);

module.exports = router;

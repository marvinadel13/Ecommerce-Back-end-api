const express = require('express');
const cartController = require('../controllers/cartController');

const router = express.Router();

router.route('/').get(cartController.getCart).delete(cartController.clearCart);
router.route('/items').post(cartController.addCartItem);
router
  .route('/items/:productId')
  .patch(cartController.updateCartItem)
  .delete(cartController.removeCartItem);

module.exports = router;

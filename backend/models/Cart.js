const mongoose = require('mongoose');

const CartItemSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  img: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    default: 1
  }
});

const CartSchema = new mongoose.Schema({
  cartId: {
    type: String,
    required: true,
    unique: true
  },
  items: [CartItemSchema],
  totalPrice: {
    type: Number,
    required: true,
    default: 0
  }
});

module.exports = mongoose.model('Cart', CartSchema);

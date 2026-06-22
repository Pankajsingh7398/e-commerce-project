const Cart = require('../models/Cart');

// Helper to calculate total price of cart items
const calculateTotal = (items) => {
  return items.reduce((total, item) => total + (item.price * item.quantity), 0);
};

// @desc    Get cart by cartId
// @route   GET /api/cart
exports.getCart = async (req, res) => {
  try {
    const cartId = req.query.cartId || req.headers['x-cart-id'];
    if (!cartId) {
      return res.status(400).json({ message: 'Cart ID is required' });
    }

    let cart = await Cart.findOne({ cartId });
    if (!cart) {
      // Create a new cart if it doesn't exist
      cart = new Cart({ cartId, items: [], totalPrice: 0 });
      await cart.save();
    }
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/add
exports.addToCart = async (req, res) => {
  try {
    const { cartId, id, name, price, img, quantity = 1 } = req.body;
    if (!cartId || !id) {
      return res.status(400).json({ message: 'Cart ID and Product ID are required' });
    }

    let cart = await Cart.findOne({ cartId });
    if (!cart) {
      cart = new Cart({ cartId, items: [], totalPrice: 0 });
    }

    // Check if item already in cart
    const itemIndex = cart.items.findIndex(item => item.id === id);

    if (itemIndex > -1) {
      // Increment quantity
      cart.items[itemIndex].quantity += Number(quantity);
    } else {
      // Add new item
      cart.items.push({ id, name, price, img, quantity: Number(quantity) });
    }

    cart.totalPrice = calculateTotal(cart.items);
    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update item quantity
// @route   PUT /api/cart/update
exports.updateCartItem = async (req, res) => {
  try {
    const { cartId, id, quantity } = req.body;
    if (!cartId || !id || quantity === undefined) {
      return res.status(400).json({ message: 'Cart ID, Product ID, and Quantity are required' });
    }

    let cart = await Cart.findOne({ cartId });
    if (!cart) {
      return res.status(404).json({ message: 'Cart Not Found' });
    }

    const itemIndex = cart.items.findIndex(item => item.id === id);
    if (itemIndex > -1) {
      if (Number(quantity) <= 0) {
        cart.items.splice(itemIndex, 1);
      } else {
        cart.items[itemIndex].quantity = Number(quantity);
      }
      cart.totalPrice = calculateTotal(cart.items);
      await cart.save();
      res.json(cart);
    } else {
      res.status(404).json({ message: 'Item Not Found in Cart' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:id
exports.removeFromCart = async (req, res) => {
  try {
    const productId = req.params.id;
    const cartId = req.query.cartId || req.headers['x-cart-id'];

    if (!cartId) {
      return res.status(400).json({ message: 'Cart ID is required' });
    }

    let cart = await Cart.findOne({ cartId });
    if (!cart) {
      return res.status(404).json({ message: 'Cart Not Found' });
    }

    cart.items = cart.items.filter(item => item.id !== productId);
    cart.totalPrice = calculateTotal(cart.items);
    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

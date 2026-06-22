const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Seller = require('../models/Seller');

// @desc    Create new order
// @route   POST /api/orders
// @access  Public / Private
exports.createOrder = async (req, res) => {
  try {
    const { customerName, email, phone, address, cartId, totalPrice } = req.body;

    if (!customerName || !email || !phone || !address || !cartId) {
      return res.status(400).json({ message: 'All shipping information and Cart ID are required' });
    }

    // Fetch the cart
    const cart = await Cart.findOne({ cartId });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty or does not exist' });
    }

    // Process each item: map to DB product, associate with correct seller, deduct stock, calculate commission
    const orderItems = [];
    let subtotal = 0;
    let totalCommission = 0;

    for (const item of cart.items) {
      const dbProduct = await Product.findOne({ id: item.id }).populate('seller');
      let itemSellerId = null;
      let commissionRate = 10; // Default 10%

      if (dbProduct) {
        // Deduct stock
        dbProduct.stock = Math.max(0, dbProduct.stock - item.quantity);
        await dbProduct.save();

        if (dbProduct.seller) {
          itemSellerId = dbProduct.seller._id;
          commissionRate = dbProduct.seller.commissionRate || 10;
        }
      }

      const itemCost = item.price * item.quantity;
      const itemCommission = (itemCost * commissionRate) / 100;

      // Update seller's total earnings in database
      if (itemSellerId) {
        await Seller.findByIdAndUpdate(itemSellerId, {
          $inc: { totalEarnings: itemCost - itemCommission }
        });
      }

      subtotal += itemCost;
      totalCommission += itemCommission;

      orderItems.push({
        id: item.id,
        name: item.name,
        price: item.price,
        img: item.img,
        quantity: item.quantity,
        seller: itemSellerId
      });
    }

    // Generate unique order ID
    const orderNum = `QB-${Math.floor(100000 + Math.random() * 900000)}`;

    // Create the order
    const order = new Order({
      id: orderNum,
      customer: req.user ? req.user._id : null,
      customerName,
      email,
      phone,
      address,
      products: orderItems,
      subtotal: subtotal,
      totalPrice: totalPrice || subtotal,
      commission: totalCommission,
      sellerAmount: subtotal - totalCommission,
      paymentStatus: 'pending',
      status: 'Pending'
    });

    await order.save();

    // Clear cart items in database
    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    res.status(201).json({ message: 'Order Placed Successfully', order });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get orders (based on user role)
// @route   GET /api/orders
// @access  Private
exports.getOrders = async (req, res) => {
  try {
    const role = req.user.role;
    let orders = [];

    if (role === 'admin') {
      orders = await Order.find({}).sort({ createdAt: -1 }).populate('products.seller', 'storeName');
    } else if (role === 'seller') {
      const seller = await Seller.findOne({ user: req.user._id });
      if (!seller) {
        return res.status(404).json({ message: 'Seller profile not found' });
      }
      // Return orders containing products belonging to this seller
      orders = await Order.find({ 'products.seller': seller._id }).sort({ createdAt: -1 });
    } else {
      // Customer: return orders owned by this user
      orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    }

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id
// @access  Private (Seller/Admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const order = await Order.findOne({ id: req.params.id });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status || order.status;
    order.paymentStatus = paymentStatus || order.paymentStatus;

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

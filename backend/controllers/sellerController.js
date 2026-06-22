const Seller = require('../models/Seller');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Register as a seller
// @route   POST /api/sellers/register
// @access  Private
exports.registerSeller = async (req, res) => {
  try {
    const { storeName, businessEmail, phone, address, logo, gstNumber } = req.body;

    let seller = await Seller.findOne({ user: req.user._id });
    if (seller) {
      return res.status(400).json({ message: 'Seller profile already exists for this user' });
    }

    seller = await Seller.create({
      user: req.user._id,
      storeName,
      businessEmail,
      phone,
      address,
      logo,
      gstNumber,
      status: 'pending' // Default status is pending admin approval
    });

    // Update user role to seller
    await User.findByIdAndUpdate(req.user._id, { role: 'seller' });

    res.status(201).json(seller);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get seller dashboard statistics
// @route   GET /api/sellers/dashboard
// @access  Private (Seller only)
exports.getSellerDashboard = async (req, res) => {
  try {
    const seller = await Seller.findOne({ user: req.user._id });
    if (!seller) {
      return res.status(404).json({ message: 'Seller profile not found' });
    }

    // Total Products
    const totalProducts = await Product.countDocuments({ seller: seller._id });

    // Find all orders containing this seller's products
    const orders = await Order.find({ 'products.seller': seller._id });

    // Calculate revenue & commission
    let totalRevenue = 0;
    let totalOrders = orders.length;

    orders.forEach(order => {
      order.products.forEach(item => {
        if (item.seller && item.seller.toString() === seller._id.toString()) {
          totalRevenue += item.price * item.quantity;
        }
      });
    });

    const platformCommission = (totalRevenue * (seller.commissionRate || 10)) / 100;
    const netEarnings = totalRevenue - platformCommission;

    // Low stock products
    const lowStockProducts = await Product.find({ seller: seller._id, stock: { $lte: 5 } });

    // Recent orders (last 5)
    const recentOrders = orders.slice(-5).reverse();

    // Top selling products (simplified aggregate)
    const productsMap = {};
    orders.forEach(order => {
      order.products.forEach(item => {
        if (item.seller && item.seller.toString() === seller._id.toString()) {
          if (!productsMap[item.id]) {
            productsMap[item.id] = { name: item.name, quantity: 0, sales: 0 };
          }
          productsMap[item.id].quantity += item.quantity;
          productsMap[item.id].sales += item.price * item.quantity;
        }
      });
    });

    const topSellingProducts = Object.values(productsMap)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    res.json({
      seller,
      totalProducts,
      totalOrders,
      totalRevenue,
      platformCommission,
      netEarnings,
      lowStockProducts,
      recentOrders,
      topSellingProducts
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update seller store profile
// @route   PUT /api/sellers/profile
// @access  Private (Seller only)
exports.updateSellerProfile = async (req, res) => {
  try {
    const { storeName, phone, address, logo, gstNumber } = req.body;

    let seller = await Seller.findOne({ user: req.user._id });
    if (!seller) {
      return res.status(404).json({ message: 'Seller profile not found' });
    }

    seller.storeName = storeName || seller.storeName;
    seller.phone = phone || seller.phone;
    seller.address = address || seller.address;
    seller.logo = logo || seller.logo;
    seller.gstNumber = gstNumber || seller.gstNumber;

    const updatedSeller = await seller.save();
    res.json(updatedSeller);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

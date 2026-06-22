const User = require('../models/User');
const Seller = require('../models/Seller');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Get Admin Dashboard metrics
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
exports.getAdminDashboard = async (req, res) => {
  try {
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalSellers = await User.countDocuments({ role: 'seller' });
    const totalProducts = await Product.countDocuments({});
    const totalOrders = await Order.countDocuments({});

    // Platform revenue (commissions sum)
    const orders = await Order.find({});
    let platformRevenue = 0;
    orders.forEach(order => {
      platformRevenue += order.commission || 0;
    });

    // Recent orders (last 5)
    const recentOrders = await Order.find({}).sort({ createdAt: -1 }).limit(5);

    // Revenue grouped by month (last 6 months)
    const monthlyRevenue = {};
    orders.forEach(order => {
      const month = new Date(order.createdAt).toLocaleString('default', { month: 'short', year: 'numeric' });
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + (order.commission || 0);
    });

    const monthlyRevenueChart = Object.keys(monthlyRevenue).map(month => ({
      month,
      revenue: monthlyRevenue[month]
    }));

    // Top categories based on products
    const categoriesMap = {};
    const allProducts = await Product.find({});
    allProducts.forEach(prod => {
      categoriesMap[prod.category] = (categoriesMap[prod.category] || 0) + 1;
    });

    const topCategories = Object.keys(categoriesMap).map(name => ({
      name,
      count: categoriesMap[name]
    })).sort((a, b) => b.count - a.count).slice(0, 5);

    res.json({
      totalCustomers,
      totalSellers,
      totalProducts,
      totalOrders,
      platformRevenue,
      commissionEarnings: platformRevenue,
      monthlyRevenueChart,
      topCategories,
      recentOrders
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all sellers
// @route   GET /api/admin/sellers
// @access  Private (Admin only)
exports.getSellers = async (req, res) => {
  try {
    const sellers = await Seller.find({}).populate('user', 'name email');
    res.json(sellers);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Approve / Reject / Block Seller
// @route   PUT /api/admin/sellers/:id
// @access  Private (Admin only)
exports.updateSellerStatus = async (req, res) => {
  try {
    const { status, commissionRate } = req.body;
    const seller = await Seller.findById(req.params.id);

    if (!seller) {
      return res.status(404).json({ message: 'Seller not found' });
    }

    seller.status = status || seller.status;
    if (commissionRate !== undefined) {
      seller.commissionRate = commissionRate;
    }

    await seller.save();

    // If blocked, also block related user role or handle block state
    if (status === 'blocked') {
      await User.findByIdAndUpdate(seller.user, { role: 'customer' });
    } else if (status === 'approved') {
      await User.findByIdAndUpdate(seller.user, { role: 'seller' });
    }

    res.json({ message: `Seller status updated to ${seller.status}`, seller });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get detailed platform revenue analytics
// @route   GET /api/admin/revenue
// @access  Private (Admin only)
exports.getRevenueDetails = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'Delivered' });
    let totalSales = 0;
    let totalCommissions = 0;

    orders.forEach(order => {
      totalSales += order.totalPrice;
      totalCommissions += order.commission || 0;
    });

    res.json({
      totalSales,
      totalCommissions,
      netPlatformEarnings: totalCommissions
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

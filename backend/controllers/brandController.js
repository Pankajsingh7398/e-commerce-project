const Brand = require('../models/Brand');

// @desc    Get all brands
// @route   GET /api/brands
exports.getBrands = async (req, res) => {
  try {
    const brands = await Brand.find({});
    res.json(brands);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

const Product = require('../models/Product');
const Seller = require('../models/Seller');

// @desc    Get all products (with search, filter, pagination, seller scope)
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    const { category, brand, isFlashDeal, isFeatured, seller, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    // Only active products unless a specific seller is query-filtering their own Catalog
    if (!seller) {
      filter.status = 'active';
    }

    if (category) filter.category = new RegExp(category, 'i');
    if (brand) filter.brand = new RegExp(brand, 'i');
    if (isFlashDeal) filter.isFlashDeal = isFlashDeal === 'true';
    if (isFeatured) filter.isFeatured = isFeatured === 'true';
    if (seller) filter.seller = seller;

    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const count = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate('seller', 'storeName logo')
      .skip(skip)
      .limit(Number(limit));

    res.json({
      products,
      page: Number(page),
      pages: Math.ceil(count / Number(limit)),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get product by id
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id }).populate('seller', 'storeName logo');
    if (!product) {
      return res.status(404).json({ message: 'Product Not Found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Create a product (Seller only)
// @route   POST /api/products
// @access  Private (Seller only)
exports.createProduct = async (req, res) => {
  try {
    const seller = await Seller.findOne({ user: req.user._id });
    if (!seller) {
      return res.status(403).json({ message: 'Sellers profile not found or user is not a seller' });
    }
    if (seller.status !== 'approved') {
      return res.status(403).json({ message: `Seller account is ${seller.status}. Product creation restricted.` });
    }

    const { name, description, category, brand, price, discountPrice, stock, image, images, specs, features, featured } = req.body;

    // Generate unique ID
    const randomId = 'prod_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();

    const product = await Product.create({
      id: randomId,
      seller: seller._id,
      name,
      description,
      category,
      brand,
      price,
      originalPrice: discountPrice || price, // originalPrice holds non-discounted
      discountPrice,
      stock,
      image: image || (images && images[0]) || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
      images: images || [],
      specs: specs || [],
      features: features || [],
      featured: featured === true || featured === 'true',
      isFeatured: featured === true || featured === 'true',
      status: 'active'
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update a product (Seller / Admin)
// @route   PUT /api/products/:id
// @access  Private (Seller or Admin only)
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const isSeller = req.user.role === 'seller';
    const isAdmin = req.user.role === 'admin';

    if (isSeller) {
      const seller = await Seller.findOne({ user: req.user._id });
      if (!seller || product.seller.toString() !== seller._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this product' });
      }
    } else if (!isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { name, description, category, brand, price, discountPrice, stock, image, images, status, featured } = req.body;

    product.name = name || product.name;
    product.description = description || product.description;
    product.category = category || product.category;
    product.brand = brand || product.brand;
    product.price = price !== undefined ? price : product.price;
    product.originalPrice = discountPrice !== undefined ? discountPrice : product.originalPrice;
    product.stock = stock !== undefined ? stock : product.stock;
    product.image = image || product.image;
    product.images = images || product.images;
    product.status = status || product.status;
    product.featured = featured !== undefined ? (featured === true || featured === 'true') : product.featured;
    product.isFeatured = product.featured;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete a product (Seller / Admin)
// @route   DELETE /api/products/:id
// @access  Private (Seller or Admin only)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const isSeller = req.user.role === 'seller';
    const isAdmin = req.user.role === 'admin';

    if (isSeller) {
      const seller = await Seller.findOne({ user: req.user._id });
      if (!seller || product.seller.toString() !== seller._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to delete this product' });
      }
    } else if (!isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Product.deleteOne({ id: req.params.id });
    res.json({ message: 'Product removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

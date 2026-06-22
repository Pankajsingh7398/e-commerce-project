const mongoose = require('mongoose');

const BrandSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  logo: {
    type: String,
    required: true
  },
  productCount: {
    type: Number,
    default: 0
  }
});

module.exports = mongoose.model('Brand', BrandSchema);

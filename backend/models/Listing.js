const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  cropType: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    required: true,
    enum: ['quintal', 'kg', 'ton']
  },
  harvestDate: {
    type: Date,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String // URL or path to uploaded image
  },
  mlData: {
    grade: {
      type: String,
      enum: ['A', 'B', 'C']
    },
    confidence: Number,
    suggestedPrice: Number,
    priceMin: Number,
    priceMax: Number
  },
  askingPrice: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'sold', 'expired'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Listing', listingSchema);


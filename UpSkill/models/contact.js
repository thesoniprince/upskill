const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  age: { type: Number, required: true },
  institution: { type: String },
  business: { type: String },
  reason: { type: String, required: true },
  donation: { type: Boolean, default: false },
  amount: { type: Number },
  callback: { type: Boolean, default: false },
  message: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Contact', contactSchema);

const mongoose = require('mongoose');

const donorProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  bloodGroup: { 
    type: String, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: true
  },
  location: { type: String, required: true },
  availability: { type: Boolean, default: true },
  age: { type: Number, required: true },
  phone: { type: String, required: true },
  medicalEligibility: { type: Boolean, default: true },
  lastDonationDate: { type: Date },
  donationHistory: [{
    date: { type: Date, default: Date.now },
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['Completed', 'Pending', 'Cancelled'], default: 'Completed' }
  }],
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DonorProfile', donorProfileSchema);

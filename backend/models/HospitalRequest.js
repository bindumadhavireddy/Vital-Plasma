const mongoose = require('mongoose');

const hospitalRequestSchema = new mongoose.Schema({
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bloodGroupRequired: { 
    type: String, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    required: true
  },
  location: { type: String, required: true },
  urgencyLevel: { type: String, enum: ['Normal', 'Urgent', 'Emergency'], default: 'Normal' },
  requestStatus: { type: String, enum: ['Open', 'Matched', 'Fulfilled', 'Cancelled'], default: 'Open' },
  matchedDonorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HospitalRequest', hospitalRequestSchema);

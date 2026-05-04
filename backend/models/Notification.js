const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'HospitalRequest' },
  message: { type: String, required: true },
  type: { type: String, enum: ['Emergency', 'Update', 'Info'], default: 'Info' },
  responseStatus: { type: String, enum: ['Pending', 'Accepted', 'Declined', 'Callback'], default: 'Pending' },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', notificationSchema);

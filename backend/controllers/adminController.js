const User = require('../models/User');
const HospitalRequest = require('../models/HospitalRequest');
const AdminLog = require('../models/AdminLog');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllRequests = async (req, res) => {
  try {
    const requests = await HospitalRequest.find().populate('hospitalId', 'name');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLogs = async (req, res) => {
  try {
    const logs = await AdminLog.find().sort('-timestamp').limit(50);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const logAction = async (actionType, performedBy, targetId, details) => {
  await AdminLog.create({ actionType, performedBy, targetId, details });
};

module.exports = { getAllUsers, getAllRequests, getLogs, logAction };

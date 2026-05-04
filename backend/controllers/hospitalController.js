const HospitalRequest = require('../models/HospitalRequest');
const DonorProfile = require('../models/DonorProfile');
const Notification = require('../models/Notification');

const searchDonors = async (req, res) => {
  try {
    const { bloodGroup, location, availability } = req.query;
    
    let query = {};
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (location) query.location = new RegExp(location, 'i');
    if (availability !== undefined) query.availability = availability === 'true';

    const donors = await DonorProfile.find(query).populate('userId', 'name email');
    res.json(donors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createRequest = async (req, res) => {
  try {
    const { bloodGroupRequired, location, urgencyLevel, targetDonorId } = req.body;
    
    const request = await HospitalRequest.create({
      hospitalId: req.user.id,
      bloodGroupRequired,
      location,
      urgencyLevel
    });

    if (targetDonorId) {
      // Create notification for specific donor
      const notification = await Notification.create({
        donorId: targetDonorId,
        requestId: request._id,
        message: `Urgent! ${bloodGroupRequired} plasma needed at ${location}.`,
        type: urgencyLevel === 'Emergency' ? 'Emergency' : 'Update'
      });

      // Emit socket event if we were doing it directly here, but usually better in routes/server
      req.app.get('io').to(`user_${targetDonorId}`).emit('newNotification', notification);
    }

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyRequests = async (req, res) => {
  try {
    const requests = await HospitalRequest.find({ hospitalId: req.user.id });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { searchDonors, createRequest, getMyRequests };

const Notification = require('../models/Notification');

const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ donorId: req.user.id }).sort('-createdAt');
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateNotificationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, donorId: req.user.id },
      { responseStatus: status, read: true },
      { new: true }
    );
    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getNotifications, updateNotificationStatus };

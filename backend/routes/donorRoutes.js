const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, toggleAvailability } = require('../controllers/donorController');
const { getNotifications, updateNotificationStatus } = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('Donor'));

router.route('/profile')
  .get(getProfile)
  .put(updateProfile);

router.put('/availability', toggleAvailability);

router.route('/notifications')
  .get(getNotifications);
  
router.put('/notifications/:id', updateNotificationStatus);

module.exports = router;

const express = require('express');
const router = express.Router();
const { searchDonors, createRequest, getMyRequests } = require('../controllers/hospitalController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('Hospital', 'Admin')); // Admins can also do hospital things if needed

router.get('/search', searchDonors);
router.route('/requests')
  .get(getMyRequests)
  .post(createRequest);

module.exports = router;

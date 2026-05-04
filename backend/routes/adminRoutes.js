const express = require('express');
const router = express.Router();
const { getAllUsers, getAllRequests, getLogs } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('Admin'));

router.get('/users', getAllUsers);
router.get('/requests', getAllRequests);
router.get('/logs', getLogs);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAvailableAgents,
  getUserStats,
} = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/auth');

// Protect all routes
router.use(protect);

// Statistics route
router.get('/stats/overview', restrictTo('admin'), getUserStats);

// Available agents route
router.get('/agents/available', restrictTo('agent', 'admin'), getAvailableAgents);

// Main user routes
router.route('/').get(restrictTo('admin'), getAllUsers);

router
  .route('/:id')
  .get(getUserById)
  .put(restrictTo('admin'), updateUser)
  .delete(restrictTo('admin'), deleteUser);

module.exports = router;

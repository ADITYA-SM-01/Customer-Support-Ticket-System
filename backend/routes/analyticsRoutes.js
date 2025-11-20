const express = require('express');
const router = express.Router();
const {
  getDashboardAnalytics,
  getTicketTrends,
  getAgentPerformance,
  getSatisfactionMetrics,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

// All analytics routes require authentication
router.use(protect);

// Dashboard analytics - accessible to all authenticated users
router.get('/dashboard', getDashboardAnalytics);

// Ticket trends - agents and admins only
router.get('/trends', authorize('agent', 'admin'), getTicketTrends);

// Agent performance - agents can see their own, admins see all
router.get('/agent-performance', authorize('agent', 'admin'), getAgentPerformance);

// Satisfaction metrics - admin only
router.get('/satisfaction', authorize('admin'), getSatisfactionMetrics);

module.exports = router;

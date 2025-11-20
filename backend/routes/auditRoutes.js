const express = require('express');
const router = express.Router();
const {
  getTicketAuditTrail,
  getUserActivity,
  getAllAuditLogs,
  getAuditStats,
  getRecentActivity,
} = require('../controllers/auditController');
const { protect, authorize } = require('../middleware/auth');

// Get recent activity feed
router.get('/recent', protect, getRecentActivity);

// Get ticket audit trail
router.get('/ticket/:ticketId', protect, getTicketAuditTrail);

// Get user activity
router.get('/user/:userId', protect, getUserActivity);

// Get all audit logs (Admin only)
router.get('/', protect, authorize('admin'), getAllAuditLogs);

// Get audit statistics (Admin only)
router.get('/stats', protect, authorize('admin'), getAuditStats);

module.exports = router;

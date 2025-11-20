const AuditLog = require('../models/AuditLog');
const User = require('../models/User');

// @desc    Get audit trail for a specific ticket
// @route   GET /api/audit/ticket/:ticketId
// @access  Private (Agent, Admin, or ticket owner)
exports.getTicketAuditTrail = async (req, res, next) => {
  try {
    const { ticketId } = req.params;
    const { limit = 50, page = 1 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const auditLogs = await AuditLog.find({ ticketRef: ticketId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('performedBy', 'name email role');

    const total = await AuditLog.countDocuments({ ticketRef: ticketId });

    res.status(200).json({
      status: 'success',
      results: auditLogs.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
      data: {
        auditLogs,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user activity log
// @route   GET /api/audit/user/:userId
// @access  Private (Admin or self)
exports.getUserActivity = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { limit = 50, page = 1, action } = req.query;

    // Check permissions
    if (req.user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only view your own activity',
      });
    }

    const query = { performedBy: userId };
    if (action) {
      query.action = action.toUpperCase();
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const auditLogs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('ticketRef', 'subject status priority');

    const total = await AuditLog.countDocuments(query);

    res.status(200).json({
      status: 'success',
      results: auditLogs.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
      data: {
        auditLogs,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all audit logs (Admin only)
// @route   GET /api/audit
// @access  Private (Admin)
exports.getAllAuditLogs = async (req, res, next) => {
  try {
    const { limit = 50, page = 1, action, entityType, startDate, endDate } = req.query;

    console.log('🔍 Audit Logs Request:', { limit, page, action, entityType, startDate, endDate });

    // Get current user's domain
    const currentUser = await User.findById(req.user.id);
    
    const query = {};
    
    // Domain-based filtering for admins
    if (req.user.role === 'admin' && currentUser.domain) {
      query.domain = currentUser.domain;
      console.log('🔐 Admin viewing audit logs from domain:', currentUser.domain);
    }

    // Filter by action
    if (action) {
      query.action = action.toUpperCase();
    }

    // Filter by entity type
    if (entityType) {
      query.entityType = entityType.toUpperCase();
    }

    // Filter by date range
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    console.log('📋 Audit Query:', query);

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const auditLogs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('performedBy', 'name email role')
      .populate('ticketRef', 'subject status');

    const total = await AuditLog.countDocuments(query);

    console.log('✅ Audit Logs Found:', { count: auditLogs.length, total });

    res.status(200).json({
      status: 'success',
      results: auditLogs.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
      data: {
        auditLogs,
      },
    });
  } catch (error) {
    console.error('❌ Audit Logs Error:', error);
    next(error);
  }
};

// @desc    Get audit statistics
// @route   GET /api/audit/stats
// @access  Private (Admin)
exports.getAuditStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    // Get current user's domain
    const currentUser = await User.findById(req.user.id);
    
    const query = {};
    
    // Domain-based filtering for admins
    if (req.user.role === 'admin' && currentUser.domain) {
      query.domain = currentUser.domain;
      console.log('📈 Admin viewing audit stats for domain:', currentUser.domain);
    }
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    // Get action breakdown
    const actionStats = await AuditLog.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Get entity type breakdown
    const entityStats = await AuditLog.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$entityType',
          count: { $sum: 1 },
        },
      },
    ]);

    // Get most active users
    const userStats = await AuditLog.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$performedBy',
          count: { $sum: 1 },
          name: { $first: '$performedByName' },
          role: { $first: '$performedByRole' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Get activity by day
    const dailyActivity = await AuditLog.aggregate([
      { $match: query },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const totalActions = await AuditLog.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: {
        totalActions,
        actionBreakdown: actionStats,
        entityBreakdown: entityStats,
        topUsers: userStats,
        dailyActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent activity (dashboard feed)
// @route   GET /api/audit/recent
// @access  Private
exports.getRecentActivity = async (req, res, next) => {
  try {
    const { limit = 20 } = req.query;
    const currentUser = await User.findById(req.user.id);

    const query = {};

    // Filter by domain for agents and admins
    if (req.user.role === 'agent' || req.user.role === 'admin') {
      if (currentUser.domain) {
        query.domain = currentUser.domain;
        console.log(`📰 ${req.user.role === 'admin' ? 'Admin' : 'Agent'} viewing recent activity from domain:`, currentUser.domain);
      }
    }

    // Customers only see their own activity
    if (req.user.role === 'customer') {
      query.performedBy = req.user.id;
    }

    const auditLogs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('performedBy', 'name email role')
      .populate('ticketRef', 'subject status');

    res.status(200).json({
      status: 'success',
      results: auditLogs.length,
      data: {
        activities: auditLogs,
      },
    });
  } catch (error) {
    next(error);
  }
};

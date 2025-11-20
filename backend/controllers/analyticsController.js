const Ticket = require('../models/Ticket');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

// @desc    Get comprehensive dashboard analytics
// @route   GET /api/analytics/dashboard
// @access  Private
exports.getDashboardAnalytics = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Build base filter for domain restriction
    const baseFilter = {};
    if (req.user.role === 'agent' || req.user.role === 'admin') {
      baseFilter.customerDomain = currentUser.domain;
      console.log(`📊 ${req.user.role === 'admin' ? 'Admin' : 'Agent'} analytics for domain:`, currentUser.domain);
    } else if (req.user.role === 'customer') {
      baseFilter.customer = req.user.id;
    }

    // Total tickets
    const totalTickets = await Ticket.countDocuments(baseFilter);

    // Status breakdown
    const statusCounts = await Ticket.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Priority breakdown
    const priorityCounts = await Ticket.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    // Category breakdown
    const categoryCounts = await Ticket.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
    ]);

    // Recent tickets
    const recentTickets = await Ticket.find(baseFilter)
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('customer', 'name email')
      .populate('assignedTo', 'name email');

    // Tickets created today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ticketsToday = await Ticket.countDocuments({
      ...baseFilter,
      createdAt: { $gte: today },
    });

    // Average resolution time
    const resolvedTickets = await Ticket.find({
      ...baseFilter,
      status: 'RESOLVED',
      resolvedAt: { $ne: null },
    });

    let avgResolutionTime = 0;
    if (resolvedTickets.length > 0) {
      const totalTime = resolvedTickets.reduce((sum, ticket) => {
        const resolutionTime = ticket.resolvedAt - ticket.createdAt;
        return sum + resolutionTime;
      }, 0);
      avgResolutionTime = Math.floor(totalTime / resolvedTickets.length / (1000 * 60 * 60)); // in hours
    }

    // Tickets by day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const ticketsByDay = await Ticket.aggregate([
      {
        $match: {
          ...baseFilter,
          createdAt: { $gte: sevenDaysAgo },
        },
      },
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

    // Agent performance (for admins and agents)
    let agentStats = null;
    if (req.user.role === 'admin' || req.user.role === 'agent') {
      const agentFilter = req.user.role === 'agent' ? { _id: req.user.id } : {};
      const agents = await User.find({ ...agentFilter, role: 'agent' });

      agentStats = await Promise.all(
        agents.map(async (agent) => {
          const assignedCount = await Ticket.countDocuments({
            ...baseFilter,
            assignedTo: agent._id,
          });
          const resolvedCount = await Ticket.countDocuments({
            ...baseFilter,
            assignedTo: agent._id,
            status: 'RESOLVED',
          });

          return {
            id: agent._id,
            name: agent.name,
            email: agent.email,
            assigned: assignedCount,
            resolved: resolvedCount,
            resolutionRate:
              assignedCount > 0 ? Math.round((resolvedCount / assignedCount) * 100) : 0,
          };
        })
      );
    }

    // Recent activity
    const activityFilter = {};
    if (req.user.role === 'agent' || req.user.role === 'admin') {
      activityFilter.domain = currentUser.domain;
    } else if (req.user.role === 'customer') {
      activityFilter.performedBy = req.user.id;
    }

    const recentActivity = await AuditLog.find(activityFilter)
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('performedBy', 'name email role')
      .populate('ticketRef', 'subject status');

    res.status(200).json({
      status: 'success',
      data: {
        overview: {
          totalTickets,
          ticketsToday,
          avgResolutionTime,
        },
        statusBreakdown: statusCounts,
        priorityBreakdown: priorityCounts,
        categoryBreakdown: categoryCounts,
        recentTickets,
        ticketTrends: ticketsByDay,
        agentPerformance: agentStats,
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get ticket trends and analytics
// @route   GET /api/analytics/trends
// @access  Private (Agent, Admin)
exports.getTicketTrends = async (req, res, next) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;

    const currentUser = await User.findById(req.user.id);
    const baseFilter = {};
    if (req.user.role === 'agent' || req.user.role === 'admin') {
      baseFilter.customerDomain = currentUser.domain;
      console.log(`📈 ${req.user.role === 'admin' ? 'Admin' : 'Agent'} trends for domain:`, currentUser.domain);
    }

    // Date range filter
    const dateFilter = { ...baseFilter };
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }

    // Group by format
    const groupFormats = {
      day: '%Y-%m-%d',
      week: '%Y-W%V',
      month: '%Y-%m',
    };

    const trends = await Ticket.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            date: {
              $dateToString: {
                format: groupFormats[groupBy] || groupFormats.day,
                date: '$createdAt',
              },
            },
            status: '$status',
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.date': 1 } },
    ]);

    // Resolution rate trend
    const resolutionTrend = await Ticket.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            $dateToString: {
              format: groupFormats[groupBy] || groupFormats.day,
              date: '$createdAt',
            },
          },
          total: { $sum: 1 },
          resolved: {
            $sum: {
              $cond: [{ $eq: ['$status', 'RESOLVED'] }, 1, 0],
            },
          },
        },
      },
      {
        $project: {
          date: '$_id',
          total: 1,
          resolved: 1,
          resolutionRate: {
            $multiply: [{ $divide: ['$resolved', '$total'] }, 100],
          },
        },
      },
      { $sort: { date: 1 } },
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        trends,
        resolutionTrend,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get agent performance metrics
// @route   GET /api/analytics/agent-performance
// @access  Private (Agent, Admin)
exports.getAgentPerformance = async (req, res, next) => {
  try {
    const { agentId, startDate, endDate } = req.query;

    const currentUser = await User.findById(req.user.id);

    // Determine which agents to analyze
    let agentFilter = { role: 'agent' };
    if (req.user.role === 'agent') {
      agentFilter = { _id: req.user.id, role: 'agent' };
    } else if (agentId) {
      agentFilter = { _id: agentId, role: 'agent' };
    }

    const agents = await User.find(agentFilter);

    const performance = await Promise.all(
      agents.map(async (agent) => {
        const ticketFilter = { assignedTo: agent._id };

        // Apply date range
        if (startDate || endDate) {
          ticketFilter.createdAt = {};
          if (startDate) ticketFilter.createdAt.$gte = new Date(startDate);
          if (endDate) ticketFilter.createdAt.$lte = new Date(endDate);
        }

        // Apply domain restriction for agents and admins
        if (req.user.role === 'agent' || req.user.role === 'admin') {
          ticketFilter.customerDomain = currentUser.domain;
        }

        const totalAssigned = await Ticket.countDocuments(ticketFilter);
        const resolved = await Ticket.countDocuments({
          ...ticketFilter,
          status: 'RESOLVED',
        });
        const inProgress = await Ticket.countDocuments({
          ...ticketFilter,
          status: 'IN_PROGRESS',
        });
        const open = await Ticket.countDocuments({
          ...ticketFilter,
          status: 'OPEN',
        });

        // Calculate average resolution time
        const resolvedTickets = await Ticket.find({
          ...ticketFilter,
          status: 'RESOLVED',
          resolvedAt: { $ne: null },
        });

        let avgResolutionTime = 0;
        if (resolvedTickets.length > 0) {
          const totalTime = resolvedTickets.reduce((sum, ticket) => {
            return sum + (ticket.resolvedAt - ticket.createdAt);
          }, 0);
          avgResolutionTime = Math.floor(totalTime / resolvedTickets.length / (1000 * 60 * 60));
        }

        // Get tickets by priority
        const priorityBreakdown = await Ticket.aggregate([
          { $match: ticketFilter },
          {
            $group: {
              _id: '$priority',
              count: { $sum: 1 },
            },
          },
        ]);

        return {
          agent: {
            id: agent._id,
            name: agent.name,
            email: agent.email,
          },
          metrics: {
            totalAssigned,
            resolved,
            inProgress,
            open,
            resolutionRate: totalAssigned > 0 ? Math.round((resolved / totalAssigned) * 100) : 0,
            avgResolutionTimeHours: avgResolutionTime,
          },
          priorityBreakdown,
        };
      })
    );

    res.status(200).json({
      status: 'success',
      data: {
        performance,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer satisfaction metrics
// @route   GET /api/analytics/satisfaction
// @access  Private (Admin)
exports.getSatisfactionMetrics = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    // Get current user's domain for filtering
    const currentUser = await User.findById(req.user.id);
    
    const dateFilter = {};
    
    // Domain-based filtering for admins
    if (req.user.role === 'admin' && currentUser.domain) {
      dateFilter.customerDomain = currentUser.domain;
      console.log('😊 Admin viewing satisfaction metrics for domain:', currentUser.domain);
    }
    
    if (startDate || endDate) {
      dateFilter.resolvedAt = {};
      if (startDate) dateFilter.resolvedAt.$gte = new Date(startDate);
      if (endDate) dateFilter.resolvedAt.$lte = new Date(endDate);
    }

    // Calculate average resolution time
    const tickets = await Ticket.find({
      ...dateFilter,
      status: { $in: ['RESOLVED', 'CLOSED'] },
      resolvedAt: { $ne: null },
    });

    const resolutionTimes = tickets.map((ticket) => {
      return (ticket.resolvedAt - ticket.createdAt) / (1000 * 60 * 60); // hours
    });

    const avgResolutionTime =
      resolutionTimes.length > 0
        ? resolutionTimes.reduce((a, b) => a + b, 0) / resolutionTimes.length
        : 0;

    // First response time (time to first comment)
    const ticketsWithComments = await Ticket.find({
      ...dateFilter,
      'comments.0': { $exists: true },
    });

    const firstResponseTimes = ticketsWithComments.map((ticket) => {
      const firstComment = ticket.comments[0];
      return (firstComment.timestamp - ticket.createdAt) / (1000 * 60); // minutes
    });

    const avgFirstResponseTime =
      firstResponseTimes.length > 0
        ? firstResponseTimes.reduce((a, b) => a + b, 0) / firstResponseTimes.length
        : 0;

    // Reopened tickets count
    const reopenedTickets = await Ticket.countDocuments({
      ...dateFilter,
      status: 'OPEN',
      resolvedAt: { $ne: null },
    });

    res.status(200).json({
      status: 'success',
      data: {
        avgResolutionTimeHours: Math.round(avgResolutionTime * 100) / 100,
        avgFirstResponseTimeMinutes: Math.round(avgFirstResponseTime * 100) / 100,
        totalResolvedTickets: tickets.length,
        reopenedTickets,
        reopenRate:
          tickets.length > 0 ? Math.round((reopenedTickets / tickets.length) * 100) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

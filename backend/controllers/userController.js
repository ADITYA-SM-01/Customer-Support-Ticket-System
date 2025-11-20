const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin only)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 10 } = req.query;

    // Get current user's domain
    const currentUser = await User.findById(req.user.id);
    
    const query = {};
    
    // Domain-based filtering for admins
    if (req.user.role === 'admin' && currentUser.domain) {
      query.domain = currentUser.domain;
      console.log('👥 Admin viewing users from domain:', currentUser.domain);
    }
    
    if (role) {
      query.role = role.toLowerCase();
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(query)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.status(200).json({
      status: 'success',
      results: users.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
      data: {
        users,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private (Admin, or own profile)
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Check permissions (Admin can view all, others only their own)
    if (req.user.role !== 'admin' && req.user.id !== user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to access this user',
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Admin only)
exports.updateUser = async (req, res, next) => {
  try {
    const { name, email, role, isActive, department, phone } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Store old values for audit log
    const oldValues = {
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      department: user.department,
      phone: user.phone,
    };

    // Update fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (typeof isActive !== 'undefined') user.isActive = isActive;
    if (department) user.department = department;
    if (phone) user.phone = phone;

    await user.save();

    // Log the action in audit trail
    const action = typeof isActive !== 'undefined' && isActive !== oldValues.isActive
      ? (isActive ? 'USER_UNBLOCKED' : 'USER_BLOCKED')
      : 'USER_UPDATED';

    await AuditLog.logAction({
      action,
      performedBy: req.user._id,
      entityType: 'User',
      entityId: user._id,
      changes: {
        before: oldValues,
        after: {
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          department: user.department,
          phone: user.phone,
        },
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(200).json({
      status: 'success',
      message: 'User updated successfully',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Prevent deleting yourself
    if (req.user.id === user._id.toString()) {
      return res.status(400).json({
        status: 'error',
        message: 'You cannot delete your own account',
      });
    }

    // Store user details before deletion for audit log
    const userDetails = {
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      isActive: user.isActive,
    };

    // Delete all tickets created by this user
    const Ticket = require('../models/Ticket');
    const deletedTickets = await Ticket.deleteMany({ customer: user._id });
    
    console.log(`🗑️ Admin deleted ${deletedTickets.deletedCount} tickets for user: ${user.email}`);

    await user.deleteOne();

    // Log the deletion in audit trail
    await AuditLog.logAction({
      action: 'USER_DELETED',
      performedBy: req.user._id,
      entityType: 'User',
      entityId: user._id,
      changes: {
        before: userDetails,
        after: null,
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      description: `User deleted: ${user.email}. ${deletedTickets.deletedCount} tickets also deleted.`,
    });

    res.status(200).json({
      status: 'success',
      message: 'User deleted successfully',
      data: {
        deletedTicketsCount: deletedTickets.deletedCount
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get agents for assignment
// @route   GET /api/users/agents/available
// @access  Private (Agent, Admin)
exports.getAvailableAgents = async (req, res, next) => {
  try {
    // Get current user's domain
    const currentUser = await User.findById(req.user.id);
    
    const query = {
      role: { $in: ['agent', 'admin'] },
      isActive: true,
    };
    
    // Domain-based filtering for agents and admins
    if (currentUser.domain) {
      query.domain = currentUser.domain;
      console.log('👨‍💼 Fetching agents from domain:', currentUser.domain);
    }
    
    const agents = await User.find(query).select('name email department agentStats');

    res.status(200).json({
      status: 'success',
      results: agents.length,
      data: {
        agents,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user statistics
// @route   GET /api/users/stats/overview
// @access  Private (Admin only)
exports.getUserStats = async (req, res, next) => {
  try {
    // Get current user's domain
    const currentUser = await User.findById(req.user.id);
    
    const query = {};
    
    // Domain-based filtering for admins
    if (req.user.role === 'admin' && currentUser.domain) {
      query.domain = currentUser.domain;
      console.log('📊 Admin viewing stats for domain:', currentUser.domain);
    }
    
    const totalUsers = await User.countDocuments(query);
    const activeUsers = await User.countDocuments({ ...query, isActive: true });
    const customers = await User.countDocuments({ ...query, role: 'customer' });
    const agents = await User.countDocuments({ ...query, role: 'agent' });
    const admins = await User.countDocuments({ ...query, role: 'admin' });

    res.status(200).json({
      status: 'success',
      data: {
        totalUsers,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers,
        roleBreakdown: {
          customers,
          agents,
          admins,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

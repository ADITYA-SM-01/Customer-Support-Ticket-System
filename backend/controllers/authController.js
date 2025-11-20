const User = require('../models/User');
const Ticket = require('../models/Ticket');
const AuditLog = require('../models/AuditLog');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { name, email, password, role, phone, department } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'User with this email already exists',
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'customer',
      phone,
      department,
    });

    // Generate token
    const token = generateToken(user._id);

    // Log audit trail
    await AuditLog.logAction({
      action: 'USER_CREATED',
      entityType: 'USER',
      entityId: user._id,
      performedBy: user._id,
      performedByName: user.name,
      performedByRole: user.role,
      changes: {
        after: {
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      metadata: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        description: `User registered: ${user.email}`,
      },
      domain: user.domain,
    });

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          phone: user.phone,
          isActive: user.isActive,
          createdAt: user.createdAt,
          lastLogin: user.lastLogin,
          domain: user.domain,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { email, password } = req.body;

    // Check if user exists and include password
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password',
      });
    }

    // Check if user is active
    if (!user.isActive) {
      // Log failed login attempt for blocked user
      await AuditLog.logAction({
        action: 'LOGIN_FAILED',
        entityType: 'AUTH',
        entityId: user._id,
        performedBy: user._id,
        performedByName: user.name,
        performedByRole: user.role,
        metadata: {
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
          description: 'Login attempt by blocked user',
        },
        domain: user.domain,
      });

      return res.status(403).json({
        status: 'error',
        message: 'Your account has been blocked by an administrator. Please contact support.',
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      // Log failed login attempt
      await AuditLog.logAction({
        action: 'LOGIN_FAILED',
        entityType: 'AUTH',
        entityId: user._id,
        performedBy: user._id,
        performedByName: user.name,
        performedByRole: user.role,
        metadata: {
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
          description: `Failed login attempt for: ${email}`,
        },
        domain: user.domain,
      });

      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password',
      });
    }

    // Update last login
    user.lastLogin = Date.now();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    // Log successful login
    await AuditLog.logAction({
      action: 'LOGIN_SUCCESS',
      entityType: 'AUTH',
      entityId: user._id,
      performedBy: user._id,
      performedByName: user.name,
      performedByRole: user.role,
      metadata: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        description: `Successful login: ${email}`,
      },
      domain: user.domain,
    });

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          phone: user.phone,
          isActive: user.isActive,
          createdAt: user.createdAt,
          lastLogin: user.lastLogin,
          domain: user.domain,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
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

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, department } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Update fields
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (department) user.department = department;

    await user.save();

    // Log audit trail
    await AuditLog.logAction({
      action: 'USER_UPDATED',
      entityType: 'USER',
      entityId: user._id,
      performedBy: req.user.id,
      performedByName: user.name,
      performedByRole: user.role,
      changes: {
        after: { name, phone, department },
      },
      metadata: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        description: 'Updated profile information',
      },
      domain: user.domain,
    });

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide current and new password',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'New password must be at least 6 characters',
      });
    }

    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);

    if (!isPasswordValid) {
      return res.status(401).json({
        status: 'error',
        message: 'Current password is incorrect',
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Log logout action
    await AuditLog.logAction({
      action: 'LOGOUT',
      entityType: 'AUTH',
      entityId: user._id,
      performedBy: user._id,
      performedByName: user.name,
      performedByRole: user.role,
      metadata: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        description: `User logged out: ${user.email}`,
      },
      domain: user.domain,
    });

    res.status(200).json({
      status: 'success',
      message: 'Logout successful',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete own account
// @route   DELETE /api/auth/account
// @access  Private
exports.deleteAccount = async (req, res, next) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide your password to confirm account deletion',
      });
    }

    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        status: 'error',
        message: 'Password is incorrect',
      });
    }

    // Delete all tickets created by this user
    const deletedTickets = await Ticket.deleteMany({ customer: user._id });
    
    console.log(`🗑️ Deleted ${deletedTickets.deletedCount} tickets for user: ${user.email}`);

    // Log account deletion before deleting
    await AuditLog.logAction({
      action: 'USER_DELETED',
      entityType: 'USER',
      entityId: user._id,
      performedBy: user._id,
      performedByName: user.name,
      performedByRole: user.role,
      metadata: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        description: `User deleted their own account: ${user.email}. ${deletedTickets.deletedCount} tickets also deleted.`,
      },
      domain: user.domain,
    });

    // Delete the user
    await User.findByIdAndDelete(req.user.id);

    res.status(200).json({
      status: 'success',
      message: 'Account deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};


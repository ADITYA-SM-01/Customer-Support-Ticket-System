const Ticket = require('../models/Ticket');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { validationResult } = require('express-validator');

// @desc    Create a new ticket
// @route   POST /api/tickets
// @access  Private (Customer, Agent, Admin)
exports.createTicket = async (req, res, next) => {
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

    const { subject, description, priority, category, tags } = req.body;

    // Check for duplicate ticket (same subject, description, and customer)
    const duplicateTicket = await Ticket.findOne({
      customer: req.user.id,
      subject: subject.trim(),
      description: description.trim(),
      status: { $in: ['OPEN', 'IN_PROGRESS'] } // Only check open/in-progress tickets
    });

    if (duplicateTicket) {
      return res.status(409).json({
        status: 'error',
        message: 'A ticket with the same subject and description already exists.',
        data: {
          existingTicket: {
            id: duplicateTicket._id,
            subject: duplicateTicket.subject,
            status: duplicateTicket.status,
            priority: duplicateTicket.priority,
            createdAt: duplicateTicket.createdAt
          }
        }
      });
    }

    // Get customer info from authenticated user
    const customer = await User.findById(req.user.id);
    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Create ticket
    const ticket = await Ticket.create({
      subject,
      description,
      priority: priority || 'MEDIUM',
      category: category || 'General',
      tags: tags || [],
      customer: customer._id,
      customerName: customer.name,
      customerEmail: customer.email,
      status: 'OPEN',
      lastUpdatedBy: req.user.id,
    });

    console.log('✅ Ticket Created:', {
      ticketId: ticket._id,
      customerEmail: ticket.customerEmail,
      customerDomain: ticket.customerDomain,
      customerUserDomain: customer.domain
    });

    // Log audit trail
    await AuditLog.logAction({
      action: 'TICKET_CREATED',
      entityType: 'TICKET',
      entityId: ticket._id,
      performedBy: req.user.id,
      performedByName: customer.name,
      performedByRole: customer.role,
      changes: {
        after: {
          subject: ticket.subject,
          priority: ticket.priority,
          status: ticket.status,
          category: ticket.category,
        },
      },
      metadata: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        description: `Created ticket: ${ticket.subject}`,
      },
      ticketRef: ticket._id,
      domain: ticket.customerDomain,
    });

    res.status(201).json({
      status: 'success',
      message: 'Ticket created successfully',
      data: {
        ticket,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tickets
// @route   GET /api/tickets
// @access  Private
exports.getAllTickets = async (req, res, next) => {
  try {
    const { status, priority, category, page = 1, limit = 10, sortBy = '-createdAt' } = req.query;

    // Get current user's domain
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    console.log('🔍 getAllTickets - User Info:', {
      userId: currentUser._id,
      email: currentUser.email,
      domain: currentUser.domain,
      role: currentUser.role
    });

    // Build query
    const query = {};

    // Role-based filtering with domain restriction for ALL roles
    if (req.user.role === 'customer') {
      // Customers only see their own tickets
      query.customer = req.user.id;
    } else if (req.user.role === 'agent' || req.user.role === 'admin') {
      // Agents and Admins see ALL tickets from their domain only
      query.customerDomain = currentUser.domain;
      console.log(`🎫 ${req.user.role === 'admin' ? 'Admin' : 'Agent'} Query Filter:`, { customerDomain: currentUser.domain });
    }

    // Filter by status
    if (status) {
      query.status = status.toUpperCase();
    }

    // Filter by priority
    if (priority) {
      query.priority = priority.toUpperCase();
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const tickets = await Ticket.find(query)
      .sort(sortBy)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('customer', 'name email domain')
      .populate('assignedTo', 'name email domain')
      .populate('lastUpdatedBy', 'name email');

    // Filter out tickets where customer was deleted (customer is null after populate)
    const validTickets = tickets.filter(ticket => ticket.customer !== null);

    console.log('📊 Tickets Found:', tickets.length);
    console.log('✅ Valid Tickets (customer exists):', validTickets.length);
    if (validTickets.length > 0) {
      console.log('🎫 Sample Ticket Domains:', validTickets.slice(0, 3).map(t => ({
        id: t._id,
        customerEmail: t.customerEmail,
        customerDomain: t.customerDomain
      })));
    }

    // Get total count for pagination
    const total = await Ticket.countDocuments(query);

    res.status(200).json({
      status: 'success',
      results: validTickets.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
      data: {
        tickets: validTickets,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get ticket by ID
// @route   GET /api/tickets/:id
// @access  Private
exports.getTicketById = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('customer', 'name email phone domain')
      .populate('assignedTo', 'name email department domain')
      .populate('comments.author', 'name email role')
      .populate('lastUpdatedBy', 'name email');

    if (!ticket) {
      return res.status(404).json({
        status: 'error',
        message: 'Ticket not found',
      });
    }

    // Get current user's domain
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Check access permissions with domain restriction
    if (req.user.role === 'customer') {
      // Customers can only see their own tickets
      if (ticket.customer._id.toString() !== req.user.id) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to access this ticket',
        });
      }
    } else if (req.user.role === 'agent') {
      // Agents can only see tickets from their domain
      if (ticket.customerDomain !== currentUser.domain) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to access tickets from other domains',
        });
      }
    }
    // Admins have no restrictions

    res.status(200).json({
      status: 'success',
      data: {
        ticket,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update ticket status
// @route   PUT /api/tickets/:id/status
// @access  Private (Agent, Admin)
exports.updateTicketStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    // Validate status
    const validStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
    if (!status || !validStatuses.includes(status.toUpperCase())) {
      return res.status(400).json({
        status: 'error',
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        status: 'error',
        message: 'Ticket not found',
      });
    }

    // Check permissions
    if (
      req.user.role === 'agent' &&
      ticket.assignedTo &&
      ticket.assignedTo.toString() !== req.user.id
    ) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only update tickets assigned to you',
      });
    }

    // Store old status for audit
    const oldStatus = ticket.status;
    
    // Update status
    ticket.status = status.toUpperCase();
    ticket.lastUpdatedBy = req.user.id;

    await ticket.save();

    // Log audit trail
    const user = await User.findById(req.user.id);
    await AuditLog.logAction({
      action: 'STATUS_CHANGED',
      entityType: 'TICKET',
      entityId: ticket._id,
      performedBy: req.user.id,
      performedByName: user.name,
      performedByRole: user.role,
      changes: {
        before: { status: oldStatus },
        after: { status: ticket.status },
      },
      metadata: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        description: `Changed status from ${oldStatus} to ${ticket.status}`,
      },
      ticketRef: ticket._id,
      domain: ticket.customerDomain,
    });

    res.status(200).json({
      status: 'success',
      message: 'Ticket status updated successfully',
      data: {
        ticket,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update ticket details
// @route   PUT /api/tickets/:id
// @access  Private (Agent, Admin)
exports.updateTicket = async (req, res, next) => {
  try {
    const { subject, description, priority, category, assignedTo, tags } = req.body;

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        status: 'error',
        message: 'Ticket not found',
      });
    }

    // Check permissions
    if (
      req.user.role === 'agent' &&
      ticket.assignedTo &&
      ticket.assignedTo.toString() !== req.user.id
    ) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only update tickets assigned to you',
      });
    }

    // Store old values for audit
    const oldValues = {
      subject: ticket.subject,
      description: ticket.description,
      priority: ticket.priority,
      category: ticket.category,
      assignedTo: ticket.assignedTo,
      tags: [...ticket.tags],
    };

    // Update fields
    if (subject) ticket.subject = subject;
    if (description) ticket.description = description;
    if (priority) ticket.priority = priority;
    if (category) ticket.category = category;
    if (tags) ticket.tags = tags;

    // Handle agent assignment
    let assignmentChanged = false;
    if (assignedTo) {
      const agent = await User.findById(assignedTo);
      if (!agent || (agent.role !== 'agent' && agent.role !== 'admin')) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid agent assignment',
        });
      }
      if (ticket.assignedTo?.toString() !== assignedTo) {
        assignmentChanged = true;
      }
      ticket.assignedTo = assignedTo;
      ticket.assignedToName = agent.name;
    }

    ticket.lastUpdatedBy = req.user.id;
    await ticket.save();

    // Log audit trail
    const user = await User.findById(req.user.id);
    const changes = {};
    if (subject && oldValues.subject !== subject) {
      changes.subject = { before: oldValues.subject, after: subject };
    }
    if (priority && oldValues.priority !== priority) {
      changes.priority = { before: oldValues.priority, after: priority };
    }
    if (category && oldValues.category !== category) {
      changes.category = { before: oldValues.category, after: category };
    }

    await AuditLog.logAction({
      action: assignmentChanged ? 'TICKET_ASSIGNED' : 'TICKET_UPDATED',
      entityType: 'TICKET',
      entityId: ticket._id,
      performedBy: req.user.id,
      performedByName: user.name,
      performedByRole: user.role,
      changes: {
        before: oldValues,
        after: {
          subject: ticket.subject,
          priority: ticket.priority,
          category: ticket.category,
          assignedTo: ticket.assignedTo,
        },
      },
      metadata: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        description: assignmentChanged ? `Assigned ticket to ${ticket.assignedToName}` : 'Updated ticket details',
      },
      ticketRef: ticket._id,
      domain: ticket.customerDomain,
    });

    res.status(200).json({
      status: 'success',
      message: 'Ticket updated successfully',
      data: {
        ticket,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add comment to ticket
// @route   POST /api/tickets/:id/comments
// @access  Private
exports.addComment = async (req, res, next) => {
  try {
    const { comment } = req.body;

    if (!comment || comment.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Comment text is required',
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        status: 'error',
        message: 'Ticket not found',
      });
    }

    // Check permissions
    if (
      req.user.role === 'customer' &&
      ticket.customer.toString() !== req.user.id
    ) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only comment on your own tickets',
      });
    }

    // Get user info
    const user = await User.findById(req.user.id);

    // Add comment
    const commentData = {
      text: comment,
      author: req.user.id,
      authorName: user.name,
      authorRole: user.role,
      timestamp: Date.now(),
    };

    ticket.comments.push(commentData);
    ticket.lastUpdatedBy = req.user.id;
    await ticket.save();

    // Log audit trail
    await AuditLog.logAction({
      action: 'COMMENT_ADDED',
      entityType: 'COMMENT',
      entityId: ticket.comments[ticket.comments.length - 1]._id,
      performedBy: req.user.id,
      performedByName: user.name,
      performedByRole: user.role,
      changes: {
        after: { comment: comment },
      },
      metadata: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        description: `Added comment to ticket: ${ticket.subject}`,
      },
      ticketRef: ticket._id,
      domain: ticket.customerDomain,
    });

    res.status(201).json({
      status: 'success',
      message: 'Comment added successfully',
      data: {
        ticket,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete ticket
// @route   DELETE /api/tickets/:id
// @access  Private (Admin or ticket owner)
exports.deleteTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        status: 'error',
        message: 'Ticket not found',
      });
    }

    // Check if user is admin or the ticket creator
    const isAdmin = req.user.role === 'admin';
    const isOwner = ticket.customer && ticket.customer.toString() === req.user.id;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        status: 'error',
        message: 'You are not authorized to delete this ticket',
      });
    }

    // Store ticket details for audit before deletion
    const ticketDetails = {
      subject: ticket.subject,
      status: ticket.status,
      priority: ticket.priority,
    };

    await ticket.deleteOne();

    // Log audit trail
    const user = await User.findById(req.user.id);
    await AuditLog.logAction({
      action: 'TICKET_DELETED',
      entityType: 'TICKET',
      entityId: ticket._id,
      performedBy: req.user.id,
      performedByName: user.name,
      performedByRole: user.role,
      changes: {
        before: ticketDetails,
        after: null,
      },
      metadata: {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        description: `Deleted ticket: ${ticket.subject}`,
      },
      ticketRef: ticket._id,
      domain: ticket.customerDomain,
    });

    res.status(200).json({
      status: 'success',
      message: 'Ticket deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get ticket statistics
// @route   GET /api/tickets/stats/overview
// @access  Private (Agent, Admin)
exports.getTicketStats = async (req, res, next) => {
  try {
    // Get current user's domain
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Build base filter for domain restriction
    const baseFilter = {};
    if (req.user.role === 'agent') {
      // Agents only see stats for their domain
      baseFilter.customerDomain = currentUser.domain;
    }
    // Admins see all stats (no filter)

    const stats = await Ticket.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const priorityStats = await Ticket.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    const categoryStats = await Ticket.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
    ]);

    const totalTickets = await Ticket.countDocuments(baseFilter);
    const openTickets = await Ticket.countDocuments({ ...baseFilter, status: 'OPEN' });
    const resolvedTickets = await Ticket.countDocuments({ ...baseFilter, status: 'RESOLVED' });
    const closedTickets = await Ticket.countDocuments({ ...baseFilter, status: 'CLOSED' });

    res.status(200).json({
      status: 'success',
      data: {
        totalTickets,
        openTickets,
        resolvedTickets,
        closedTickets,
        statusBreakdown: stats,
        priorityBreakdown: priorityStats,
        categoryBreakdown: categoryStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    // Action details
    action: {
      type: String,
      required: true,
      enum: [
        'TICKET_CREATED',
        'TICKET_UPDATED',
        'STATUS_CHANGED',
        'PRIORITY_CHANGED',
        'TICKET_ASSIGNED',
        'TICKET_UNASSIGNED',
        'COMMENT_ADDED',
        'COMMENT_UPDATED',
        'COMMENT_DELETED',
        'TICKET_DELETED',
        'USER_CREATED',
        'USER_UPDATED',
        'USER_DELETED',
        'USER_BLOCKED',
        'USER_UNBLOCKED',
        'LOGIN_SUCCESS',
        'LOGIN_FAILED',
        'LOGOUT',
      ],
    },
    
    // Entity information
    entityType: {
      type: String,
      required: true,
      enum: ['TICKET', 'USER', 'COMMENT', 'AUTH'],
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    
    // User who performed the action
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    performedByName: {
      type: String,
      required: true,
    },
    performedByRole: {
      type: String,
      enum: ['customer', 'agent', 'admin'],
      required: true,
    },
    
    // Changes tracking
    changes: {
      before: {
        type: mongoose.Schema.Types.Mixed,
        default: null,
      },
      after: {
        type: mongoose.Schema.Types.Mixed,
        default: null,
      },
    },
    
    // Additional metadata
    metadata: {
      ipAddress: String,
      userAgent: String,
      description: String,
    },
    
    // Ticket reference for easy querying
    ticketRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ticket',
      default: null,
    },
    
    // Domain for multi-tenancy
    domain: {
      type: String,
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

// Indexes for efficient querying
auditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
auditLogSchema.index({ performedBy: 1, createdAt: -1 });
auditLogSchema.index({ ticketRef: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ domain: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 }); // For time-based queries

// Static method to log action
auditLogSchema.statics.logAction = async function ({
  action,
  entityType,
  entityId,
  performedBy,
  performedByName,
  performedByRole,
  changes = {},
  metadata = {},
  ticketRef = null,
  domain = null,
}) {
  try {
    const log = await this.create({
      action,
      entityType,
      entityId,
      performedBy,
      performedByName,
      performedByRole,
      changes,
      metadata,
      ticketRef,
      domain,
    });
    console.log('📝 Audit Log Created:', {
      action,
      entityType,
      entityId,
      performedBy: performedByName,
    });
    return log;
  } catch (error) {
    console.error('❌ Audit Log Error:', error.message);
    // Don't throw error to prevent audit logging from breaking main operations
    return null;
  }
};

// Static method to get audit trail for an entity
auditLogSchema.statics.getEntityAuditTrail = function (entityId, limit = 50) {
  return this.find({ entityId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('performedBy', 'name email role');
};

// Static method to get ticket audit trail
auditLogSchema.statics.getTicketAuditTrail = function (ticketId, limit = 50) {
  return this.find({ ticketRef: ticketId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('performedBy', 'name email role');
};

// Static method to get user activity
auditLogSchema.statics.getUserActivity = function (userId, limit = 50) {
  return this.find({ performedBy: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('ticketRef', 'subject status');
};

// Virtual for formatted timestamp
auditLogSchema.virtual('formattedTimestamp').get(function () {
  return this.createdAt.toLocaleString();
});

// Virtual for action description
auditLogSchema.virtual('actionDescription').get(function () {
  const descriptions = {
    TICKET_CREATED: 'created ticket',
    TICKET_UPDATED: 'updated ticket',
    STATUS_CHANGED: 'changed status',
    PRIORITY_CHANGED: 'changed priority',
    TICKET_ASSIGNED: 'assigned ticket',
    TICKET_UNASSIGNED: 'unassigned ticket',
    COMMENT_ADDED: 'added comment',
    COMMENT_UPDATED: 'updated comment',
    COMMENT_DELETED: 'deleted comment',
    TICKET_DELETED: 'deleted ticket',
    USER_CREATED: 'created user',
    USER_UPDATED: 'updated user',
    USER_DELETED: 'deleted user',
    LOGIN_SUCCESS: 'logged in',
    LOGIN_FAILED: 'failed login attempt',
    LOGOUT: 'logged out',
  };
  return descriptions[this.action] || this.action;
});

auditLogSchema.set('toJSON', { virtuals: true });
auditLogSchema.set('toObject', { virtuals: true });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;

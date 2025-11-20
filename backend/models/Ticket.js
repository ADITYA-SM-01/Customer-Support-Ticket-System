const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Comment text is required'],
    trim: true,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  authorName: {
    type: String,
    required: true,
  },
  authorRole: {
    type: String,
    enum: ['admin', 'agent', 'customer'],
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const ticketSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: [true, 'Ticket subject is required'],
      trim: true,
      maxlength: [200, 'Subject cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Ticket description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
      default: 'OPEN',
      required: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      default: 'MEDIUM',
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer information is required'],
    },
    customerName: {
      type: String,
      required: true,
    },
    customerEmail: {
      type: String,
      required: true,
    },
    customerDomain: {
      type: String,
      lowercase: true,
      trim: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    assignedToName: {
      type: String,
      default: null,
    },
    comments: [commentSchema],
    category: {
      type: String,
      enum: ['Technical', 'Billing', 'General', 'Feature Request', 'Bug Report', 'Other'],
      default: 'General',
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    attachments: [
      {
        filename: String,
        url: String,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    resolvedAt: {
      type: Date,
      default: null,
    },
    closedAt: {
      type: Date,
      default: null,
    },
    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

// Indexes for performance optimization
ticketSchema.index({ status: 1, createdAt: -1 });
ticketSchema.index({ customer: 1, createdAt: -1 });
ticketSchema.index({ assignedTo: 1, status: 1 });
ticketSchema.index({ priority: 1, status: 1 });
ticketSchema.index({ customerDomain: 1, status: 1 });

// Virtual for ticket age
ticketSchema.virtual('ageInDays').get(function () {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Virtual for resolution time
ticketSchema.virtual('resolutionTimeInHours').get(function () {
  if (this.resolvedAt) {
    return Math.floor((this.resolvedAt - this.createdAt) / (1000 * 60 * 60));
  }
  return null;
});

// Pre-save middleware to update timestamps on status change
// Middleware to set timestamps and extract domain
ticketSchema.pre('save', function (next) {
  // Extract domain from customer email if modified
  if (this.isModified('customerEmail') && this.customerEmail) {
    const emailParts = this.customerEmail.split('@');
    if (emailParts.length === 2) {
      this.customerDomain = emailParts[1].toLowerCase();
      console.log('🎫 Ticket Domain Extracted:', {
        customerEmail: this.customerEmail,
        customerDomain: this.customerDomain
      });
    }
  }

  if (this.isModified('status')) {
    if (this.status === 'RESOLVED' && !this.resolvedAt) {
      this.resolvedAt = Date.now();
    }
    if (this.status === 'CLOSED' && !this.closedAt) {
      this.closedAt = Date.now();
    }
  }
  next();
});

// Instance method to add comment
ticketSchema.methods.addComment = function (commentData) {
  this.comments.push(commentData);
  return this.save();
};

// Static method to get tickets by status
ticketSchema.statics.getByStatus = function (status) {
  return this.find({ status }).sort({ createdAt: -1 });
};

// Static method to get customer tickets
ticketSchema.statics.getCustomerTickets = function (customerId) {
  return this.find({ customer: customerId }).sort({ createdAt: -1 });
};

// Static method to get agent tickets
ticketSchema.statics.getAgentTickets = function (agentId) {
  return this.find({ assignedTo: agentId }).sort({ priority: -1, createdAt: -1 });
};

const Ticket = mongoose.model('Ticket', ticketSchema);

module.exports = Ticket;

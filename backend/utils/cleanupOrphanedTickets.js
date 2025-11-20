const Ticket = require('../models/Ticket');
const User = require('../models/User');

/**
 * Clean up orphaned tickets (tickets whose customer has been deleted)
 * This can be run manually or scheduled as a cron job
 */
const cleanupOrphanedTickets = async () => {
  try {
    console.log('🧹 Starting orphaned tickets cleanup...');

    // Get all tickets
    const allTickets = await Ticket.find({});
    console.log(`📊 Total tickets in database: ${allTickets.length}`);

    let orphanedCount = 0;
    const orphanedIds = [];

    // Check each ticket's customer
    for (const ticket of allTickets) {
      const customer = await User.findById(ticket.customer);
      if (!customer) {
        orphanedIds.push(ticket._id);
        orphanedCount++;
      }
    }

    if (orphanedCount > 0) {
      console.log(`🗑️ Found ${orphanedCount} orphaned tickets`);
      
      // Delete orphaned tickets
      const result = await Ticket.deleteMany({ _id: { $in: orphanedIds } });
      console.log(`✅ Deleted ${result.deletedCount} orphaned tickets`);
      
      return {
        success: true,
        orphanedFound: orphanedCount,
        deleted: result.deletedCount,
      };
    } else {
      console.log('✅ No orphaned tickets found');
      return {
        success: true,
        orphanedFound: 0,
        deleted: 0,
      };
    }
  } catch (error) {
    console.error('❌ Error cleaning up orphaned tickets:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

module.exports = cleanupOrphanedTickets;

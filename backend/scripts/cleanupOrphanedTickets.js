/**
 * Standalone script to cleanup orphaned tickets
 * Run with: node scripts/cleanupOrphanedTickets.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const User = require('../models/User');

const cleanupOrphanedTickets = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    console.log('🧹 Starting orphaned tickets cleanup...');

    // Get all tickets
    const allTickets = await Ticket.find({});
    console.log(`📊 Total tickets in database: ${allTickets.length}`);

    let orphanedCount = 0;
    const orphanedIds = [];
    const orphanedDetails = [];

    // Check each ticket's customer
    for (const ticket of allTickets) {
      const customer = await User.findById(ticket.customer);
      if (!customer) {
        orphanedIds.push(ticket._id);
        orphanedDetails.push({
          id: ticket._id,
          subject: ticket.subject,
          customerEmail: ticket.customerEmail,
          createdAt: ticket.createdAt
        });
        orphanedCount++;
      }
    }

    if (orphanedCount > 0) {
      console.log(`\n🗑️ Found ${orphanedCount} orphaned tickets:`);
      orphanedDetails.forEach((ticket, index) => {
        console.log(`  ${index + 1}. ${ticket.subject} (${ticket.customerEmail}) - Created: ${ticket.createdAt}`);
      });
      
      console.log('\n⏳ Deleting orphaned tickets...');
      
      // Delete orphaned tickets
      const result = await Ticket.deleteMany({ _id: { $in: orphanedIds } });
      console.log(`✅ Successfully deleted ${result.deletedCount} orphaned tickets`);
      
      console.log('\n📊 Final count:');
      const remainingTickets = await Ticket.countDocuments();
      console.log(`  Remaining tickets: ${remainingTickets}`);
    } else {
      console.log('✅ No orphaned tickets found. Database is clean!');
    }

    console.log('\n🎉 Cleanup completed successfully!');
    
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 MongoDB connection closed');
    process.exit(0);
  }
};

// Run the cleanup
cleanupOrphanedTickets();

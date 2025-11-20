const express = require('express');
const router = express.Router();
const {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicketStatus,
  updateTicket,
  addComment,
  deleteTicket,
  getTicketStats,
} = require('../controllers/ticketController');
const { protect, restrictTo } = require('../middleware/auth');
const { validateTicketCreation, validateComment } = require('../middleware/validators');
const cleanupOrphanedTickets = require('../utils/cleanupOrphanedTickets');

// Protect all routes
router.use(protect);

// Statistics route (must be before /:id route)
router.get('/stats/overview', restrictTo('agent', 'admin'), getTicketStats);

// Cleanup orphaned tickets route (admin only)
router.post('/cleanup/orphaned', restrictTo('admin'), async (req, res, next) => {
  try {
    const result = await cleanupOrphanedTickets();
    res.status(200).json({
      status: 'success',
      message: `Cleanup completed. Found ${result.orphanedFound} orphaned tickets, deleted ${result.deleted}.`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

// Main ticket routes
router
  .route('/')
  .get(getAllTickets)
  .post(validateTicketCreation, createTicket);

router
  .route('/:id')
  .get(getTicketById)
  .put(restrictTo('agent', 'admin'), updateTicket)
  .delete(restrictTo('admin'), deleteTicket);

// Status update route
router.put('/:id/status', restrictTo('agent', 'admin'), updateTicketStatus);

// Comments route
router.post('/:id/comments', validateComment, addComment);

module.exports = router;

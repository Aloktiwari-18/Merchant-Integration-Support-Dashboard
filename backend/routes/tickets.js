import express from 'express';
import { auth } from '../middleware/auth.js';
import { createTicket, getTickets, getTicket, updateTicket, assignTicket, addComment, getStats } from '../controllers/ticketController.js';

const router = express.Router();
router.use(auth);
router.get('/stats', getStats);
router.post('/', createTicket);
router.get('/', getTickets);
router.get('/:id', getTicket);
router.put('/:id', updateTicket);
router.post('/:id/assign', assignTicket);
router.post('/:id/comments', addComment);

export default router;

import Ticket from '../models/Ticket.js';
import { io } from '../server.js';

export const createTicket = async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;
    if (!title || !description || !category) return res.status(400).json({ error: 'Missing required fields' });

    const ticket = new Ticket({ title, description, category, priority: priority || 'Medium', merchant: req.user.id, merchantName: req.user.name });
    await ticket.save();
    io.emit('ticket-created', ticket);
    res.status(201).json({ message: 'Ticket created successfully', ticket });
  } catch (error) { next(error); }
};

export const getTickets = async (req, res, next) => {
  try {
    const { status, priority, category, search } = req.query;
    let query = req.user.role === 'merchant' ? { merchant: req.user.id } : {};
    
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;
    if (search) query.$or = [{ title: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }];

    const tickets = await Ticket.find(query).populate('merchant', 'name email company').populate('assignedAgent', 'name email').sort({ createdAt: -1 });
    res.json(tickets);
  } catch (error) { next(error); }
};

export const getTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id).populate('merchant', 'name email company').populate('assignedAgent', 'name email').populate('comments.author', 'name email role');
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    res.json(ticket);
  } catch (error) { next(error); }
};

export const updateTicket = async (req, res, next) => {
  try {
    const { title, description, priority, status } = req.body;
    let ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    if (title) ticket.title = title;
    if (description) ticket.description = description;
    if (priority) ticket.priority = priority;
    if (status) { ticket.status = status; if (status === 'Resolved') ticket.resolvedAt = new Date(); }
    ticket.updatedAt = new Date();
    await ticket.save();

    ticket = await ticket.populate([{ path: 'merchant', select: 'name email' }, { path: 'assignedAgent', select: 'name email' }]);
    io.to(`ticket-${ticket._id}`).emit('ticket-updated', ticket);

    res.json({ message: 'Ticket updated successfully', ticket });
  } catch (error) { next(error); }
};

export const assignTicket = async (req, res, next) => {
  try {
    if (req.user.role !== 'agent') return res.status(403).json({ error: 'Only agents can assign tickets' });

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    ticket.assignedAgent = req.user.id;
    ticket.assignedAgentName = req.user.name;
    ticket.status = 'In Progress';
    await ticket.save();

    io.to(`ticket-${ticket._id}`).emit('ticket-assigned', { ticketId: ticket._id, agent: { id: req.user.id, name: req.user.name } });
    res.json({ message: 'Ticket assigned successfully', ticket });
  } catch (error) { next(error); }
};

export const addComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'Comment content required' });

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    ticket.comments.push({ author: req.user.id, authorName: req.user.name, authorRole: req.user.role, content });
    await ticket.save();

    io.to(`ticket-${ticket._id}`).emit('comment-added', { ticketId: ticket._id, comment: ticket.comments[ticket.comments.length - 1] });
    res.status(201).json({ message: 'Comment added successfully', comment: ticket.comments[ticket.comments.length - 1] });
  } catch (error) { next(error); }
};

export const getStats = async (req, res, next) => {
  try {
    let query = req.user.role === 'merchant' ? { merchant: req.user.id } : req.user.role === 'agent' ? { assignedAgent: req.user.id } : {};

    const total = await Ticket.countDocuments(query);
    const open = await Ticket.countDocuments({ ...query, status: 'Open' });
    const resolved = await Ticket.countDocuments({ ...query, status: 'Resolved' });
    const breaching = await Ticket.countDocuments({ ...query, slaBreached: true });

    const resolvedTickets = await Ticket.find({ ...query, status: 'Resolved', resolvedAt: { $exists: true } });
    let avgResolutionTime = 0;
    if (resolvedTickets.length > 0) {
      const totalTime = resolvedTickets.reduce((sum, t) => sum + (t.resolvedAt.getTime() - t.createdAt.getTime()), 0);
      avgResolutionTime = Math.round(totalTime / resolvedTickets.length / (1000 * 60 * 60));
    }

    const stats = { total, open, resolved, breaching, avgResolutionTime };
    if (req.user.role === 'agent') {
      const resolvedToday = await Ticket.countDocuments({ ...query, status: 'Resolved', resolvedAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } });
      stats.resolvedToday = resolvedToday;
    }

    res.json(stats);
  } catch (error) { next(error); }
};

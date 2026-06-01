import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  authorName: String,
  authorRole: String,
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const ticketSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  merchant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  merchantName: String,
  category: { type: String, enum: ['API Integration', 'Payment Failure', 'Webhook Not Received', 'Onboarding', 'Other'], required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  status: { type: String, enum: ['Open', 'In Progress', 'Awaiting Merchant Reply', 'Resolved', 'Closed'], default: 'Open' },
  assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedAgentName: String,
  comments: [commentSchema],
  slaBreached: { type: Boolean, default: false },
  resolvedAt: Date,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

ticketSchema.methods.getSLADeadline = function() {
  const slaHours = { 'Critical': 2, 'High': 4, 'Medium': 8, 'Low': 24 };
  return new Date(this.createdAt.getTime() + slaHours[this.priority] * 60 * 60 * 1000);
};

export default mongoose.model('Ticket', ticketSchema);

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Ticket from './models/Ticket.js';
import KnowledgeBase from './models/KnowledgeBase.js';
import WebhookLog from './models/WebhookLog.js';
import connectDB from './config/db.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();
    
    await User.deleteMany({});
    await Ticket.deleteMany({});
    await KnowledgeBase.deleteMany({});
    await WebhookLog.deleteMany({});

    const merchant1 = await User.create({
      name: 'Merchant One', email: 'merchant1@demo.com', password: 'password123',
      role: 'merchant', company: 'Acme Corp', webhookUrl: 'https://webhook.site/unique-id-1'
    });

    const merchant2 = await User.create({
      name: 'Merchant Two', email: 'merchant2@demo.com', password: 'password123',
      role: 'merchant', company: 'TechStart Inc', webhookUrl: 'https://webhook.site/unique-id-2'
    });

    const agent = await User.create({
      name: 'Support Agent', email: 'agent@demo.com', password: 'password123', role: 'agent'
    });

    const ticketData = [
      { title: 'Cannot integrate payment API', description: 'Getting 401 error', category: 'API Integration', priority: 'Critical', merchant: merchant1, status: 'Open' },
      { title: 'Webhook not being received', description: 'No logs yesterday', category: 'Webhook Not Received', priority: 'High', merchant: merchant1, status: 'In Progress', agent: agent },
      { title: 'Payment processing failed', description: 'Customer payment failed', category: 'Payment Failure', priority: 'Critical', merchant: merchant1, status: 'Resolved' },
      { title: 'Onboarding questions', description: 'Need help with setup', category: 'Onboarding', priority: 'Medium', merchant: merchant1, status: 'Awaiting Merchant Reply', agent: agent },
      { title: 'API rate limiting issues', description: 'Hitting limits too fast', category: 'API Integration', priority: 'High', merchant: merchant2, status: 'Open' },
      { title: 'Webhook retry mechanism', description: 'How do retries work?', category: 'Webhook Not Received', priority: 'Medium', merchant: merchant2, status: 'In Progress', agent: agent },
      { title: 'Documentation request', description: 'Need more docs', category: 'Other', priority: 'Low', merchant: merchant2, status: 'Closed' },
      { title: 'Integration test environment', description: 'Need sandbox', category: 'Onboarding', priority: 'Medium', merchant: merchant1, status: 'In Progress', agent: agent },
      { title: 'Currency conversion error', description: 'Wrong amounts shown', category: 'Payment Failure', priority: 'High', merchant: merchant2, status: 'Open' },
      { title: 'Custom webhook headers', description: 'Need auth headers', category: 'Webhook Not Received', priority: 'Medium', merchant: merchant1, status: 'Resolved' },
      { title: 'Account verification delay', description: '3 days stuck', category: 'Onboarding', priority: 'Critical', merchant: merchant2, status: 'In Progress', agent: agent },
      { title: 'Batch payment processing', description: 'Looking for bulk API', category: 'API Integration', priority: 'Medium', merchant: merchant2, status: 'Awaiting Merchant Reply', agent: agent },
      { title: 'Refund processing time', description: 'Refunds slow', category: 'Payment Failure', priority: 'Medium', merchant: merchant1, status: 'Open' },
      { title: 'Two-factor authentication setup', description: 'Trouble with 2FA', category: 'Onboarding', priority: 'Low', merchant: merchant1, status: 'Closed' },
      { title: 'Transaction reconciliation', description: 'Numbers not matching', category: 'Other', priority: 'High', merchant: merchant2, status: 'In Progress', agent: agent }
    ];

    for (const data of ticketData) {
      await Ticket.create({
        title: data.title, description: data.description, category: data.category,
        priority: data.priority, merchant: data.merchant, merchantName: data.merchant.name,
        assignedAgent: data.agent, assignedAgentName: data.agent?.name, status: data.status,
        comments: data.priority === 'High' || data.priority === 'Critical' ? [
          { author: data.agent, authorName: data.agent?.name, authorRole: 'agent', content: 'I will investigate this within 2 hours.' }
        ] : [], resolvedAt: data.status === 'Resolved' ? new Date() : null
      });
    }

    const articles = [
      { title: 'Getting Started with API', content: 'Begin by creating an API key in your dashboard...', category: 'API', tags: ['api', 'setup'] },
      { title: 'Webhook Setup Guide', content: 'Webhooks allow real-time notifications...', category: 'Webhooks', tags: ['webhooks', 'realtime'] },
      { title: 'Authentication Best Practices', content: 'Always use HTTPS. Never expose secrets...', category: 'Security', tags: ['security', 'auth'] },
      { title: 'Payment Integration Steps', content: 'Step 1: Create account. Step 2: Setup merchant profile...', category: 'Payments', tags: ['payments', 'integration'] },
      { title: 'Error Codes Reference', content: '400 Bad Request, 401 Unauthorized, 429 Rate Limited...', category: 'API', tags: ['errors', 'reference'] },
      { title: 'Webhook Retry Policy', content: 'Failed webhooks are retried exponentially...', category: 'Webhooks', tags: ['webhooks', 'retry'] }
    ];

    for (const article of articles) {
      await KnowledgeBase.create({
        title: article.title, content: article.content, category: article.category,
        tags: article.tags, author: agent, authorName: agent.name
      });
    }

    const webhookLogs = [
      { merchant: merchant1, url: 'https://webhook.site/unique-id-1', status: 'success', statusCode: 200, payload: { event: 'payment.success' }, response: { received: true } },
      { merchant: merchant1, url: 'https://webhook.site/unique-id-1', status: 'success', statusCode: 200, payload: { event: 'payment.completed' }, response: { received: true } },
      { merchant: merchant1, url: 'https://webhook.site/unique-id-1', status: 'failed', statusCode: 0, payload: { event: 'payment.failed' }, error: 'Timeout', retryCount: 1 },
      { merchant: merchant2, url: 'https://webhook.site/unique-id-2', status: 'success', statusCode: 200, payload: { event: 'refund.initiated' }, response: { received: true } },
      { merchant: merchant2, url: 'https://webhook.site/unique-id-2', status: 'failed', statusCode: 404, payload: { event: 'test' }, error: 'Not found', retryCount: 0 },
      { merchant: merchant1, url: 'https://webhook.site/unique-id-1', status: 'success', statusCode: 200, payload: { event: 'invoice.created' }, response: { received: true } },
      { merchant: merchant2, url: 'https://webhook.site/unique-id-2', status: 'success', statusCode: 200, payload: { event: 'payment.success' }, response: { received: true } },
      { merchant: merchant1, url: 'https://webhook.site/unique-id-1', status: 'failed', statusCode: 500, payload: { event: 'payment.refunded' }, error: 'Server error', retryCount: 2 },
      { merchant: merchant2, url: 'https://webhook.site/unique-id-2', status: 'success', statusCode: 200, payload: { event: 'account.verified' }, response: { received: true } },
      { merchant: merchant1, url: 'https://webhook.site/unique-id-1', status: 'success', statusCode: 200, payload: { event: 'settlement.completed' }, response: { received: true } }
    ];

    for (const log of webhookLogs) {
      await WebhookLog.create(log);
    }

    console.log('✅ Seed data created successfully!');
    console.log('Demo Credentials:');
    console.log('- merchant1@demo.com / password123');
    console.log('- merchant2@demo.com / password123');
    console.log('- agent@demo.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();

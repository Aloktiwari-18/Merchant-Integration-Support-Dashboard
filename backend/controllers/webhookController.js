import WebhookLog from '../models/WebhookLog.js';
import User from '../models/User.js';
import axios from 'axios';

export const registerWebhook = async (req, res, next) => {
  try {
    if (req.user.role !== 'merchant') return res.status(403).json({ error: 'Only merchants can register webhooks' });

    const { webhookUrl } = req.body;
    if (!webhookUrl) return res.status(400).json({ error: 'Webhook URL required' });

    const user = await User.findByIdAndUpdate(req.user.id, { webhookUrl }, { new: true });
    res.json({ message: 'Webhook registered successfully', webhookUrl: user.webhookUrl });
  } catch (error) { next(error); }
};

export const getLogs = async (req, res, next) => {
  try {
    let query = req.user.role === 'merchant' ? { merchant: req.user.id } : {};
    const logs = await WebhookLog.find(query).sort({ createdAt: -1 }).limit(100);
    res.json(logs);
  } catch (error) { next(error); }
};

export const sendTestWebhook = async (req, res, next) => {
  try {
    if (req.user.role !== 'merchant') return res.status(403).json({ error: 'Only merchants can test webhooks' });

    const user = await User.findById(req.user.id);
    if (!user.webhookUrl) return res.status(400).json({ error: 'Webhook URL not configured' });

    const payload = { event: 'test', timestamp: new Date().toISOString(), data: { message: 'This is a test webhook', merchantId: user._id, merchantName: user.name } };

    let log = new WebhookLog({ merchant: req.user.id, url: user.webhookUrl, payload, status: 'pending' });
    await log.save();

    try {
      const response = await axios.post(user.webhookUrl, payload, { timeout: 10000, headers: { 'Content-Type': 'application/json' } });
      log.status = 'success';
      log.statusCode = response.status;
      log.response = response.data;
    } catch (error) {
      log.status = 'failed';
      log.statusCode = error.response?.status || 0;
      log.error = error.message;
    }

    await log.save();
    res.json({ message: 'Test webhook sent', log });
  } catch (error) { next(error); }
};

export const retryWebhook = async (req, res, next) => {
  try {
    const log = await WebhookLog.findById(req.params.id);
    if (!log) return res.status(404).json({ error: 'Webhook log not found' });

    if (req.user.role === 'merchant' && log.merchant.toString() !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

    log.retryCount += 1;

    try {
      const response = await axios.post(log.url, log.payload, { timeout: 10000, headers: { 'Content-Type': 'application/json' } });
      log.status = 'success';
      log.statusCode = response.status;
      log.response = response.data;
    } catch (error) {
      log.status = 'failed';
      log.statusCode = error.response?.status || 0;
      log.error = error.message;
    }

    await log.save();
    res.json({ message: 'Webhook retry completed', log });
  } catch (error) { next(error); }
};

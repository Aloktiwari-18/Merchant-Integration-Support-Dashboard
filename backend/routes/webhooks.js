import express from 'express';
import { auth } from '../middleware/auth.js';
import { registerWebhook, getLogs, sendTestWebhook, retryWebhook } from '../controllers/webhookController.js';

const router = express.Router();
router.use(auth);
router.post('/register', registerWebhook);
router.get('/logs', getLogs);
router.post('/test', sendTestWebhook);
router.post('/:id/retry', retryWebhook);

export default router;

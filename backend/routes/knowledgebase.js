import express from 'express';
import { auth } from '../middleware/auth.js';
import { createArticle, getArticles, getArticle, addFeedback } from '../controllers/kbController.js';

const router = express.Router();
router.get('/', getArticles);
router.get('/:id', getArticle);
router.use(auth);
router.post('/', createArticle);
router.post('/:id/feedback', addFeedback);

export default router;

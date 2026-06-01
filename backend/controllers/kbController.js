import KnowledgeBase from '../models/KnowledgeBase.js';

export const createArticle = async (req, res, next) => {
  try {
    if (req.user.role !== 'agent') return res.status(403).json({ error: 'Only agents can create articles' });

    const { title, content, category, tags } = req.body;
    if (!title || !content || !category) return res.status(400).json({ error: 'Missing required fields' });

    const article = new KnowledgeBase({ title, content, category, tags: tags || [], author: req.user.id, authorName: req.user.name });
    await article.save();

    res.status(201).json({ message: 'Article created successfully', article });
  } catch (error) { next(error); }
};

export const getArticles = async (req, res, next) => {
  try {
    const { search, category, tags } = req.query;
    let query = {};

    if (search) query.$or = [{ title: { $regex: search, $options: 'i' } }, { content: { $regex: search, $options: 'i' } }, { tags: { $regex: search, $options: 'i' } }];
    if (category) query.category = category;
    if (tags) query.tags = { $in: tags.split(',') };

    const articles = await KnowledgeBase.find(query).populate('author', 'name').sort({ createdAt: -1 });
    res.json(articles);
  } catch (error) { next(error); }
};

export const getArticle = async (req, res, next) => {
  try {
    const article = await KnowledgeBase.findById(req.params.id).populate('author', 'name email');
    if (!article) return res.status(404).json({ error: 'Article not found' });
    res.json(article);
  } catch (error) { next(error); }
};

export const addFeedback = async (req, res, next) => {
  try {
    const { helpful } = req.body;
    const article = await KnowledgeBase.findById(req.params.id);
    if (!article) return res.status(404).json({ error: 'Article not found' });

    if (helpful) article.helpful += 1;
    else article.notHelpful += 1;
    
    await article.save();
    res.json({ message: 'Feedback recorded', helpful: article.helpful, notHelpful: article.notHelpful });
  } catch (error) { next(error); }
};

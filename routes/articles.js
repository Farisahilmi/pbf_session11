const express = require('express');
const { articles } = require('../models/db');
const { authenticateToken, authorizeAdmin, authorizeOwnerOrAdmin, validateArticleInput } = require('../middleware/auth');

const router = express.Router();

// GET /articles - Public access (Read-only)
router.get('/', (req, res) => {
    try {
        const articlesWithAuthor = articles.map(article => ({
            ...article,
            author: require('../models/db').users.find(u => u.id === article.authorId)?.username || 'Unknown'
        }));
        res.json(articlesWithAuthor);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching articles' });
    }
});

// POST /articles - Protected (Authenticated users only)
// Any authenticated user (admin or member) can create an article
router.post('/', authenticateToken, validateArticleInput, (req, res) => {
    const { title, content } = req.body;

    const newArticle = {
        id: articles.length + 1,
        title: title.trim(),
        content: content.trim(),
        authorId: req.user.id,
        createdAt: new Date().toISOString()
    };

    articles.push(newArticle);
    res.status(201).json({ message: 'Article created', article: newArticle });
});

// PUT /articles/:id - Protected (Owner or Admin)
router.put('/:id', authenticateToken, authorizeOwnerOrAdmin, validateArticleInput, (req, res) => {
    const articleId = parseInt(req.params.id);
    const { title, content } = req.body;
    const article = articles.find(a => a.id === articleId);

    if (!article) {
        return res.status(404).json({ message: 'Article not found' });
    }

    if (title) article.title = title.trim();
    if (content) article.content = content.trim();
    article.updatedAt = new Date().toISOString();

    res.json({ message: 'Article updated', article });
});

// DELETE /articles/:id - Protected (Owner or Admin)
router.delete('/:id', authenticateToken, authorizeOwnerOrAdmin, (req, res) => {
    const articleId = parseInt(req.params.id);
    const index = articles.findIndex(a => a.id === articleId);

    if (index === -1) {
        return res.status(404).json({ message: 'Article not found' });
    }

    articles.splice(index, 1);
    res.json({ message: 'Article deleted successfully' });
});

module.exports = router;

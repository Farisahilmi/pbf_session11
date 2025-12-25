const jwt = require('jsonwebtoken');
const { articles } = require('../models/db');

const SECRET_KEY = 'supersecretkey'; // In production, use environment variables

// Middleware to authenticate token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid or expired token' });
        }
        req.user = user; // Attach user payload to request
        next();
    });
};

// Middleware to authorize Admin only
const authorizeAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied: Admins only' });
    }
    next();
};

// Middleware to authorize Owner or Admin
const authorizeOwnerOrAdmin = (req, res, next) => {
    const articleId = parseInt(req.params.id);
    const article = articles.find(a => a.id === articleId);

    if (!article) {
        return res.status(404).json({ message: 'Article not found' });
    }

    // Check if user is admin OR if user is the author
    if (req.user.role === 'admin' || article.authorId === req.user.id) {
        next();
    } else {
        return res.status(403).json({ message: 'Access denied: You can only manage your own articles' });
    }
};

// Middleware untuk logging request
const requestLogger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
};

// Middleware untuk validasi input artikel
const validateArticleInput = (req, res, next) => {
    const { title, content } = req.body;

    if (!title || !content) {
        return res.status(400).json({ 
            message: 'Validation error',
            errors: {
                title: !title ? 'Title is required' : null,
                content: !content ? 'Content is required' : null
            }
        });
    }

    if (typeof title !== 'string' || title.trim().length === 0) {
        return res.status(400).json({ message: 'Title must be a non-empty string' });
    }

    if (typeof content !== 'string' || content.trim().length === 0) {
        return res.status(400).json({ message: 'Content must be a non-empty string' });
    }

    next();
};

// Middleware untuk error handling global
const errorHandler = (err, req, res, next) => {
    console.error('Error:', err.message);
    
    res.status(err.status || 500).json({
        message: err.message || 'Internal Server Error',
        error: process.env.NODE_ENV === 'production' ? {} : err
    });
};

module.exports = {
    authenticateToken,
    authorizeAdmin,
    authorizeOwnerOrAdmin,
    requestLogger,
    validateArticleInput,
    errorHandler,
    SECRET_KEY
};

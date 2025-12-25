const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const articleRoutes = require('./routes/articles');
const { requestLogger, errorHandler } = require('./middleware/auth');

const app = express();
const PORT = 3000;

// Middleware global
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors()); // Enable CORS
app.use(requestLogger); // Log setiap request

// Routes API (sebelum static files)
app.use('/auth', authRoutes);
app.use('/articles', articleRoutes);

// Serve static files (HTML, CSS, JS)
app.use(express.static('public'));

// 404 Handler untuk API routes
app.use('/auth', (req, res) => {
    res.status(404).json({ message: 'Auth endpoint not found' });
});

app.use('/articles', (req, res) => {
    res.status(404).json({ message: 'Articles endpoint not found' });
});

// Fallback untuk SPA: serve index.html untuk semua path lainnya
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware (harus paling akhir)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Server running at http://localhost:${PORT}`);
    console.log(`📱 Open browser: http://localhost:${PORT}`);
    console.log(`📚 API docs available at the root URL\n`);
});

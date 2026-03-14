/**
 * Wealth Calculator — Node.js Express API Server
 * 
 * Tech Stack: Node.js 22, Express, MySQL
 * Port: 4000 (configurable via PORT env variable)
 * 
 * Endpoints:
 *   POST /api/calculate/sip    — SIP calculation
 *   POST /api/calculate/topup  — Step-Up SIP calculation
 *   POST /api/ai/insight       — AI-powered insight (Claude API proxy)
 *   GET  /api/history          — Fetch calculation history
 *   POST /api/history          — Save calculation to history
 *   GET  /api/health           — Health check
 */
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { initDatabase } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
}));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
    next();
});

// Routes
app.use('/api/calculate', require('./routes/calculator'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/history', require('./routes/history'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'Wealth Calculator API',
        version: '1.0.0',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        environment: {
            node: process.version,
            platform: process.platform,
        },
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
async function start() {
    // Try to initialize database (non-blocking — server starts even without MySQL)
    const dbReady = await initDatabase();

    app.listen(PORT, () => {
        console.log(`\n🚀 Wealth Calculator API Server`);
        console.log(`   ├── URL:      http://localhost:${PORT}`);
        console.log(`   ├── Health:   http://localhost:${PORT}/api/health`);
        console.log(`   ├── Node.js:  ${process.version}`);
        console.log(`   ├── MySQL:    ${dbReady ? '✅ Connected' : '⚠️  Not available (running without DB)'}`);
        console.log(`   └── CORS:     ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
        console.log('');
    });
}

start();

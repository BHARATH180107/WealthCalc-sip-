/**
 * Calculation History Routes
 * GET  /api/history — Retrieve calculation history
 * POST /api/history — Save a new calculation
 */
const express = require('express');
const router = express.Router();
const { getPool } = require('../config/db');

/**
 * POST /api/history
 * Save a calculation to the database
 */
router.post('/', async (req, res) => {
    try {
        const pool = getPool();
        if (!pool) {
            return res.status(503).json({ error: 'Database not available', saved: false });
        }

        const {
            sessionId,
            calcType,
            monthlySip,
            annualRate,
            years,
            topupRate,
            corpus,
            invested,
            returnsAmount,
        } = req.body;

        // Validation
        if (!calcType || !monthlySip || !annualRate || !years) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const [result] = await pool.query(
            `INSERT INTO calculation_history 
       (session_id, calc_type, monthly_sip, annual_rate, years, topup_rate, corpus, invested, returns_amount) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                sessionId || null,
                calcType,
                monthlySip,
                annualRate,
                years,
                topupRate || null,
                corpus || 0,
                invested || 0,
                returnsAmount || 0,
            ]
        );

        res.json({ saved: true, id: result.insertId });
    } catch (err) {
        console.error('Save history error:', err.message);
        res.status(500).json({ error: 'Failed to save calculation', saved: false });
    }
});

/**
 * GET /api/history
 * Retrieve recent calculation history (optionally filtered by session)
 */
router.get('/', async (req, res) => {
    try {
        const pool = getPool();
        if (!pool) {
            return res.status(503).json({ error: 'Database not available', history: [] });
        }

        const { sessionId, limit = 20 } = req.query;

        let query = 'SELECT * FROM calculation_history';
        const params = [];

        if (sessionId) {
            query += ' WHERE session_id = ?';
            params.push(sessionId);
        }

        query += ' ORDER BY created_at DESC LIMIT ?';
        params.push(parseInt(limit));

        const [rows] = await pool.query(query, params);
        res.json({ history: rows });
    } catch (err) {
        console.error('Fetch history error:', err.message);
        res.status(500).json({ error: 'Failed to fetch history', history: [] });
    }
});

module.exports = router;

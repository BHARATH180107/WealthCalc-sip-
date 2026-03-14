/**
 * Calculator API Routes
 * POST /api/calculate/sip — Standard SIP calculation
 * POST /api/calculate/topup — Step-Up SIP calculation
 */
const express = require('express');
const router = express.Router();

/**
 * Core SIP Formula — AMFI Industry Standard
 * FV = P × [((1 + r)^n − 1) ÷ r] × (1 + r)
 */
function calcSIP(P, annualRate, years) {
    const r = annualRate / 100 / 12;
    const n = years * 12;
    if (r === 0) return P * n;
    return P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

/**
 * Step-Up SIP calculation
 */
function calcTopUpSIP(initSIP, annualTopupRate, annualReturn, years) {
    const monthlyRate = annualReturn / 100 / 12;
    let totalFV = 0;
    let totalInvested = 0;
    let currentSIP = initSIP;

    for (let yr = 1; yr <= years; yr++) {
        const monthsRemaining = (years - yr + 1) * 12;
        const sipInThisYear = currentSIP;
        const monthsFV = monthlyRate === 0
            ? sipInThisYear * 12 * monthsRemaining
            : sipInThisYear * ((Math.pow(1 + monthlyRate, 12) - 1) / monthlyRate) * (1 + monthlyRate);
        const fvOfThisYear = monthsFV * Math.pow(1 + monthlyRate, monthsRemaining - 12);
        totalFV += fvOfThisYear;
        totalInvested += sipInThisYear * 12;
        currentSIP *= (1 + annualTopupRate / 100);
    }
    return {
        fv: totalFV,
        invested: totalInvested,
        finalSIP: currentSIP / (1 + annualTopupRate / 100),
    };
}

/**
 * POST /api/calculate/sip
 * Body: { sip: number, rate: number, years: number }
 */
router.post('/sip', (req, res) => {
    try {
        const { sip, rate, years } = req.body;

        // Validation
        if (!sip || !rate || !years) {
            return res.status(400).json({ error: 'Missing required fields: sip, rate, years' });
        }
        if (sip < 500 || sip > 500000) {
            return res.status(400).json({ error: 'SIP must be between ₹500 and ₹5,00,000' });
        }
        if (rate < 1 || rate > 30) {
            return res.status(400).json({ error: 'Rate must be between 1% and 30%' });
        }
        if (years < 1 || years > 50) {
            return res.status(400).json({ error: 'Years must be between 1 and 50' });
        }

        const corpus = calcSIP(sip, rate, years);
        const invested = sip * 12 * years;
        const returns = corpus - invested;
        const multiplier = invested > 0 ? (corpus / invested).toFixed(2) : '0';

        // Year-by-year data
        const yearlyData = [];
        for (let yr = 1; yr <= years; yr++) {
            const c = calcSIP(sip, rate, yr);
            const inv = sip * 12 * yr;
            yearlyData.push({
                year: yr,
                corpus: Math.round(c),
                invested: Math.round(inv),
                gains: Math.round(c - inv),
            });
        }

        res.json({
            corpus: Math.round(corpus),
            invested: Math.round(invested),
            returns: Math.round(returns),
            multiplier: parseFloat(multiplier),
            yearlyData,
            calculatedAt: new Date().toISOString(),
        });
    } catch (err) {
        console.error('SIP calculation error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * POST /api/calculate/topup
 * Body: { sip: number, topupRate: number, rate: number, years: number }
 */
router.post('/topup', (req, res) => {
    try {
        const { sip, topupRate, rate, years } = req.body;

        // Validation
        if (!sip || topupRate === undefined || !rate || !years) {
            return res.status(400).json({ error: 'Missing required fields: sip, topupRate, rate, years' });
        }
        if (sip < 500 || sip > 500000) {
            return res.status(400).json({ error: 'SIP must be between ₹500 and ₹5,00,000' });
        }
        if (topupRate < 1 || topupRate > 50) {
            return res.status(400).json({ error: 'Top-up rate must be between 1% and 50%' });
        }
        if (rate < 1 || rate > 30) {
            return res.status(400).json({ error: 'Rate must be between 1% and 30%' });
        }
        if (years < 1 || years > 50) {
            return res.status(400).json({ error: 'Years must be between 1 and 50' });
        }

        const result = calcTopUpSIP(sip, topupRate, rate, years);
        const flatFV = calcSIP(sip, rate, years);
        const advantage = result.fv - flatFV;
        const invested = result.invested;
        const returns = result.fv - invested;

        res.json({
            corpus: Math.round(result.fv),
            invested: Math.round(invested),
            returns: Math.round(returns),
            finalSIP: Math.round(result.finalSIP),
            flatCorpus: Math.round(flatFV),
            advantage: Math.round(advantage),
            rule72: rate > 0 ? parseFloat((72 / rate).toFixed(1)) : null,
            calculatedAt: new Date().toISOString(),
        });
    } catch (err) {
        console.error('Top-up calculation error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;

/**
 * AI Insight Proxy Route
 * POST /api/ai/insight — Proxies requests to Claude API
 * Keeps API keys server-side for security
 */
const express = require('express');
const router = express.Router();

/**
 * INR formatting utilities
 */
function fmt(n) {
    n = Math.round(n);
    if (n >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr';
    if (n >= 1e5) return '₹' + (n / 1e5).toFixed(2) + ' L';
    if (n >= 1e3) return '₹' + (n / 1e3).toFixed(1) + 'K';
    return '₹' + n.toLocaleString('en-IN');
}

/**
 * POST /api/ai/insight
 * Body: { sip, rate, years, corpus, invested, returns, multiplier }
 */
router.post('/insight', async (req, res) => {
    try {
        const { sip, rate, years, corpus, invested, returns, multiplier } = req.body;

        if (!sip || !rate || !years) {
            return res.status(400).json({ error: 'Missing required parameters' });
        }

        const apiKey = process.env.ANTHROPIC_API_KEY;
        if (!apiKey) {
            console.warn('⚠️  ANTHROPIC_API_KEY not set — returning fallback insight');
            return res.json({
                insight: generateFallback(sip, rate, years, corpus, invested, returns, multiplier),
                source: 'fallback',
            });
        }

        const prompt = `You are an educational financial content writer for HDFC Mutual Fund's investor awareness programme. Write a SHORT (3-4 sentences max) educational insight for an Indian investor with this SIP plan:

- Monthly SIP: ₹${Math.round(sip).toLocaleString('en-IN')}
- Annual Return Assumed: ${rate}% p.a. (illustrative)
- Duration: ${years} years
- Estimated Corpus: ${fmt(corpus)}
- Total Invested: ${fmt(invested)}
- Estimated Returns: ${fmt(returns)}
- Return Multiplier: ${multiplier}×

Rules:
1. Use ₹ and Indian units only (Lakh, Crore). Never use $, USD, million, billion.
2. Use <strong> tags around key numbers.
3. Compare with a well-known Indian benchmark (PPF at ~7.1% p.a., or bank FD at ~6.5%).
4. Include one practical, actionable tip relevant to Indian investors.
5. End with a one-line reminder that this is illustrative and actual returns may vary.
6. No bullet points — flowing sentences only.
7. Do NOT promote any specific mutual fund scheme.
8. Tone: warm, educational, not salesy.`;

        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
            },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 1000,
                messages: [{ role: 'user', content: prompt }],
            }),
        });

        if (!response.ok) {
            throw new Error(`Claude API error: ${response.status}`);
        }

        const data = await response.json();
        const text = data?.content?.[0]?.text?.trim() || generateFallback(sip, rate, years, corpus, invested, returns, multiplier);

        res.json({ insight: text, source: 'ai' });
    } catch (err) {
        console.error('AI insight error:', err.message);
        const { sip, rate, years, corpus, invested, returns, multiplier } = req.body;
        res.json({
            insight: generateFallback(sip, rate, years, corpus, invested, returns, multiplier),
            source: 'fallback',
        });
    }
});

function generateFallback(sip, rate, years, corpus, invested, returns, multiplier) {
    const returnsPct = Math.round((returns / corpus) * 100);
    return `Your <strong>${fmt(sip)}/month</strong> SIP at <strong>${rate}% p.a.</strong> over <strong>${years} years</strong> may grow to an estimated corpus of <strong>${fmt(corpus)}</strong> — that's <strong>${multiplier}× your total investment</strong> of ${fmt(invested)}, with approximately <strong>${returnsPct}% of the corpus</strong> coming from estimated returns alone. For comparison, the same ₹${(invested / 100000).toFixed(1)} Lakh invested in PPF at ~7.1% p.a. would yield significantly less — illustrating the potential long-term benefit of equity SIPs for patient investors. Consider reviewing your SIP annually and increasing it in line with your income growth. <em>Please note: this is illustrative only — actual market returns vary and are not guaranteed.</em>`;
}

module.exports = router;

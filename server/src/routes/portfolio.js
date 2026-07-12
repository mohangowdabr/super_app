const express = require('express');
const { getPortfolioSummary } = require('../services/portfolioService');

const router = express.Router();

/**
 * GET /api/portfolio
 * Returns aggregated portfolio data: total value, asset-class breakdown,
 * source breakdown, and individual holdings with gain/loss info.
 */
router.get('/', (req, res) => {
  try {
    const portfolio = getPortfolioSummary();
    res.json(portfolio);
  } catch (error) {
    console.error('Portfolio API error:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio data' });
  }
});

module.exports = router;

const express = require('express');
const { evaluateAlerts } = require('../services/alertService');

const router = express.Router();

/**
 * GET /api/alerts
 * Evaluates portfolio against risk/diversification rules
 * and returns triggered alerts as plain-language strings.
 */
router.get('/', (req, res) => {
  try {
    const alerts = evaluateAlerts();
    res.json({ alerts });
  } catch (error) {
    console.error('Alerts API error:', error);
    res.status(500).json({ error: 'Failed to evaluate alerts' });
  }
});

module.exports = router;

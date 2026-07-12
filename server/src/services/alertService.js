const { getPortfolioSummary } = require('./portfolioService');

/**
 * Alert rules engine that evaluates portfolio against diversification
 * and risk rules. Returns plain-language, actionable alert strings.
 */

const ALERT_RULES = [
  {
    id: 'high_equity_concentration',
    severity: 'high',
    icon: 'TrendingUp',
    evaluate: (portfolio) => {
      // Total equity exposure = direct equity + equity MF
      const equityClasses = ['Equity', 'Equity MF'];
      const equityPct = portfolio.assetClassBreakdown
        .filter(ac => equityClasses.includes(ac.class))
        .reduce((sum, ac) => sum + ac.pct, 0);

      if (equityPct > 80) {
        return {
          triggered: true,
          title: 'High Equity Concentration',
          message: `${Math.round(equityPct)}% of your portfolio is in equities (direct stocks + equity mutual funds). This level of concentration increases your exposure to market volatility. Consider diversifying into debt instruments, bonds, or alternative assets to balance your risk.`,
          metric: `${Math.round(equityPct)}% in equities`,
        };
      }
      return { triggered: false };
    },
  },
  {
    id: 'no_fixed_income',
    severity: 'medium',
    icon: 'Shield',
    evaluate: (portfolio) => {
      const debtClasses = ['Debt MF', 'Bonds'];
      const debtPct = portfolio.assetClassBreakdown
        .filter(ac => debtClasses.includes(ac.class))
        .reduce((sum, ac) => sum + ac.pct, 0);

      if (debtPct < 10) {
        return {
          triggered: true,
          title: 'Very Low Fixed-Income Exposure',
          message: `Only ${Math.round(debtPct)}% of your portfolio is in fixed-income instruments (debt funds and bonds). Fixed-income assets provide stability and predictable returns. Financial advisors typically recommend at least 20-30% allocation to debt instruments based on your risk profile.`,
          metric: `${Math.round(debtPct)}% in debt/bonds`,
        };
      }
      return { triggered: false };
    },
  },
  {
    id: 'no_alternatives',
    severity: 'medium',
    icon: 'Gem',
    evaluate: (portfolio) => {
      const alternativeClasses = ['Gold', 'REIT', 'InvIT', 'SGB'];
      const hasAlternatives = portfolio.assetClassBreakdown
        .some(ac => alternativeClasses.includes(ac.class));

      if (!hasAlternatives) {
        return {
          triggered: true,
          title: 'No Alternative Asset Exposure',
          message: `Your portfolio has zero exposure to inflation-hedging assets like Gold, REITs (Real Estate Investment Trusts), InvITs (Infrastructure Investment Trusts), or SGBs (Sovereign Gold Bonds). These alternative assets can provide diversification benefits and protect against inflation.`,
          metric: '0% in alternatives',
        };
      }
      return { triggered: false };
    },
  },
  {
    id: 'single_stock_concentration',
    severity: 'low',
    icon: 'AlertTriangle',
    evaluate: (portfolio) => {
      const concentratedStocks = portfolio.holdings
        .filter(h => h.assetClass === 'Equity' && h.portfolioPct > 20);

      if (concentratedStocks.length > 0) {
        const stock = concentratedStocks[0];
        return {
          triggered: true,
          title: 'Single Stock Concentration',
          message: `${stock.name} represents ${stock.portfolioPct}% of your total portfolio. Heavy concentration in a single stock amplifies both potential gains and losses. Consider whether this level of exposure aligns with your risk tolerance.`,
          metric: `${stock.name} at ${stock.portfolioPct}%`,
        };
      }
      return { triggered: false };
    },
  },
];

function evaluateAlerts() {
  const portfolio = getPortfolioSummary();
  const alerts = [];

  for (const rule of ALERT_RULES) {
    const result = rule.evaluate(portfolio);
    if (result.triggered) {
      alerts.push({
        id: rule.id,
        severity: rule.severity,
        icon: rule.icon,
        title: result.title,
        message: result.message,
        metric: result.metric,
      });
    }
  }

  return alerts;
}

module.exports = { evaluateAlerts };

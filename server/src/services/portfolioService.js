const { getDb } = require('../db/database');

/**
 * Aggregates all holdings across all sources into a unified portfolio view.
 */
function getPortfolioSummary() {
  const db = getDb();

  const investor = db.prepare('SELECT * FROM investor LIMIT 1').get();
  if (!investor) throw new Error('No investor found');

  const holdings = db.prepare(`
    SELECT h.*, s.name as source_name, s.type as source_type
    FROM holding h
    JOIN source s ON h.source_id = s.id
    WHERE h.investor_id = ?
    ORDER BY (h.quantity * h.current_price) DESC
  `).all(investor.id);

  // Calculate current values
  const enrichedHoldings = holdings.map(h => {
    const currentValue = h.quantity * h.current_price;
    const investedValue = h.quantity * h.avg_buy_price;
    const gainLoss = currentValue - investedValue;
    const gainLossPct = ((gainLoss / investedValue) * 100);

    return {
      id: h.id,
      name: h.name,
      ticker: h.ticker,
      assetClass: h.asset_class,
      source: h.source_name,
      sourceId: h.source_id,
      quantity: h.quantity,
      avgBuyPrice: h.avg_buy_price,
      currentPrice: h.current_price,
      investedValue: Math.round(investedValue * 100) / 100,
      currentValue: Math.round(currentValue * 100) / 100,
      gainLoss: Math.round(gainLoss * 100) / 100,
      gainLossPct: Math.round(gainLossPct * 100) / 100,
    };
  });

  const totalValue = enrichedHoldings.reduce((sum, h) => sum + h.currentValue, 0);
  const totalInvested = enrichedHoldings.reduce((sum, h) => sum + h.investedValue, 0);

  // Asset class breakdown
  const assetClassMap = {};
  for (const h of enrichedHoldings) {
    // Group Equity MF with Equity for high-level classification
    const normalizedClass = normalizeAssetClass(h.assetClass);
    if (!assetClassMap[normalizedClass]) {
      assetClassMap[normalizedClass] = { class: normalizedClass, value: 0 };
    }
    assetClassMap[normalizedClass].value += h.currentValue;
  }
  const assetClassBreakdown = Object.values(assetClassMap).map(ac => ({
    ...ac,
    value: Math.round(ac.value * 100) / 100,
    pct: Math.round((ac.value / totalValue) * 10000) / 100,
  })).sort((a, b) => b.value - a.value);

  // Source breakdown
  const sourceMap = {};
  for (const h of enrichedHoldings) {
    if (!sourceMap[h.source]) {
      sourceMap[h.source] = { source: h.source, sourceId: h.sourceId, value: 0 };
    }
    sourceMap[h.source].value += h.currentValue;
  }
  const sourceBreakdown = Object.values(sourceMap).map(s => ({
    ...s,
    value: Math.round(s.value * 100) / 100,
    pct: Math.round((s.value / totalValue) * 10000) / 100,
  })).sort((a, b) => b.value - a.value);

  // Add percentage of portfolio to each holding
  const holdingsWithPct = enrichedHoldings.map(h => ({
    ...h,
    portfolioPct: Math.round((h.currentValue / totalValue) * 10000) / 100,
  }));

  return {
    investor: investor.name,
    totalValue: Math.round(totalValue * 100) / 100,
    totalInvested: Math.round(totalInvested * 100) / 100,
    totalGainLoss: Math.round((totalValue - totalInvested) * 100) / 100,
    totalGainLossPct: Math.round(((totalValue - totalInvested) / totalInvested) * 10000) / 100,
    assetClassBreakdown,
    sourceBreakdown,
    holdings: holdingsWithPct,
  };
}

/**
 * Normalizes asset classes for high-level grouping.
 * Keeps Equity MF separate from direct Equity for more granular view.
 */
function normalizeAssetClass(assetClass) {
  const mapping = {
    'Equity': 'Equity',
    'Equity MF': 'Equity MF',
    'Debt MF': 'Debt MF',
    'Bonds': 'Bonds',
  };
  return mapping[assetClass] || assetClass;
}

module.exports = { getPortfolioSummary };

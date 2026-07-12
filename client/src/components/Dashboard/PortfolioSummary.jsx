import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';

function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export default function PortfolioSummary({ portfolio }) {
  const isPositive = portfolio.totalGainLoss >= 0;

  return (
    <div className="hero-card p-8 mb-8 anim-fade-up">
      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        {/* Left — Value */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="dot-live" />
            <span className="section-label">Total Portfolio Value</span>
          </div>

          <h2 className="text-5xl font-extrabold text-gradient tracking-tight value-display mb-3">
            {formatINR(portfolio.totalValue)}
          </h2>

          <div className="flex items-center gap-3">
            <span className={`flex items-center gap-1 text-sm font-semibold ${isPositive ? 'text-[var(--color-mint)]' : 'text-[var(--color-coral)]'}`}>
              {isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              {formatINR(Math.abs(portfolio.totalGainLoss))}
            </span>
            <span className={`badge ${isPositive ? 'badge-gain' : 'badge-loss'}`}>
              {isPositive ? '+' : ''}{portfolio.totalGainLossPct}%
            </span>
            <span className="text-[11px] text-[var(--color-text-3)]">overall return</span>
          </div>
        </div>

        {/* Right — Stats row */}
        <div className="flex gap-3">
          <div className="stat-box">
            <p className="text-[11px] text-[var(--color-text-3)] mb-1 font-medium">Invested</p>
            <p className="text-lg font-bold text-[var(--color-text-0)] value-display">
              {formatINR(portfolio.totalInvested)}
            </p>
          </div>
          <div className="stat-box">
            <p className="text-[11px] text-[var(--color-text-3)] mb-1 font-medium">Holdings</p>
            <p className="text-lg font-bold text-[var(--color-text-0)] value-display">
              {portfolio.holdings.length}
            </p>
          </div>
          <div className="stat-box">
            <p className="text-[11px] text-[var(--color-text-3)] mb-1 font-medium">Sources</p>
            <p className="text-lg font-bold text-[var(--color-text-0)] value-display">
              {portfolio.sourceBreakdown.length}
            </p>
          </div>
          <div className="stat-box">
            <p className="text-[11px] text-[var(--color-text-3)] mb-1 font-medium">Asset Classes</p>
            <p className="text-lg font-bold text-[var(--color-text-0)] value-display">
              {portfolio.assetClassBreakdown.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

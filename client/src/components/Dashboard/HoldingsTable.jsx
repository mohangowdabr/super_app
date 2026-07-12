import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export default function HoldingsTable({ holdings }) {
  return (
    <div className="card p-6 anim-fade-up anim-delay-5 overflow-x-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[15px] font-semibold text-[var(--color-text-0)]">All Holdings</h3>
        <span className="section-label">{holdings.length} positions</span>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Asset</th>
            <th>Source</th>
            <th>Class</th>
            <th className="text-right">Qty</th>
            <th className="text-right">Avg Price</th>
            <th className="text-right">Current</th>
            <th className="text-right">Value</th>
            <th className="text-right">Return</th>
            <th className="text-right">Weight</th>
          </tr>
        </thead>
        <tbody>
          {holdings.map((h) => {
            const isPositive = h.gainLoss >= 0;
            return (
              <tr key={h.id}>
                <td>
                  <p className="text-[13px] font-medium text-[var(--color-text-0)]">{h.name}</p>
                  <p className="text-[11px] text-[var(--color-text-3)] text-mono">{h.ticker}</p>
                </td>
                <td>
                  <span className="source-tag">{h.source.replace(/\s*\(.*\)\s*/g, '')}</span>
                </td>
                <td className="text-[var(--color-text-2)] text-[13px]">{h.assetClass}</td>
                <td className="text-right text-[var(--color-text-1)] text-mono text-[13px]">{h.quantity}</td>
                <td className="text-right text-[var(--color-text-2)] text-mono text-[13px]">
                  ₹{h.avgBuyPrice.toLocaleString('en-IN')}
                </td>
                <td className="text-right text-[var(--color-text-1)] text-mono text-[13px]">
                  ₹{h.currentPrice.toLocaleString('en-IN')}
                </td>
                <td className="text-right font-semibold text-[var(--color-text-0)] text-mono text-[13px]">
                  {formatINR(h.currentValue)}
                </td>
                <td className="text-right">
                  <span className={`inline-flex items-center gap-1 text-[13px] font-medium ${isPositive ? 'text-[var(--color-mint)]' : 'text-[var(--color-coral)]'}`}>
                    {isPositive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                    <span className="text-mono">{isPositive ? '+' : ''}{h.gainLossPct.toFixed(1)}%</span>
                  </span>
                </td>
                <td className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <div className="progress-mini">
                      <div className="progress-mini-fill" style={{ width: `${Math.min(h.portfolioPct * 2.5, 100)}%` }} />
                    </div>
                    <span className="text-[12px] text-[var(--color-text-2)] text-mono w-12 text-right">
                      {h.portfolioPct}%
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

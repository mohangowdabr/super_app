import { useState } from 'react';
import { usePortfolio } from '../hooks/usePortfolio';
import PortfolioSummary from '../components/Dashboard/PortfolioSummary';
import AllocationPieChart from '../components/Dashboard/AllocationPieChart';
import SourceBarChart from '../components/Dashboard/SourceBarChart';
import HoldingsTable from '../components/Dashboard/HoldingsTable';
import AlertCard from '../components/Alerts/AlertCard';
import { Loader2, AlertCircle, TriangleAlert } from 'lucide-react';

export default function DashboardPage() {
  const { portfolio, alerts, loading, error } = usePortfolio();
  const [dismissedAlerts, setDismissedAlerts] = useState([]);

  const visibleAlerts = alerts.filter(a => !dismissedAlerts.includes(a.id));

  const handleDismissAlert = (alertId) => {
    setDismissedAlerts(prev => [...prev, alertId]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 size={32} className="text-[var(--color-accent-1)] animate-spin mx-auto mb-3" />
          <p className="text-[13px] text-[var(--color-text-3)]">Loading portfolio...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="card p-8 text-center max-w-sm">
          <AlertCircle size={32} className="text-[var(--color-coral)] mx-auto mb-3" />
          <h3 className="text-base font-semibold text-[var(--color-text-0)] mb-2">Connection Error</h3>
          <p className="text-[13px] text-[var(--color-text-2)]">
            Make sure the backend is running on port 3001.
          </p>
          <p className="text-[11px] text-[var(--color-text-3)] mt-2 text-mono">{error}</p>
        </div>
      </div>
    );
  }

  if (!portfolio) return null;

  return (
    <div className="max-w-[1360px] mx-auto px-8 py-8">
      {/* Alerts */}
      {visibleAlerts.length > 0 && (
        <div className="mb-8 space-y-2.5 anim-fade-up">
          <div className="flex items-center gap-2 mb-3">
            <TriangleAlert size={14} className="text-[var(--color-gold)]" />
            <span className="section-label">Risk & Diversification Alerts</span>
            <span className="text-[11px] text-[var(--color-text-3)] ml-1">({visibleAlerts.length})</span>
          </div>
          {visibleAlerts.map(alert => (
            <AlertCard key={alert.id} alert={alert} onDismiss={handleDismissAlert} />
          ))}
        </div>
      )}

      {/* Hero */}
      <PortfolioSummary portfolio={portfolio} />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <AllocationPieChart assetClassBreakdown={portfolio.assetClassBreakdown} />
        <SourceBarChart sourceBreakdown={portfolio.sourceBreakdown} />
      </div>

      {/* Table */}
      <HoldingsTable holdings={portfolio.holdings} />
    </div>
  );
}

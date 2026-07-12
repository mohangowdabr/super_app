import { useState } from 'react';
import { X, AlertTriangle, TrendingUp, Shield, Gem } from 'lucide-react';

const ICON_MAP = {
  TrendingUp: TrendingUp,
  Shield: Shield,
  Gem: Gem,
  AlertTriangle: AlertTriangle,
};

export default function AlertCard({ alert, onDismiss }) {
  const [isVisible, setIsVisible] = useState(true);

  const IconComponent = ICON_MAP[alert.icon] || AlertTriangle;

  const severityConfig = {
    high: { class: 'alert-high', iconColor: 'text-[var(--color-coral)]', badge: 'badge-high' },
    medium: { class: 'alert-medium', iconColor: 'text-[var(--color-gold)]', badge: 'badge-medium' },
    low: { class: 'alert-low', iconColor: 'text-[var(--color-accent-2)]', badge: 'badge-low' },
  };

  const config = severityConfig[alert.severity] || severityConfig.medium;

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => onDismiss?.(alert.id), 250);
  };

  if (!isVisible) return null;

  return (
    <div className={`alert-card ${config.class} anim-slide-right transition-all duration-250`}
      style={{ opacity: isVisible ? 1 : 0, transform: isVisible ? 'translateX(0)' : 'translateX(16px)' }}
    >
      <div className="flex items-start gap-3 pl-3">
        <div className={`mt-0.5 ${config.iconColor} flex-shrink-0`}>
          <IconComponent size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-[13px] font-semibold text-[var(--color-text-0)]">{alert.title}</h4>
            <span className={`badge ${config.badge}`}>{alert.severity}</span>
          </div>
          <p className="text-[13px] text-[var(--color-text-2)] leading-relaxed">{alert.message}</p>
          {alert.metric && (
            <p className="text-[11px] text-[var(--color-text-3)] mt-1.5 text-mono font-medium">{alert.metric}</p>
          )}
        </div>
        <button
          onClick={handleDismiss}
          className="text-[var(--color-text-3)] hover:text-[var(--color-text-1)] transition-colors p-1 rounded-md hover:bg-white/[0.04] flex-shrink-0"
          aria-label="Dismiss alert"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}

import { X, Info } from 'lucide-react';

export default function DemoModal({ isOpen, onClose, assetName }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-5">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-gold)]/10 flex items-center justify-center">
            <Info size={20} className="text-[var(--color-gold)]" />
          </div>
          <button
            onClick={onClose}
            className="text-[var(--color-text-3)] hover:text-[var(--color-text-1)] transition-colors p-1 rounded-md hover:bg-white/[0.04]"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <h3 className="text-lg font-bold text-[var(--color-text-0)] mb-3">
          Invest in {assetName}
        </h3>

        <div className="bg-[var(--color-gold)]/[0.06] border border-[var(--color-gold)]/15 rounded-xl p-4 mb-5">
          <p className="text-[13px] text-[var(--color-gold)]/90 leading-relaxed">
            <strong>This is a demo mockup.</strong> In production, this would connect to a
            SEBI-registered broker or RTA for actual order placement, with KYC verification,
            payment gateway, and regulatory compliance.
          </p>
        </div>

        <div className="space-y-2.5 mb-6">
          {['Real-time market data integration', 'SEBI-compliant order execution', 'Direct demat account settlement'].map(item => (
            <div key={item} className="flex items-center gap-2.5 text-[13px] text-[var(--color-text-2)]">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-mint)]" />
              {item}
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-primary flex-1">Got it</button>
          <button onClick={onClose} className="btn-ghost flex-1">Close</button>
        </div>
      </div>
    </div>
  );
}

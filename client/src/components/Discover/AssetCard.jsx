import { Building2, Landmark, Coins, Layers } from 'lucide-react';

const ICON_MAP = { Building2, Landmark, Coins, Layers };

const COLOR_MAP = {
  '#6366f1': 'indigo',
  '#38bdf8': 'sky',
  '#a78bfa': 'violet',
  '#fbbf24': 'gold',
};

export default function AssetCard({ asset, onInvest, delay }) {
  const Icon = ICON_MAP[asset.icon] || Building2;

  return (
    <div
      className={`discover-card anim-fade-up anim-delay-${delay}`}
      data-color={COLOR_MAP[asset.color] || 'indigo'}
    >
      {/* Icon */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
        style={{ background: `${asset.color}12`, border: `1px solid ${asset.color}20` }}
      >
        <Icon size={22} style={{ color: asset.color }} />
      </div>

      {/* Content */}
      <h3 className="text-xl font-bold text-[var(--color-text-0)] mb-1">{asset.name}</h3>
      <p className="text-[11px] text-[var(--color-text-3)] mb-3 font-medium">{asset.fullName}</p>
      <p className="text-[13px] text-[var(--color-text-2)] leading-relaxed mb-5">{asset.description}</p>

      {/* Expected Returns */}
      <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl px-4 py-3 mb-5">
        <p className="text-[11px] text-[var(--color-text-3)] mb-0.5 font-medium">Expected Return Range</p>
        <p className="text-lg font-bold text-mono" style={{ color: asset.color }}>{asset.returnRange}</p>
      </div>

      {/* Button */}
      <button onClick={() => onInvest(asset.name)} className="btn-primary w-full text-center">
        Invest Now →
      </button>
    </div>
  );
}

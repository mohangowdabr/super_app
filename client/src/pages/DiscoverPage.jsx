import { useState } from 'react';
import { Compass, Sparkles } from 'lucide-react';
import AssetCard from '../components/Discover/AssetCard';
import DemoModal from '../components/Discover/DemoModal';

const DISCOVER_ASSETS = [
  {
    name: 'REITs',
    fullName: 'Real Estate Investment Trusts',
    icon: 'Building2',
    color: '#6366f1',
    description: 'Invest in large commercial real estate properties (malls, offices, warehouses) without buying property directly. REITs pay regular dividends from rental income.',
    returnRange: '8% – 14% p.a.',
  },
  {
    name: 'InvITs',
    fullName: 'Infrastructure Investment Trusts',
    icon: 'Layers',
    color: '#38bdf8',
    description: 'Own a share of income-generating infrastructure like highways, power transmission lines, and telecom towers. InvITs provide stable cash flows from long-term contracts.',
    returnRange: '9% – 15% p.a.',
  },
  {
    name: 'Government Bonds',
    fullName: 'G-Sec & Treasury Bills',
    icon: 'Landmark',
    color: '#a78bfa',
    description: 'The safest investment backed by the Government of India. Earn fixed interest payments with virtually zero credit risk. Available via RBI Retail Direct.',
    returnRange: '7% – 7.5% p.a.',
  },
  {
    name: 'SGBs',
    fullName: 'Sovereign Gold Bonds',
    icon: 'Coins',
    color: '#fbbf24',
    description: 'Government-issued bonds linked to gold prices. Earn 2.5% annual interest on top of gold price appreciation, with no storage costs or purity concerns.',
    returnRange: '2.5% interest + gold price gains',
  },
];

export default function DiscoverPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState('');

  const handleInvest = (assetName) => {
    setSelectedAsset(assetName);
    setModalOpen(true);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-8 py-10">
      {/* Header */}
      <div className="mb-10 anim-fade-up">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--color-accent-1)]/10 flex items-center justify-center">
            <Compass size={18} className="text-[var(--color-accent-2)]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text-0)]">Discover & Invest</h1>
            <p className="text-[13px] text-[var(--color-text-3)]">Asset classes not in your portfolio</p>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-4 bg-[var(--color-accent-1)]/[0.04] border border-[var(--color-accent-1)]/10 rounded-xl px-4 py-3">
          <Sparkles size={15} className="text-[var(--color-accent-2)] flex-shrink-0" />
          <p className="text-[13px] text-[var(--color-accent-2)]/80">
            Based on your portfolio analysis, adding these asset classes could improve diversification and reduce overall risk.
          </p>
        </div>
      </div>

      {/* Asset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {DISCOVER_ASSETS.map((asset, index) => (
          <AssetCard
            key={asset.name}
            asset={asset}
            onInvest={handleInvest}
            delay={index + 2}
          />
        ))}
      </div>

      <DemoModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        assetName={selectedAsset}
      />
    </div>
  );
}

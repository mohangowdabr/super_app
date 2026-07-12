import { ShieldAlert } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="disclaimer-bar px-8 py-3 mt-auto">
      <div className="max-w-[1360px] mx-auto flex flex-col md:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] text-[var(--color-gold)]/70">
          <ShieldAlert size={13} />
          <span>
            Demo prototype — portfolio data is simulated. Real version would use
            SEBI/NSDL-CDSL Account Aggregator framework for live account linkage.
          </span>
        </div>
        <div className="text-[11px] text-[var(--color-text-3)]">
          OneVest · SEBI Securities Market TechSprint 2026
        </div>
      </div>
    </footer>
  );
}

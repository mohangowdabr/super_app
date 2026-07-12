import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Compass } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-white/[0.04] bg-[var(--color-surface-0)]/80 backdrop-blur-xl">
      <div className="max-w-[1360px] mx-auto px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-accent-1)] flex items-center justify-center">
              <span className="text-white font-black text-sm tracking-tighter">OV</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-[var(--color-text-0)] tracking-tight">OneVest</span>
            <span className="text-[10px] font-medium text-[var(--color-accent-2)] bg-[var(--color-accent-1)]/10 px-2 py-0.5 rounded">
              SEBI TechSprint
            </span>
          </div>
        </div>

        {/* Nav Links */}
        <div className="flex items-center gap-8">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link flex items-center gap-2 ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={15} />
            Dashboard
          </NavLink>
          <NavLink
            to="/discover"
            className={({ isActive }) => `nav-link flex items-center gap-2 ${isActive ? 'active' : ''}`}
          >
            <Compass size={15} />
            Discover
          </NavLink>
        </div>

        {/* User */}
        <div className="flex items-center gap-3">
          <div className="text-right mr-1">
            <p className="text-[13px] font-semibold text-[var(--color-text-0)]">Mohan Gowda B R</p>
            <p className="text-[11px] text-[var(--color-text-3)]">Demo Account</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--color-accent-1)] to-[var(--color-accent-2)] flex items-center justify-center text-white font-bold text-xs">
            MG
          </div>
        </div>
      </div>
    </nav>
  );
}

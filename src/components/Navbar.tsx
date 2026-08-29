import React from 'react';
import {
  Link2,
  Sparkles,
  Layers,
  Code2,
  ListOrdered,
  Activity,
  Layers3,
  ExternalLink,
  ChevronDown,
  Menu,
  X,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';
import { SystemStats } from '../types';

interface NavbarProps {
  stats: SystemStats | null;
  activeTab: 'shortener' | 'links';
  setActiveTab: (tab: 'shortener' | 'links') => void;
  onOpenBulk: () => void;
  onOpenArch: () => void;
  onOpenApi: () => void;
  onOpenPricing: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  stats,
  activeTab,
  setActiveTab,
  onOpenBulk,
  onOpenArch,
  onOpenApi,
  onOpenPricing,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('shortener')}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
            id="brand-logo-btn"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-teal-400 p-0.5 shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-200">
              <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-950">
                <Link2 className="h-5 w-5 text-teal-400 group-hover:text-blue-400 transition-colors" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold tracking-tight text-white font-mono">
                  Minify
                </span>
                <span className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-blue-400 border border-blue-500/20 uppercase tracking-wide">
                  TinyURL Replica
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Ultra-low latency Base62 shortener
              </p>
            </div>
          </button>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-slate-800/60">
          <button
            onClick={() => setActiveTab('shortener')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTab === 'shortener'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
            id="nav-shorten-btn"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Shorten
          </button>

          <button
            onClick={() => setActiveTab('links')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTab === 'links'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
            id="nav-links-btn"
          >
            <ListOrdered className="h-3.5 w-3.5" />
            My URLs
          </button>

          <button
            onClick={onOpenBulk}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
            id="nav-bulk-btn"
          >
            <Layers3 className="h-3.5 w-3.5" />
            Bulk
          </button>

          <button
            onClick={onOpenArch}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
            id="nav-arch-btn"
          >
            <Layers className="h-3.5 w-3.5" />
            Arch
          </button>

          <button
            onClick={onOpenPricing}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
            id="nav-pricing-btn"
          >
            <CreditCard className="h-3.5 w-3.5" />
            Pricing
          </button>

          <button
            onClick={onOpenApi}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all"
            id="nav-api-btn"
          >
            <Code2 className="h-3.5 w-3.5" />
            API
          </button>
        </nav>

        {/* System Health / Status & CTA */}
        <div className="hidden sm:flex items-center gap-3">
          {stats && (
            <div
              className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300"
              title={`Cache hit ratio: ${stats.cacheHitRatio}% | Latency: ${stats.averageLatencyMs}ms`}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-mono text-[11px] font-medium">
                {stats.averageLatencyMs}ms Cache
              </span>
            </div>
          )}

          <button
            onClick={() => setActiveTab('shortener')}
            className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-teal-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/20 hover:opacity-95 transition-opacity"
            id="header-cta-btn"
          >
            Create Link
          </button>
        </div>

        {/* Mobile menu button */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            id="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-800 bg-slate-900/95 px-4 py-4 space-y-2 backdrop-blur-lg">
          <button
            onClick={() => {
              setActiveTab('shortener');
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-slate-800"
          >
            <Sparkles className="h-4 w-4 text-blue-400" />
            Shorten URL
          </button>

          <button
            onClick={() => {
              setActiveTab('links');
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-slate-800"
          >
            <ListOrdered className="h-4 w-4 text-teal-400" />
            My Shortened URLs
          </button>

          <button
            onClick={() => {
              onOpenBulk();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-slate-800"
          >
            <Layers3 className="h-4 w-4 text-purple-400" />
            Bulk URLs Shortener
          </button>

          <button
            onClick={() => {
              onOpenArch();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-slate-800"
          >
            <Layers className="h-4 w-4 text-amber-400" />
            Architecture & Base62 Engine
          </button>

          <button
            onClick={() => {
              onOpenPricing();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-slate-800"
          >
            <CreditCard className="h-4 w-4 text-emerald-400" />
            Pricing & Plans
          </button>

          <button
            onClick={() => {
              onOpenApi();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-slate-800"
          >
            <Code2 className="h-4 w-4 text-sky-400" />
            API Reference
          </button>
        </div>
      )}
    </header>
  );
};

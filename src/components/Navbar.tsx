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
import { SystemStats, User } from '../types';

interface NavbarProps {
  stats: SystemStats | null;
  activeTab: 'shortener' | 'links';
  setActiveTab: (tab: 'shortener' | 'links') => void;
  onOpenBulk: () => void;
  onOpenArch: () => void;
  onOpenApi: () => void;
  onOpenPricing: () => void;
  currentUser: User | null;
  onOpenGoogleAuth: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  stats,
  activeTab,
  setActiveTab,
  onOpenBulk,
  onOpenArch,
  onOpenApi,
  onOpenPricing,
  currentUser,
  onOpenGoogleAuth,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#003859] bg-[#002740] shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo - Authentic TinyURL style */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setActiveTab('shortener')}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
            id="brand-logo-btn"
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-white font-sans uppercase">
                URL SHORTENER
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-200">
            <button
              onClick={onOpenPricing}
              className="hover:text-teal-300 transition-colors py-1"
              id="nav-plans-btn"
            >
              Plans
            </button>
            <button
              onClick={() => {
                setActiveTab('shortener');
                const el = document.getElementById('plans-include-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-teal-300 transition-colors py-1"
              id="nav-features-btn"
            >
              Features
            </button>
            <button
              onClick={() => setActiveTab('links')}
              className={`hover:text-teal-300 transition-colors py-1 ${activeTab === 'links' ? 'text-teal-300 font-bold' : ''}`}
              id="nav-links-btn"
            >
              My URLs
            </button>
            <button
              onClick={onOpenBulk}
              className="hover:text-teal-300 transition-colors py-1"
              id="nav-bulk-btn"
            >
              Bulk Shorten
            </button>
            <button
              onClick={onOpenArch}
              className="hover:text-teal-300 transition-colors py-1"
              id="nav-arch-btn"
            >
              Architecture
            </button>
            <button
              onClick={onOpenApi}
              className="hover:text-teal-300 transition-colors py-1"
              id="nav-api-btn"
            >
              API
            </button>
          </nav>
        </div>

        {/* Right Actions: System Health, Auth & Sign Up */}
        <div className="hidden sm:flex items-center gap-4">
          {stats && (
            <div
              className="hidden xl:flex items-center gap-2 rounded-full border border-emerald-500/30 bg-[#003859]/60 px-2.5 py-1 text-xs text-emerald-300"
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

          {/* User profile or Log In */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                id="user-profile-menu-btn"
                className="flex items-center gap-2 rounded-lg bg-[#003859] border border-[#004f77] hover:border-teal-400/50 px-3 py-1.5 text-xs text-white transition-all"
              >
                {currentUser.picture ? (
                  <img
                    src={currentUser.picture}
                    alt={currentUser.name}
                    className="h-6 w-6 rounded-full ring-1 ring-teal-400 object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00828a] text-white font-bold text-xs">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="max-w-[100px] truncate font-medium">
                  {currentUser.name.split(' ')[0]}
                </span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div
                  id="user-profile-dropdown"
                  className="absolute right-0 mt-2 w-56 rounded-xl bg-slate-900 border border-slate-800 p-2 shadow-xl z-50 text-xs"
                >
                  <div className="p-2 border-b border-slate-800 mb-1">
                    <p className="font-semibold text-white truncate">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                    <span className="inline-flex items-center gap-1 mt-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      <ShieldCheck className="h-3 w-3" />
                      Google Verified
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      onOpenGoogleAuth();
                      setUserDropdownOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    Account & OAuth Info
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('links');
                      setUserDropdownOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    View My Short URLs
                  </button>

                  <button
                    onClick={() => {
                      onLogout();
                      setUserDropdownOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-red-400 hover:bg-red-950/40 rounded-lg transition-colors mt-1"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenGoogleAuth}
              id="navbar-google-signin-btn"
              className="text-sm font-semibold text-white hover:text-teal-300 transition-colors px-2 py-1"
            >
              Log In
            </button>
          )}

          {/* Authentic TinyURL "Sign Up" Teal CTA */}
          <button
            onClick={() => {
              if (!currentUser) {
                onOpenGoogleAuth();
              } else {
                setActiveTab('shortener');
              }
            }}
            className="rounded-md bg-[#00828a] hover:bg-[#00929b] px-4 py-2 text-sm font-bold text-white shadow-sm transition-colors"
            id="header-cta-btn"
          >
            {currentUser ? 'Create Link' : 'Sign Up'}
          </button>
        </div>

        {/* Mobile menu button */}
        <div className="flex lg:hidden items-center gap-2">
          {/* Mobile quick avatar / sign in (only on screens < sm, where desktop sign in is hidden) */}
          <div className="sm:hidden flex items-center">
            {currentUser ? (
              <button
                onClick={onOpenGoogleAuth}
                className="p-1 rounded-full border border-slate-700"
              >
                {currentUser.picture ? (
                  <img
                    src={currentUser.picture}
                    alt={currentUser.name}
                    className="h-7 w-7 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-xs">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </button>
            ) : (
              <button
                onClick={onOpenGoogleAuth}
                className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900 text-white"
              >
                Sign In
              </button>
            )}
          </div>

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
          {currentUser && (
            <div className="p-3 mb-2 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {currentUser.picture ? (
                  <img
                    src={currentUser.picture}
                    alt={currentUser.name}
                    className="h-8 w-8 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-xs">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-xs font-semibold text-white">{currentUser.name}</div>
                  <div className="text-[10px] text-slate-400">{currentUser.email}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="text-xs text-red-400 hover:underline"
              >
                Sign Out
              </button>
            </div>
          )}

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

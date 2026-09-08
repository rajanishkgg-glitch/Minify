import React from 'react';
import { Link2, Shield, Heart, Zap, Layers, Code2, Globe } from 'lucide-react';
import { SystemStats } from '../types';

interface FooterProps {
  stats: SystemStats | null;
  onOpenArch: () => void;
  onOpenApi: () => void;
  onOpenPricing: () => void;
  onOpenBulk: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  stats,
  onOpenArch,
  onOpenApi,
  onOpenPricing,
  onOpenBulk,
}) => {
  return (
    <footer className="border-t border-[#003859] bg-[#002740] text-slate-300 text-xs">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tight text-white font-sans uppercase">
                URL SHORTENER
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Modern TinyURL replica powered by Base62 distributed encoding, sub-millisecond in-memory caching, and click analytics.
            </p>
            {stats && (
              <div className="flex items-center gap-2 text-[11px] text-emerald-400 pt-1">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>All Systems Operational (0.8ms QPS)</span>
              </div>
            )}
          </div>

          {/* Solutions */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Solutions & Features
            </p>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={onOpenBulk} className="hover:text-teal-300 transition-colors">
                  Bulk URL Shortener
                </button>
              </li>
              <li>
                <span className="text-slate-500">Custom Branded Domains</span>
              </li>
              <li>
                <span className="text-slate-500">Dynamic QR Code Studio</span>
              </li>
              <li>
                <span className="text-slate-500">UTM Campaign Tagging</span>
              </li>
              <li>
                <span className="text-slate-500">Password Link Protection</span>
              </li>
            </ul>
          </div>

          {/* Architecture & Developers */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Tech Stack & Docs
            </p>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={onOpenArch} className="hover:text-teal-300 transition-colors">
                  Base62 & Redis Architecture
                </button>
              </li>
              <li>
                <button onClick={onOpenApi} className="hover:text-teal-300 transition-colors">
                  REST API & cURL Reference
                </button>
              </li>
              <li>
                <span className="text-slate-500">Rate Limiter & Nginx Routing</span>
              </li>
              <li>
                <span className="text-slate-500">HTTP 301 vs 302 Benchmarks</span>
              </li>
            </ul>
          </div>

          {/* Legal / Plans */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Company & Pricing
            </p>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={onOpenPricing} className="hover:text-teal-300 transition-colors">
                  Pricing & Pro Tiers
                </button>
              </li>
              <li>
                <span className="text-slate-500">Privacy & Data Security</span>
              </li>
              <li>
                <span className="text-slate-500">Acceptable Use Policy</span>
              </li>
              <li>
                <span className="text-slate-500">Service Status Monitor</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} Minify Inc. High-performance TinyURL replica.</p>
          <div className="flex items-center gap-4">
            <span>Base62 Encoding</span>
            <span>•</span>
            <span>Redis Cache</span>
            <span>•</span>
            <span>Sub-ms Latency</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

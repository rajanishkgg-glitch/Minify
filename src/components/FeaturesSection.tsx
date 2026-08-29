import React from 'react';
import {
  Zap,
  ShieldCheck,
  BarChart3,
  QrCode,
  Globe2,
  Lock,
  Sparkles,
  Layers,
  ArrowUpRight,
} from 'lucide-react';

interface FeaturesSectionProps {
  onOpenArch: () => void;
  onOpenBulk: () => void;
}

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({
  onOpenArch,
  onOpenBulk,
}) => {
  const features = [
    {
      icon: Zap,
      title: 'Sub-Millisecond Redirection',
      description:
        'In-memory Redis cache layer delivers sub-millisecond redirect latency at scale with over 95% cache hit rates.',
      badge: '0.8ms Latency',
      badgeColor: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
    },
    {
      icon: Layers,
      title: 'Base62 Collision-Proofing',
      description:
        'Bi-directional counter ID encoding eliminates hash collisions entirely, accommodating over 56.8 Billion unique short links.',
      badge: 'Zero Collisions',
      badgeColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    },
    {
      icon: BarChart3,
      title: 'Real-Time Click Intelligence',
      description:
        'Track exact click counts, geographic distributions, referral sources, and device breakdowns in real-time.',
      badge: 'Live Analytics',
      badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
    {
      icon: QrCode,
      title: 'Dynamic QR Code Studio',
      description:
        'Generate vector SVG and high-resolution PNG QR codes with customizable color schemes and error correction.',
      badge: 'Vector & PNG',
      badgeColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    },
    {
      icon: Lock,
      title: 'Passcode & Expiration Control',
      description:
        'Protect confidential links with secure PIN passcodes and configure automated time-based link expirations.',
      badge: 'Confidential',
      badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      icon: Globe2,
      title: 'Custom Branded Domains',
      description:
        'Reinforce brand recognition with custom aliases and branded domain routing across marketing campaigns.',
      badge: 'Branding',
      badgeColor: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
    },
  ];

  return (
    <section className="border-t border-slate-800/80 bg-slate-950/60 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-xs font-bold uppercase tracking-widest text-teal-400">
            Enterprise URL Infrastructure
          </h2>
          <p className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Why teams choose Minify
          </p>
          <p className="mx-auto max-w-2xl text-xs sm:text-sm text-slate-400">
            Engineered for high availability, low latency, and comprehensive link lifecycle management.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="group relative rounded-2xl border border-slate-800 bg-slate-900/70 p-6 hover:border-slate-700 hover:bg-slate-900 transition-all shadow-lg"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-teal-400 group-hover:scale-110 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-semibold border ${item.badgeColor}`}
                  >
                    {item.badge}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Banner CTA */}
        <div className="mt-12 rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-900/30 via-slate-900 to-teal-900/30 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg font-bold text-white">
              Need to shorten dozens of campaign links?
            </h3>
            <p className="text-xs text-slate-300">
              Use our bulk URL processor to minify up to 50 links in a single operation.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenBulk}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 shadow-md shadow-blue-600/30 transition-all"
            >
              Open Bulk Shortener
            </button>
            <button
              onClick={onOpenArch}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-700 hover:text-white transition-all flex items-center gap-1"
            >
              Base62 Deep Dive <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

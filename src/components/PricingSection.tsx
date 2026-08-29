import React from 'react';
import { Check, Sparkles, X, Zap } from 'lucide-react';

interface PricingSectionProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFree: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  isOpen,
  onClose,
  onSelectFree,
}) => {
  if (!isOpen) return null;

  const plans = [
    {
      name: 'Free Starter',
      price: '$0',
      period: 'forever',
      description: 'Essential URL shortening and Base62 redirection for individuals.',
      features: [
        'Unlimited URL shortens',
        'Standard Base62 short codes',
        'Dynamic QR Code generation',
        'Basic click counters',
        'Sub-millisecond Redis redirects',
        'Standard link expiration',
      ],
      cta: 'Current Plan',
      highlighted: false,
    },
    {
      name: 'Pro Marketer',
      price: '$12',
      period: 'per month',
      description: 'Advanced analytics, custom domains, and campaign tracking.',
      features: [
        'Everything in Free Starter',
        'Custom domain aliases (minify.link)',
        'Full UTM campaign builder',
        'Geo & device analytics breakdown',
        'Password-protected URLs',
        'Bulk shortening (50 URLs/batch)',
        'Custom QR color themes & vector SVG',
      ],
      cta: 'Upgrade to Pro',
      highlighted: true,
    },
    {
      name: 'Enterprise',
      price: '$99',
      period: 'per month',
      description: 'Dedicated high-QPS routing, SLA guarantees, and team collaboration.',
      features: [
        'Everything in Pro Marketer',
        'Dedicated 99.999% SLA uptime',
        'Unlimited API QPS rate limits',
        'Custom branded SSL domains',
        'SSO & SAML authentication',
        'Audit logs & webhook stream',
        '24/7 Priority engineering support',
      ],
      cta: 'Contact Sales',
      highlighted: false,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl shadow-slate-950 my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 p-5 bg-slate-950/60">
          <div>
            <h2 className="text-base font-bold text-white">
              Minify Plans & Pricing
            </h2>
            <p className="text-xs text-slate-400">
              Simple, transparent pricing modeled after TinyURL Pro
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
            id="close-pricing-modal-btn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Pricing Cards */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4 max-h-[80vh] overflow-y-auto">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-5 space-y-4 flex flex-col justify-between transition-all ${
                plan.highlighted
                  ? 'border-2 border-blue-500 bg-slate-950 shadow-xl shadow-blue-500/10'
                  : 'border border-slate-800 bg-slate-950/60'
              }`}
            >
              <div className="space-y-3">
                {plan.highlighted && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[10px] font-bold text-blue-300 border border-blue-500/30 uppercase tracking-wide">
                    <Sparkles className="h-3 w-3" /> Most Popular
                  </span>
                )}

                <div>
                  <h3 className="text-base font-bold text-white">{plan.name}</h3>
                  <p className="text-xs text-slate-400 mt-1">{plan.description}</p>
                </div>

                <div className="flex items-baseline gap-1 pt-2">
                  <span className="text-3xl font-extrabold font-mono text-white">
                    {plan.price}
                  </span>
                  <span className="text-xs text-slate-400">/{plan.period}</span>
                </div>

                {/* Features list */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  {plan.features.map((f, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-300">
                      <Check className="h-3.5 w-3.5 text-teal-400 mt-0.5 flex-shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  onSelectFree();
                  onClose();
                }}
                className={`w-full rounded-xl py-2.5 text-xs font-bold transition-all ${
                  plan.highlighted
                    ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-md shadow-blue-600/30'
                    : 'border border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

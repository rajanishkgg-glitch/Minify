import React from 'react';
import {
  BarChart3,
  Globe,
  Layers,
  CheckCircle2,
  Edit3,
  Download,
  Link2,
  TrendingUp,
  Laptop,
  Smartphone,
  Check,
} from 'lucide-react';

interface FeaturesSectionProps {
  onOpenArch: () => void;
  onOpenBulk: () => void;
  onOpenPricing?: () => void;
}

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({
  onOpenArch,
  onOpenBulk,
  onOpenPricing,
}) => {
  return (
    <section
      id="plans-include-section"
      className="w-full bg-white text-slate-900 py-16 sm:py-24 border-t border-slate-200"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#002238] tracking-tight">
            URL Shortener Plans Include:
          </h2>
        </div>

        {/* 4 Feature Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {/* Column 1: Detailed Link Analytics */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <h3 className="text-xl font-extrabold text-[#002238]">
                Detailed Link Analytics
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Stay on top of your links&apos; performance and get insights into the clicks you
                earn and people you reach.
              </p>
            </div>

            {/* Visual Graphic: Analytics Cards */}
            <div className="pt-4 flex flex-col items-center">
              <div className="w-full max-w-[240px] space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {/* Total Clicks card */}
                  <div className="rounded-xl bg-[#002f4a] p-3 text-white shadow-md flex flex-col justify-center items-center">
                    <div className="flex items-center gap-1 text-emerald-400 font-bold text-xs">
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>346</span>
                    </div>
                    <span className="text-[9px] text-slate-300 mt-0.5 text-center leading-tight">
                      Total Human Clicks
                    </span>
                  </div>

                  {/* Top Devices card */}
                  <div className="rounded-xl bg-[#006644] p-2.5 text-white shadow-md flex flex-col items-center justify-center">
                    <span className="text-[9px] text-emerald-100 font-medium mb-1">
                      Top Devices
                    </span>
                    <div className="relative flex items-center justify-center h-9 w-9">
                      <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90">
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#004d33"
                          strokeWidth="5"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="5"
                          strokeDasharray="65 100"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="5"
                          strokeDasharray="25 100"
                          strokeDashoffset="-65"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="h-4 w-4 rounded-full bg-[#006644]" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[8px] text-slate-200">
                      <span className="flex items-center gap-0.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                        Desktop
                      </span>
                      <span className="flex items-center gap-0.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Mobile
                      </span>
                    </div>
                  </div>
                </div>

                {/* Traffic Over Time bar chart card */}
                <div className="rounded-xl bg-slate-100 border border-slate-200 p-2.5 shadow-sm">
                  <span className="text-[9px] font-bold text-slate-500 block mb-1.5">
                    Traffic Over Time
                  </span>
                  <div className="flex items-end justify-between gap-1 h-10 pt-1 px-1">
                    <div className="w-2.5 bg-teal-500 rounded-t-sm h-[40%]" />
                    <div className="w-2.5 bg-blue-500 rounded-t-sm h-[75%]" />
                    <div className="w-2.5 bg-teal-600 rounded-t-sm h-[50%]" />
                    <div className="w-2.5 bg-amber-500 rounded-t-sm h-[90%]" />
                    <div className="w-2.5 bg-blue-600 rounded-t-sm h-[60%]" />
                    <div className="w-2.5 bg-teal-500 rounded-t-sm h-[100%]" />
                    <div className="w-2.5 bg-blue-400 rounded-t-sm h-[45%]" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Fully Branded Domains */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <h3 className="text-xl font-extrabold text-[#002238]">
                Fully Branded Domains
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Customize every part of your links with branded domains — say goodbye to default
                link shortening!
              </p>
            </div>

            {/* Visual Graphic: Custom Domain Illustration */}
            <div className="pt-4 flex flex-col items-center justify-center">
              <div className="relative w-full max-w-[220px] flex flex-col items-center">
                {/* Domain Pill Badge */}
                <div className="z-10 rounded-full bg-slate-100 border border-slate-300 px-4 py-1.5 shadow-md flex items-center gap-2 mb-3">
                  <span className="text-xs font-bold text-slate-700 font-mono tracking-wider">
                    www.
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-500 animate-pulse" />
                </div>

                {/* Professional illustration circle */}
                <div className="relative flex items-center justify-center">
                  <div className="h-28 w-28 rounded-full bg-gradient-to-tr from-[#004f77] to-teal-500 flex items-center justify-center shadow-lg">
                    <div className="h-24 w-24 rounded-full bg-gradient-to-b from-teal-100 to-white flex flex-col items-center justify-center p-2 text-center">
                      <Globe className="h-8 w-8 text-[#004f77] mb-1" />
                      <span className="text-[10px] font-bold text-[#002238]">yourbrand.link</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Bulk Short URLs */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <h3 className="text-xl font-extrabold text-[#002238]">
                Bulk Short URLs
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Scale your communications with our API, and create thousands of unique short links
                in the blink of an eye.
              </p>
            </div>

            {/* Visual Graphic: Three stacked rounded link pills (Gold, Green, Dark Blue) */}
            <div className="pt-4 flex flex-col items-center justify-center">
              <div className="w-full max-w-[210px] space-y-2.5">
                {/* Gold Pill */}
                <div className="rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 p-2.5 shadow-md flex items-center gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/30 text-white">
                    <Link2 className="h-4 w-4" />
                  </div>
                  <div className="h-3 w-24 rounded-full bg-amber-200/80" />
                </div>

                {/* Green Pill */}
                <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-700 p-2.5 shadow-md flex items-center gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/30 text-white">
                    <Link2 className="h-4 w-4" />
                  </div>
                  <div className="h-3 w-28 rounded-full bg-emerald-200/80" />
                </div>

                {/* Dark Blue Pill */}
                <div className="rounded-2xl bg-gradient-to-r from-[#003859] to-[#002238] p-2.5 shadow-md flex items-center gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/30 text-white">
                    <Link2 className="h-4 w-4" />
                  </div>
                  <div className="h-3 w-20 rounded-full bg-blue-200/70" />
                </div>
              </div>
            </div>
          </div>

          {/* Column 4: Link Management */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <h3 className="text-xl font-extrabold text-[#002238]">
                Link Management
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Take full control of your links: search, edit, and manage thousands at a time from
                a convenient dashboard.
              </p>
            </div>

            {/* Visual Graphic: Edit button + Download + Checklist */}
            <div className="pt-4 flex flex-col items-center justify-center">
              <div className="w-full max-w-[210px] space-y-2.5">
                {/* Top Action Buttons (Edit + Download) */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 rounded-lg bg-[#00557f] px-3 py-1.5 text-xs font-bold text-white shadow-sm flex-1 justify-center">
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </div>
                  <div className="flex items-center justify-center rounded-lg bg-amber-600 p-1.5 text-white shadow-sm">
                    <Download className="h-4 w-4" />
                  </div>
                </div>

                {/* Management Checklist Card */}
                <div className="rounded-xl bg-slate-100 border border-slate-200 p-3 shadow-sm space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </div>
                    <div className="h-2.5 w-24 rounded-full bg-slate-300" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </div>
                    <div className="h-2.5 w-28 rounded-full bg-slate-300" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </div>
                    <div className="h-2.5 w-16 rounded-full bg-slate-300" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Action Links */}
        <div className="mt-16 pt-8 border-t border-slate-200 flex flex-wrap items-center justify-center gap-4 text-xs font-bold">
          <button
            onClick={onOpenBulk}
            className="rounded-lg bg-[#002238] hover:bg-[#003859] px-4 py-2 text-white transition-colors"
          >
            Launch Bulk Shortener
          </button>
          <button
            onClick={onOpenArch}
            className="rounded-lg border border-slate-300 hover:bg-slate-100 px-4 py-2 text-slate-700 transition-colors"
          >
            View Base62 Architecture
          </button>
          {onOpenPricing && (
            <button
              onClick={onOpenPricing}
              className="rounded-lg bg-[#00828a] hover:bg-[#00929b] px-4 py-2 text-white transition-colors"
            >
              Compare All TinyURL Plans
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

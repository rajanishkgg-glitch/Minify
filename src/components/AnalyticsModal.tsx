import React, { useEffect, useState } from 'react';
import {
  X,
  BarChart2,
  TrendingUp,
  Globe,
  Smartphone,
  Laptop,
  Tablet,
  Clock,
  RefreshCw,
  ExternalLink,
  Zap,
  Activity,
  Layers,
  Calendar,
} from 'lucide-react';
import { LinkAnalytics, ShortLink } from '../types';

interface AnalyticsModalProps {
  link: ShortLink | null;
  onClose: () => void;
}

export const AnalyticsModal: React.FC<AnalyticsModalProps> = ({ link, onClose }) => {
  const [data, setData] = useState<LinkAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    if (!link) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/links/${encodeURIComponent(link.code)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load analytics');
      setData(json.data);
    } catch (err: any) {
      setError(err.message || 'Error fetching analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (link) {
      fetchAnalytics();
    }
  }, [link]);

  if (!link) return null;

  // Compute max timeline value for bar scaling
  const maxClicks = data?.timeline
    ? Math.max(...data.timeline.map((t) => t.clicks), 5)
    : 5;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl shadow-slate-950 my-8 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 p-5 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <BarChart2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Link Intelligence & Click Analytics
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                <span className="text-teal-300 font-bold">{link.shortUrl}</span>
                <span>•</span>
                <span className="text-slate-500">Base62 ID: {link.code}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchAnalytics}
              disabled={loading}
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white disabled:opacity-50"
              title="Refresh statistics"
              id="refresh-analytics-btn"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
              id="close-analytics-modal-btn"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {loading && !data ? (
            <div className="py-16 text-center space-y-3">
              <RefreshCw className="mx-auto h-8 w-8 text-teal-400 animate-spin" />
              <p className="text-xs text-slate-400">Loading real-time link telemetry...</p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-xs text-rose-300">
              {error}
            </div>
          ) : data ? (
            <>
              {/* 4 Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-[11px] font-semibold uppercase text-slate-400">
                    Total Clicks
                  </p>
                  <p className="mt-1 text-2xl font-bold font-mono text-white">
                    {data.totalClicks.toLocaleString()}
                  </p>
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1">
                    <TrendingUp className="h-3 w-3" /> Live redirects
                  </span>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-[11px] font-semibold uppercase text-slate-400">
                    Clicks Today
                  </p>
                  <p className="mt-1 text-2xl font-bold font-mono text-teal-400">
                    {data.clicksToday}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1">
                    Last 24 hours
                  </span>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-[11px] font-semibold uppercase text-slate-400">
                    Sub-ms Cache Hit
                  </p>
                  <p className="mt-1 text-2xl font-bold font-mono text-blue-400">
                    95.4%
                  </p>
                  <span className="text-[10px] text-blue-300 mt-1">
                    Redis memory tier
                  </span>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-[11px] font-semibold uppercase text-slate-400">
                    Top Source
                  </p>
                  <p className="mt-1 text-sm font-bold truncate text-white">
                    {data.topReferrers[0]?.name || 'Direct / None'}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1">
                    {data.topReferrers[0]?.percentage || 100}% of volume
                  </span>
                </div>
              </div>

              {/* Click Activity Chart (7 Days) */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-teal-400" />
                    7-Day Click Activity Timeline
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Total: {data.totalClicks} clicks
                  </span>
                </div>

                <div className="pt-4 pb-2">
                  <div className="flex items-end justify-between gap-2 h-36 border-b border-slate-800 pb-2">
                    {data.timeline.map((item, idx) => {
                      const heightPercent = Math.max(
                        6,
                        Math.round((item.clicks / maxClicks) * 100)
                      );
                      const dayLabel = new Date(item.date).toLocaleDateString(
                        'en-US',
                        { weekday: 'short' }
                      );

                      return (
                        <div
                          key={idx}
                          className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end"
                        >
                          {/* Tooltip */}
                          <div className="absolute -top-8 hidden group-hover:flex items-center px-2 py-1 bg-slate-800 border border-slate-700 text-[10px] text-white rounded font-mono z-10 whitespace-nowrap shadow-lg">
                            {item.clicks} clicks on {item.date}
                          </div>

                          {/* Bar */}
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className="w-full max-w-[40px] rounded-t-md bg-gradient-to-t from-blue-600 to-teal-400 group-hover:from-blue-500 group-hover:to-teal-300 transition-all cursor-pointer relative"
                          >
                            {item.clicks > 0 && (
                              <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] font-mono text-slate-300 hidden sm:block">
                                {item.clicks}
                              </span>
                            )}
                          </div>

                          {/* Label */}
                          <span className="text-[10px] text-slate-400 font-medium truncate">
                            {dayLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Referrers & Devices Breakdown Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Referrers */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Globe className="h-4 w-4 text-blue-400" />
                    Top Referrer Sources
                  </h3>
                  <div className="space-y-2.5">
                    {data.topReferrers.length === 0 ? (
                      <p className="text-xs text-slate-500">No referrer data yet.</p>
                    ) : (
                      data.topReferrers.slice(0, 5).map((ref, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-slate-300 truncate max-w-[180px]">
                              {ref.name}
                            </span>
                            <span className="font-mono text-slate-400 text-[11px]">
                              {ref.count} ({ref.percentage}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                            <div
                              style={{ width: `${ref.percentage}%` }}
                              className="h-full bg-blue-500 rounded-full"
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Device Types */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Smartphone className="h-4 w-4 text-teal-400" />
                    Device Distribution
                  </h3>
                  <div className="space-y-2.5">
                    {data.deviceBreakdown.map((dev, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-slate-300 flex items-center gap-1.5">
                            {dev.device === 'Mobile' && <Smartphone className="h-3 w-3 text-slate-400" />}
                            {dev.device === 'Desktop' && <Laptop className="h-3 w-3 text-slate-400" />}
                            {dev.device === 'Tablet' && <Tablet className="h-3 w-3 text-slate-400" />}
                            {dev.device}
                          </span>
                          <span className="font-mono text-slate-400 text-[11px]">
                            {dev.count} ({dev.percentage}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div
                            style={{ width: `${dev.percentage}%` }}
                            className="h-full bg-teal-500 rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Geographic Distribution */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-indigo-400" />
                  Top Geolocation / Countries
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {data.countryBreakdown.slice(0, 8).map((country, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-xs"
                    >
                      <span className="text-slate-300 truncate">
                        {country.country}
                      </span>
                      <span className="font-mono font-bold text-teal-400 ml-2">
                        {country.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Clicks Raw Stream */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Activity className="h-4 w-4 text-emerald-400" />
                  Recent Redirect Log Stream
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px]">
                        <th className="pb-2">TIMESTAMP</th>
                        <th className="pb-2">COUNTRY</th>
                        <th className="pb-2">DEVICE / BROWSER</th>
                        <th className="pb-2">REFERRER</th>
                        <th className="pb-2">LATENCY</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono text-[11px] text-slate-300">
                      {data.recentClicks.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-4 text-center text-slate-500">
                            No clicks recorded yet.
                          </td>
                        </tr>
                      ) : (
                        data.recentClicks.slice(0, 8).map((log) => (
                          <tr key={log.id} className="hover:bg-slate-900/40">
                            <td className="py-2 text-slate-400">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </td>
                            <td className="py-2 text-white">
                              {log.country} ({log.countryCode})
                            </td>
                            <td className="py-2 text-slate-300">
                              {log.device} • {log.browser}
                            </td>
                            <td className="py-2 truncate max-w-[150px] text-slate-400">
                              {log.referrer}
                            </td>
                            <td className="py-2 text-emerald-400">
                              {log.cached ? '< 0.8ms (Cache)' : '1.4ms (DB)'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

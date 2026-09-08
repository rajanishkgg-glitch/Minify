import React, { useState } from 'react';
import {
  X,
  Layers3,
  Sparkles,
  Download,
  Copy,
  Check,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { ShortLink } from '../types';

interface BulkShortenModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLinksCreated: (newLinks: ShortLink[]) => void;
}

export const BulkShortenModal: React.FC<BulkShortenModalProps> = ({
  isOpen,
  onClose,
  onLinksCreated,
}) => {
  const [urlsText, setUrlsText] = useState('');
  const [domain, setDomain] = useState('minify.link');
  const [batchTag, setBatchTag] = useState('BulkCampaign');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ShortLink[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleProcessBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = urlsText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) {
      setError('Please paste at least one URL to shorten.');
      return;
    }

    if (lines.length > 50) {
      setError('Bulk shortener is capped at 50 URLs per batch.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/bulk-shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          urls: lines,
          domain,
          tags: [batchTag.trim() || 'Bulk'],
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to process bulk URLs');

      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const normalizedResults = Array.isArray(data.data)
        ? data.data.map((l: any) => ({
            ...l,
            shortUrl: origin ? `${origin}/${l.code}` : l.shortUrl,
          }))
        : [];

      setResults(normalizedResults);
      onLinksCreated(normalizedResults);
    } catch (err: any) {
      setError(err.message || 'Error processing batch.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopySingle = (shortUrl: string, idx: number) => {
    navigator.clipboard.writeText(shortUrl);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCopyAll = () => {
    const all = results.map((r) => r.shortUrl).join('\n');
    navigator.clipboard.writeText(all);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleExportCsv = () => {
    const headers = ['Original URL', 'Minified Short URL', 'Short Code'];
    const rows = results.map((r) => [
      `"${r.originalUrl.replace(/"/g, '""')}"`,
      r.shortUrl,
      r.code,
    ]);

    const csv =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const uri = encodeURI(csv);
    const a = document.createElement('a');
    a.href = uri;
    a.download = `minify_bulk_${batchTag}_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl shadow-slate-950 my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 p-5 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Layers3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Bulk URL Shortener
              </h2>
              <p className="text-xs text-slate-400">
                Shorten up to 50 URLs in one atomic Base62 batch
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
            id="close-bulk-modal-btn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {results.length === 0 ? (
            <form onSubmit={handleProcessBulk} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-400 mb-1.5">
                  Paste Long URLs (One link per line, max 50)
                </label>
                <textarea
                  rows={6}
                  value={urlsText}
                  onChange={(e) => setUrlsText(e.target.value)}
                  placeholder={`https://example.com/page-1\nhttps://example.com/product/123\nhttps://github.com/my-repo\nhttps://news.ycombinator.com`}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-xs text-white placeholder-slate-600 focus:border-purple-500 focus:outline-none font-mono"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">
                    Domain
                  </label>
                  <select
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  >
                    <option value="minify.link">minify.link</option>
                    <option value="tinyurl.com">tinyurl.com</option>
                    <option value="mini.fy">mini.fy</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">
                    Batch Tag / Campaign
                  </label>
                  <input
                    type="text"
                    value={batchTag}
                    onChange={(e) => setBatchTag(e.target.value)}
                    placeholder="e.g. EmailBlast_Aug2026"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3 text-xs font-bold text-white shadow-lg shadow-purple-600/30 hover:opacity-95 disabled:opacity-50 transition-all"
                id="process-bulk-btn"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Processing Batch...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Minify All URLs</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                  <CheckCircle2 className="h-4 w-4" />
                  Successfully Shortened {results.length} URLs
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyAll}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
                  >
                    {copiedAll ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied All
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy All Links
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
                  >
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {results.map((res, i) => (
                  <div
                    key={res.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs"
                  >
                    <div className="space-y-0.5 truncate max-w-[75%]">
                      <a
                        href={res.shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono font-bold text-teal-400 hover:underline"
                      >
                        {res.shortUrl}
                      </a>
                      <p className="truncate text-slate-500 font-mono text-[11px]">
                        {res.originalUrl}
                      </p>
                    </div>

                    <button
                      onClick={() => handleCopySingle(res.shortUrl, i)}
                      className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white hover:bg-slate-700"
                    >
                      {copiedIndex === i ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    setResults([]);
                    setUrlsText('');
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white"
                >
                  Shorten Another Batch
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

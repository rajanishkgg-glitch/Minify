import React, { useState } from 'react';
import {
  Search,
  Filter,
  Copy,
  Check,
  QrCode,
  BarChart2,
  ExternalLink,
  Trash2,
  Edit2,
  Lock,
  Clock,
  Tag,
  Download,
  Power,
  Layers,
  ChevronRight,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import { ShortLink, User } from '../types';

interface LinksTableProps {
  links: ShortLink[];
  onRefresh: () => void;
  onOpenAnalytics: (link: ShortLink) => void;
  onOpenQr: (link: ShortLink) => void;
  onDeleteLink: (code: string) => void;
  onToggleActive: (code: string, active: boolean) => void;
  onEditLink: (link: ShortLink) => void;
  currentUser?: User | null;
  onOpenGoogleAuth?: () => void;
}

export const LinksTable: React.FC<LinksTableProps> = ({
  links,
  onRefresh,
  onOpenAnalytics,
  onOpenQr,
  onDeleteLink,
  onToggleActive,
  onEditLink,
  currentUser,
  onOpenGoogleAuth,
}) => {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'mine'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'clicks' | 'alpha'>('recent');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Count user's personal links
  const myLinksCount = currentUser
    ? links.filter((l) => l.userId === currentUser.id || l.userEmail === currentUser.email).length
    : 0;

  // Extract all unique tags
  const allTags = Array.from(
    new Set(links.flatMap((l) => l.tags || []).filter(Boolean))
  );

  // Filter and Sort links
  const filteredLinks = links
    .filter((l) => {
      const q = search.toLowerCase();
      const matchSearch =
        l.code.toLowerCase().includes(q) ||
        l.originalUrl.toLowerCase().includes(q) ||
        l.title.toLowerCase().includes(q) ||
        (l.tags && l.tags.some((t) => t.toLowerCase().includes(q)));

      const matchTag =
        selectedTag === 'all' || (l.tags && l.tags.includes(selectedTag));

      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && l.isActive) ||
        (statusFilter === 'inactive' && !l.isActive);

      const matchOwnership =
        ownershipFilter === 'all' ||
        (ownershipFilter === 'mine' &&
          currentUser &&
          (l.userId === currentUser.id || l.userEmail === currentUser.email));

      return matchSearch && matchTag && matchStatus && matchOwnership;
    })
    .sort((a, b) => {
      if (sortBy === 'clicks') return b.clicks - a.clicks;
      if (sortBy === 'alpha') return a.title.localeCompare(b.title);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const handleCopy = (shortUrl: string, code: string) => {
    navigator.clipboard.writeText(shortUrl);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleExportCsv = () => {
    if (links.length === 0) return;
    const headers = ['Short Code', 'Short URL', 'Original URL', 'Title', 'Clicks', 'Active', 'Created At'];
    const rows = links.map((l) => [
      l.code,
      l.shortUrl,
      `"${l.originalUrl.replace(/"/g, '""')}"`,
      `"${(l.title || '').replace(/"/g, '""')}"`,
      l.clicks,
      l.isActive ? 'Yes' : 'No',
      l.createdAt,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `minify_links_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalClicks = links.reduce((sum, l) => sum + l.clicks, 0);
  const activeCount = links.filter((l) => l.isActive).length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8" id="links-management-section">
      {/* Top summary stats bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Shortened Links
          </p>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-white">
              {links.length}
            </span>
            <span className="text-xs text-emerald-400 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {activeCount} Active
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Link Clicks / Redirects
          </p>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-teal-400">
              {totalClicks.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5 text-teal-400" />
              Real-time
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Sub-Millisecond Cache Latency
          </p>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-blue-400">
              ~0.8ms
            </span>
            <span className="text-xs text-blue-300">Base62 In-Memory</span>
          </div>
        </div>
      </div>

      {/* Control bar: Search, filters, sort & export */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-6 shadow-xl mb-6 space-y-4">
        {/* Ownership switcher: All Links vs My Links */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setOwnershipFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                ownershipFilter === 'all'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              All URLs ({links.length})
            </button>
            <button
              onClick={() => {
                if (!currentUser && onOpenGoogleAuth) {
                  onOpenGoogleAuth();
                } else {
                  setOwnershipFilter('mine');
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                ownershipFilter === 'mine'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.67v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.16z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.26 21.36 7.33 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.97 0 12s.46 3.84 1.26 5.42l4.02-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              <span>My Google Links</span>
              {currentUser && (
                <span className="ml-0.5 rounded-full bg-blue-500/20 px-1.5 py-0.2 text-[10px]">
                  {myLinksCount}
                </span>
              )}
            </button>
          </div>

          {!currentUser && onOpenGoogleAuth && (
            <button
              onClick={onOpenGoogleAuth}
              className="text-[11px] text-blue-400 hover:text-blue-300 underline underline-offset-2 flex items-center gap-1"
            >
              Sign in with Google to claim & sync your personal links &rarr;
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by code, URL, title, or tag..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              id="search-links-input"
            />
          </div>

          {/* Filter options */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e: any) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="inactive">Paused Only</option>
            </select>

            {/* Tag Filter */}
            {allTags.length > 0 && (
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:border-blue-500 focus:outline-none"
              >
                <option value="all">All Tags</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>
                    #{tag}
                  </option>
                ))}
              </select>
            )}

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:border-blue-500 focus:outline-none"
            >
              <option value="recent">Most Recent</option>
              <option value="clicks">Most Clicked</option>
              <option value="alpha">Alphabetical</option>
            </select>

            {/* Export CSV */}
            <button
              onClick={handleExportCsv}
              disabled={links.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white disabled:opacity-50"
              title="Export all links to CSV file"
              id="export-csv-btn"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Links List */}
      {filteredLinks.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-slate-600 mb-3" />
          <h3 className="text-base font-semibold text-white">No Short Links Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            {search || selectedTag !== 'all' || statusFilter !== 'all'
              ? 'Try changing your search filters or clearing the search query.'
              : 'You haven’t created any shortened links yet. Shorten your first link above!'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLinks.map((link) => {
            const isCopied = copiedCode === link.code;
            const isExpired =
              link.expiresAt && new Date(link.expiresAt).getTime() < Date.now();

            return (
              <div
                key={link.id}
                className={`rounded-xl border transition-all p-4 sm:p-5 ${
                  link.isActive && !isExpired
                    ? 'border-slate-800 bg-slate-900/90 hover:border-slate-700'
                    : 'border-slate-800/60 bg-slate-950/60 opacity-70'
                }`}
                id={`link-card-${link.code}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Link Details */}
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-white truncate">
                        {link.title || `Short Link ${link.code}`}
                      </h3>

                      {/* Status badge */}
                      {isExpired ? (
                        <span className="rounded bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-400 border border-rose-500/20">
                          Expired
                        </span>
                      ) : link.isActive ? (
                        <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                          Active
                        </span>
                      ) : (
                        <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-400 border border-amber-500/20">
                          Paused
                        </span>
                      )}

                      {/* Password badge */}
                      {link.hasPassword && (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-400 border border-amber-500/20">
                          <Lock className="h-3 w-3" /> PIN Locked
                        </span>
                      )}

                      {/* UTM badge */}
                      {link.utm && (
                        <span className="rounded bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-400 border border-indigo-500/20">
                          UTM
                        </span>
                      )}

                      {/* Google User Ownership Badge */}
                      {currentUser && (link.userId === currentUser.id || link.userEmail === currentUser.email) ? (
                        <span className="inline-flex items-center gap-1 rounded bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold text-blue-300 border border-blue-500/30">
                          <svg viewBox="0 0 24 24" className="h-2.5 w-2.5 shrink-0">
                            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.67v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.16z"/>
                            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.26 21.36 7.33 24 12 24z"/>
                            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.97 0 12s.46 3.84 1.26 5.42l4.02-3.15z"/>
                            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                          </svg>
                          My Link
                        </span>
                      ) : link.userEmail ? (
                        <span className="text-[10px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700/60">
                          {link.userEmail}
                        </span>
                      ) : null}

                      {/* Tags */}
                      {link.tags &&
                        link.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300 border border-slate-700"
                          >
                            #{t}
                          </span>
                        ))}
                    </div>

                    {/* URLs */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <a
                          href={link.shortUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-sm font-bold text-teal-400 hover:text-teal-300 underline decoration-teal-500/40 underline-offset-2"
                        >
                          {link.shortUrl}
                        </a>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="text-slate-500">Destination:</span>
                        <a
                          href={link.originalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="truncate max-w-md hover:text-slate-200 flex items-center gap-1 font-mono text-[11px]"
                        >
                          {link.originalUrl}
                          <ExternalLink className="h-3 w-3 inline flex-shrink-0" />
                        </a>
                      </div>
                    </div>

                    {/* Metadata: Created & Expiry */}
                    <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1">
                      <span>
                        Created: {new Date(link.createdAt).toLocaleDateString()}
                      </span>
                      {link.expiresAt && (
                        <span className="flex items-center gap-1 text-amber-400/80">
                          <Clock className="h-3 w-3" /> Expires:{' '}
                          {new Date(link.expiresAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions & Metrics */}
                  <div className="flex flex-wrap items-center gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800/80">
                    {/* Clicks counter */}
                    <div className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 text-center min-w-[90px]">
                      <div className="text-xs font-semibold uppercase text-slate-500">
                        Clicks
                      </div>
                      <div className="font-mono text-base font-bold text-white">
                        {link.clicks.toLocaleString()}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5">
                      {/* Copy */}
                      <button
                        onClick={() => handleCopy(link.shortUrl, link.code)}
                        className={`rounded-lg p-2 transition-all ${
                          isCopied
                            ? 'bg-emerald-600 text-white'
                            : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                        }`}
                        title="Copy short URL"
                      >
                        {isCopied ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>

                      {/* QR Code */}
                      <button
                        onClick={() => onOpenQr(link)}
                        className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                        title="Generate QR code"
                      >
                        <QrCode className="h-4 w-4" />
                      </button>

                      {/* Analytics */}
                      <button
                        onClick={() => onOpenAnalytics(link)}
                        className="rounded-lg border border-teal-500/30 bg-teal-500/10 p-2 text-teal-300 hover:bg-teal-500/20 hover:text-teal-200 transition-colors"
                        title="View click statistics & traffic analytics"
                      >
                        <BarChart2 className="h-4 w-4" />
                      </button>

                      {/* Edit */}
                      <button
                        onClick={() => onEditLink(link)}
                        className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                        title="Edit link details"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>

                      {/* Toggle Active */}
                      <button
                        onClick={() => onToggleActive(link.code, !link.isActive)}
                        className={`rounded-lg border p-2 transition-colors ${
                          link.isActive
                            ? 'border-slate-700 bg-slate-800 text-slate-400 hover:text-amber-400'
                            : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                        }`}
                        title={link.isActive ? 'Pause link' : 'Activate link'}
                      >
                        <Power className="h-4 w-4" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => {
                          if (
                            confirm(
                              `Are you sure you want to delete short link '${link.code}'?`
                            )
                          ) {
                            onDeleteLink(link.code);
                          }
                        }}
                        className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                        title="Delete link"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  Link as LinkIcon,
  Copy,
  Check,
  QrCode,
  ExternalLink,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  Tag,
  Share2,
  Zap,
  ArrowRight,
  ShieldCheck,
  BarChart2,
  Trash2,
  Clipboard,
  RefreshCw,
  Globe,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import { ShortLink, ShortenRequest } from '../types';

interface HeroShortenerProps {
  onLinkCreated: (newLink: ShortLink) => void;
  onOpenAnalytics: (link: ShortLink) => void;
  onOpenQr: (link: ShortLink) => void;
}

export const HeroShortener: React.FC<HeroShortenerProps> = ({
  onLinkCreated,
  onOpenAnalytics,
  onOpenQr,
}) => {
  const [url, setUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [domain, setDomain] = useState('minify.link');
  const [title, setTitle] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [password, setPassword] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeTab, setActiveTab] = useState<'options' | 'utm'>('options');

  // UTM parameters state
  const [utmSource, setUtmSource] = useState('');
  const [utmMedium, setUtmMedium] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');
  const [utmTerm, setUtmTerm] = useState('');
  const [utmContent, setUtmContent] = useState('');

  // Status & created link
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdLink, setCreatedLink] = useState<ShortLink | null>(null);
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  // Quick expiration presets
  const handleSetPresetExpiry = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    // Format to datetime-local input YYYY-MM-DDTHH:mm
    const iso = d.toISOString().slice(0, 16);
    setExpiresAt(iso);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text);
        setError(null);
      }
    } catch {
      // Ignore if clipboard permission denied
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('Please enter a destination URL to shorten.');
      return;
    }

    setLoading(true);
    setError(null);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const hasUtm = utmSource || utmMedium || utmCampaign || utmTerm || utmContent;
    const utm = hasUtm
      ? {
          source: utmSource.trim() || undefined,
          medium: utmMedium.trim() || undefined,
          campaign: utmCampaign.trim() || undefined,
          term: utmTerm.trim() || undefined,
          content: utmContent.trim() || undefined,
        }
      : undefined;

    const payload: ShortenRequest = {
      url: url.trim(),
      customAlias: customAlias.trim() || undefined,
      domain,
      title: title.trim() || undefined,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      password: password.trim() || undefined,
      tags: tags.length > 0 ? tags : undefined,
      utm,
    };

    try {
      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to shorten URL');
      }

      setCreatedLink(data.data);
      onLinkCreated(data.data);

      // Trigger QR code generation
      const qrCodeUrl = await QRCode.toDataURL(data.data.shortUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      });
      setQrDataUrl(qrCodeUrl);

      // Trigger celebratory confetti
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#2563eb', '#14b8a6', '#38bdf8', '#6366f1'],
        });
      } catch {
        // Safe if confetti fails
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while shortening.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setUrl('');
    setCustomAlias('');
    setTitle('');
    setExpiresAt('');
    setPassword('');
    setTagsInput('');
    setUtmSource('');
    setUtmMedium('');
    setUtmCampaign('');
    setUtmTerm('');
    setUtmContent('');
    setCreatedLink(null);
    setQrDataUrl(null);
    setError(null);
  };

  return (
    <div className="relative pt-6 pb-12 sm:pt-10 sm:pb-16 overflow-hidden">
      {/* Background glowing gradients */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-r from-blue-600/20 via-teal-500/15 to-indigo-600/20 blur-3xl opacity-60 rounded-full" />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Hero Copy */}
        <div className="text-center space-y-4 mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-medium text-blue-300 backdrop-blur-sm">
            <Zap className="h-3.5 w-3.5 text-teal-400" />
            <span>High-Speed URL Shortener & Base62 Link Management</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Shorten, customize, and{' '}
            <span className="bg-gradient-to-r from-blue-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
              track your links
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-sm sm:text-base text-slate-300">
            A high-performance TinyURL replica. Create memorable short URLs, dynamic QR
            codes, and deep analytics powered by sub-millisecond in-memory caching.
          </p>
        </div>

        {/* Shortener Container Card */}
        <div className="rounded-2xl border border-slate-700/80 bg-slate-900/90 p-5 sm:p-8 shadow-2xl shadow-slate-950/80 backdrop-blur-xl transition-all">
          {!createdLink ? (
            <form onSubmit={handleSubmit} className="space-y-5" id="shorten-form">
              {/* Primary URL Input Box */}
              <div>
                <label
                  htmlFor="url-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
                >
                  Enter Your Long Web Link
                </label>
                <div className="relative flex items-center">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                    <LinkIcon className="h-5 w-5 text-blue-400" />
                  </div>
                  <input
                    type="url"
                    id="url-input"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com/very-long-url-with-parameters?query=123"
                    required
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 py-3.5 pl-12 pr-28 text-sm text-white placeholder-slate-500 shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono"
                  />
                  <div className="absolute right-2.5 flex items-center gap-1.5">
                    {url && (
                      <button
                        type="button"
                        onClick={() => setUrl('')}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                        title="Clear input"
                        id="clear-url-btn"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handlePaste}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/90 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
                      id="paste-url-btn"
                    >
                      <Clipboard className="h-3.5 w-3.5" />
                      Paste
                    </button>
                  </div>
                </div>
              </div>

              {/* Toggle Advanced Customization */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 text-xs font-semibold text-teal-400 hover:text-teal-300 transition-colors focus:outline-none"
                  id="toggle-advanced-btn"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>
                    {showAdvanced ? 'Hide Customization & Alias' : 'Customize Link, Domain & Alias'}
                  </span>
                  {showAdvanced ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              {/* Advanced Options Accordion */}
              {showAdvanced && (
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 sm:p-5 space-y-4 animate-in fade-in duration-200">
                  {/* Tabs */}
                  <div className="flex border-b border-slate-800 pb-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('options')}
                      className={`text-xs font-semibold pb-1 border-b-2 transition-all ${
                        activeTab === 'options'
                          ? 'border-teal-400 text-teal-300'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Domain & Alias
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('utm')}
                      className={`text-xs font-semibold pb-1 border-b-2 transition-all ${
                        activeTab === 'utm'
                          ? 'border-teal-400 text-teal-300'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      UTM Tracking Parameters
                    </button>
                  </div>

                  {activeTab === 'options' ? (
                    <div className="space-y-4">
                      {/* Domain & Custom Alias */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-4">
                          <label
                            htmlFor="domain-select"
                            className="block text-[11px] font-semibold uppercase text-slate-400 mb-1"
                          >
                            Domain
                          </label>
                          <div className="relative">
                            <select
                              id="domain-select"
                              value={domain}
                              onChange={(e) => setDomain(e.target.value)}
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-3 pr-8 text-xs text-white focus:border-blue-500 focus:outline-none"
                            >
                              <option value="minify.link">minify.link</option>
                              <option value="tinyurl.com">tinyurl.com</option>
                              <option value="mini.fy">mini.fy</option>
                              <option value="m.link">m.link</option>
                            </select>
                          </div>
                        </div>

                        <div className="sm:col-span-8">
                          <label
                            htmlFor="alias-input"
                            className="block text-[11px] font-semibold uppercase text-slate-400 mb-1"
                          >
                            Custom Alias (Optional)
                          </label>
                          <div className="flex rounded-lg border border-slate-700 bg-slate-900 overflow-hidden focus-within:border-blue-500">
                            <span className="inline-flex items-center px-3 text-xs text-slate-500 bg-slate-950/60 border-r border-slate-800 font-mono select-none">
                              {domain}/
                            </span>
                            <input
                              type="text"
                              id="alias-input"
                              value={customAlias}
                              onChange={(e) =>
                                setCustomAlias(
                                  e.target.value.replace(/[^a-zA-Z0-9_-]/g, '')
                                )
                              }
                              placeholder="e.g. spring-sale-2026"
                              className="w-full bg-transparent px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none font-mono"
                            />
                          </div>
                          <p className="text-[10px] text-slate-500 mt-1">
                            Leave blank for automatic collision-proof Base62 code
                          </p>
                        </div>
                      </div>

                      {/* Title & Tags */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="title-input"
                            className="block text-[11px] font-semibold uppercase text-slate-400 mb-1"
                          >
                            Link Title (For your dashboard)
                          </label>
                          <input
                            type="text"
                            id="title-input"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Product Launch Video"
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-blue-500 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="tags-input"
                            className="block text-[11px] font-semibold uppercase text-slate-400 mb-1"
                          >
                            Tags (Comma separated)
                          </label>
                          <div className="relative flex items-center">
                            <Tag className="absolute left-2.5 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
                            <input
                              type="text"
                              id="tags-input"
                              value={tagsInput}
                              onChange={(e) => setTagsInput(e.target.value)}
                              placeholder="Marketing, Social, Q3"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-8 pr-3 text-xs text-white placeholder-slate-600 focus:border-blue-500 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Expiration & Password Protection */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label
                              htmlFor="expires-input"
                              className="block text-[11px] font-semibold uppercase text-slate-400"
                            >
                              Expiration Date
                            </label>
                            <div className="flex gap-1 text-[10px]">
                              <button
                                type="button"
                                onClick={() => handleSetPresetExpiry(1)}
                                className="text-slate-400 hover:text-teal-300"
                              >
                                +24h
                              </button>
                              <span className="text-slate-600">|</span>
                              <button
                                type="button"
                                onClick={() => handleSetPresetExpiry(7)}
                                className="text-slate-400 hover:text-teal-300"
                              >
                                +7d
                              </button>
                              <span className="text-slate-600">|</span>
                              <button
                                type="button"
                                onClick={() => handleSetPresetExpiry(30)}
                                className="text-slate-400 hover:text-teal-300"
                              >
                                +30d
                              </button>
                            </div>
                          </div>
                          <div className="relative flex items-center">
                            <Clock className="absolute left-2.5 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
                            <input
                              type="datetime-local"
                              id="expires-input"
                              value={expiresAt}
                              onChange={(e) => setExpiresAt(e.target.value)}
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-8 pr-3 text-xs text-white focus:border-blue-500 focus:outline-none scheme-dark"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="password-input"
                            className="block text-[11px] font-semibold uppercase text-slate-400 mb-1"
                          >
                            Password / Passcode (Optional)
                          </label>
                          <div className="relative flex items-center">
                            <Lock className="absolute left-2.5 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
                            <input
                              type="text"
                              id="password-input"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Set a 4-8 digit passcode"
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-8 pr-3 text-xs text-white placeholder-slate-600 focus:border-blue-500 focus:outline-none font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* UTM Builder */
                    <div className="space-y-3">
                      <p className="text-xs text-slate-400">
                        Automatically tag campaign analytics parameters onto your destination link.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label
                            htmlFor="utm-source"
                            className="block text-[10px] font-semibold text-slate-400 mb-1"
                          >
                            UTM Source (e.g. twitter, newsletter)
                          </label>
                          <input
                            type="text"
                            id="utm-source"
                            value={utmSource}
                            onChange={(e) => setUtmSource(e.target.value)}
                            placeholder="google, twitter"
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder-slate-600"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="utm-medium"
                            className="block text-[10px] font-semibold text-slate-400 mb-1"
                          >
                            UTM Medium (e.g. cpc, email, banner)
                          </label>
                          <input
                            type="text"
                            id="utm-medium"
                            value={utmMedium}
                            onChange={(e) => setUtmMedium(e.target.value)}
                            placeholder="cpc, social"
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder-slate-600"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="utm-campaign"
                            className="block text-[10px] font-semibold text-slate-400 mb-1"
                          >
                            UTM Campaign (e.g. summer_promo)
                          </label>
                          <input
                            type="text"
                            id="utm-campaign"
                            value={utmCampaign}
                            onChange={(e) => setUtmCampaign(e.target.value)}
                            placeholder="summer_sale"
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder-slate-600"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Error Notice */}
              {error && (
                <div
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300 animate-in fade-in"
                  id="shorten-error"
                >
                  <p className="font-medium">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 via-teal-500 to-blue-600 py-3.5 px-6 text-sm font-bold text-white shadow-xl shadow-blue-600/30 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50 transition-all flex items-center justify-center gap-2 group"
                  id="shorten-submit-btn"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Generating Base62 Short URL...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-teal-200 group-hover:rotate-12 transition-transform" />
                      <span>Minify URL Now</span>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* Result Card */
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300" id="result-card">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                    <Check className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Your Shortened URL is Ready!
                    </h2>
                    <p className="text-xs text-slate-400">
                      Generated via Base62 encoding ({createdLink.code})
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleReset}
                  className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
                  id="shorten-another-btn"
                >
                  Shorten Another
                </button>
              </div>

              {/* Short Link Output Box */}
              <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
                      Minified Short URL
                    </span>
                    <div className="flex items-center gap-2">
                      <a
                        href={createdLink.shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-lg sm:text-xl font-mono font-bold text-white hover:text-teal-300 transition-colors underline decoration-blue-500/50 decoration-2 underline-offset-4 break-all"
                        id="short-url-link"
                      >
                        {createdLink.shortUrl}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(createdLink.shortUrl)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold transition-all shadow-md ${
                        copied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-600/30'
                      }`}
                      id="copy-short-url-btn"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" /> Copy Link
                        </>
                      )}
                    </button>

                    <a
                      href={createdLink.shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
                      id="test-redirect-btn"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Test Redirect
                    </a>
                  </div>
                </div>

                {/* Original Destination Link */}
                <div className="mt-4 pt-3 border-t border-blue-500/20 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2 truncate max-w-[80%]">
                    <span className="text-slate-500">Destination:</span>
                    <span className="truncate font-mono text-slate-300">
                      {createdLink.originalUrl}
                    </span>
                  </div>
                  {createdLink.hasPassword && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-medium text-amber-300 border border-amber-500/30">
                      <Lock className="h-3 w-3" /> Password Protected
                    </span>
                  )}
                </div>
              </div>

              {/* Action Toolbar: QR Code, Social Share & Analytics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* QR Code Trigger Card */}
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <div className="flex items-center gap-3">
                    {qrDataUrl && (
                      <img
                        src={qrDataUrl}
                        alt="QR Code"
                        className="h-10 w-10 rounded-md bg-white p-0.5"
                      />
                    )}
                    <div>
                      <p className="text-xs font-semibold text-white">QR Code</p>
                      <p className="text-[10px] text-slate-400">Scan on mobile</p>
                    </div>
                  </div>
                  <button
                    onClick={() => onOpenQr(createdLink)}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-700"
                    id="open-qr-btn"
                  >
                    Customize QR
                  </button>
                </div>

                {/* Analytics Quick Link */}
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-500/20 text-teal-400">
                      <BarChart2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">Live Analytics</p>
                      <p className="text-[10px] text-slate-400">0 Clicks (Tracked)</p>
                    </div>
                  </div>
                  <button
                    onClick={() => onOpenAnalytics(createdLink)}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-700"
                    id="open-analytics-btn"
                  >
                    View Stats
                  </button>
                </div>

                {/* Safety & Preview Mode */}
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">Safe Preview (+)</p>
                      <p className="text-[10px] text-slate-400">Inspect before redirect</p>
                    </div>
                  </div>
                  <a
                    href={`/?previewCode=${encodeURIComponent(createdLink.code)}`}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-700 text-center"
                    id="preview-link-btn"
                  >
                    Inspect Link
                  </a>
                </div>
              </div>

              {/* Social Share Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <span className="text-xs text-slate-400 mr-2 flex items-center gap-1">
                  <Share2 className="h-3.5 w-3.5" /> Share link:
                </span>

                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                    `Check out this link: ${createdLink.shortUrl}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  X (Twitter)
                </a>

                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                    createdLink.shortUrl
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  WhatsApp
                </a>

                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                    createdLink.shortUrl
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  LinkedIn
                </a>

                <button
                  onClick={() => {
                    const md = `[${createdLink.title}](${createdLink.shortUrl})`;
                    navigator.clipboard.writeText(md);
                    alert('Markdown link copied to clipboard!');
                  }}
                  className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  Markdown
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

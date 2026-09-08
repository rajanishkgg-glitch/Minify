import React, { useState } from 'react';
import {
  Send,
  Globe,
  Edit2,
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
  BarChart2,
  Trash2,
  Clipboard,
  RefreshCw,
  AlertCircle,
  Download,
  CheckCircle2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import { ShortLink, ShortenRequest, User } from '../types';

interface HeroShortenerProps {
  onLinkCreated: (newLink: ShortLink) => void;
  onOpenAnalytics: (link: ShortLink) => void;
  onOpenQr: (link: ShortLink) => void;
  currentUser?: User | null;
  onOpenGoogleAuth?: () => void;
  onOpenPricing?: () => void;
  recentLinks?: ShortLink[];
}

export const HeroShortener: React.FC<HeroShortenerProps> = ({
  onLinkCreated,
  onOpenAnalytics,
  onOpenQr,
  currentUser,
  onOpenGoogleAuth,
  onOpenPricing,
  recentLinks = [],
}) => {
  const [cardTab, setCardTab] = useState<'shorten' | 'qrcode'>('shorten');
  const [url, setUrl] = useState('');
  const [domain, setDomain] = useState('tinyurl.com');
  const [customAlias, setCustomAlias] = useState('');
  const [title, setTitle] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [password, setPassword] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [advancedTab, setAdvancedTab] = useState<'options' | 'utm'>('options');

  // UTM parameters
  const [utmSource, setUtmSource] = useState('');
  const [utmMedium, setUtmMedium] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');
  const [utmTerm, setUtmTerm] = useState('');
  const [utmContent, setUtmContent] = useState('');

  // Standalone QR tab state
  const [qrInputUrl, setQrInputUrl] = useState('');
  const [standaloneQrUrl, setStandaloneQrUrl] = useState<string | null>(null);

  // Status & created link
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdLink, setCreatedLink] = useState<ShortLink | null>(null);
  const [copied, setCopied] = useState(false);
  const [recentCopiedId, setRecentCopiedId] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const handleSetPresetExpiry = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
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
      // Ignore if permission denied
    }
  };

  const handleGenerateStandaloneQr = async (targetUrl: string) => {
    if (!targetUrl.trim()) return;
    try {
      const qr = await QRCode.toDataURL(targetUrl.trim(), {
        width: 320,
        margin: 2,
        color: { dark: '#002033', light: '#ffffff' },
      });
      setStandaloneQrUrl(qr);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('Please enter a destination URL to shorten.');
      return;
    }

    if (customAlias.trim() && customAlias.trim().length < 5) {
      setError('Custom alias must be at least 5 characters long.');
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

      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const resolvedShortUrl = origin ? `${origin}/${data.data.code}` : data.data.shortUrl;
      const normalizedLink = {
        ...data.data,
        shortUrl: resolvedShortUrl,
      };

      setCreatedLink(normalizedLink);
      onLinkCreated(normalizedLink);

      // Generate QR
      const qrCodeUrl = await QRCode.toDataURL(resolvedShortUrl, {
        width: 300,
        margin: 2,
        color: { dark: '#002033', light: '#ffffff' },
      });
      setQrDataUrl(qrCodeUrl);

      // Confetti
      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#00828a', '#198754', '#002033', '#38bdf8'],
        });
      } catch {
        // Ignore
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
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyRecent = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setRecentCopiedId(id);
    setTimeout(() => setRecentCopiedId(null), 2000);
  };

  return (
    <section className="relative w-full bg-[#002033] text-white pt-10 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Top 2-column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Hero Text & Call to Actions */}
          <div className="lg:col-span-6 space-y-6 pt-2">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
              URL Shortener, Branded<br className="hidden sm:inline" /> Short Links & Analytics
            </h1>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenPricing}
                className="rounded-md bg-white hover:bg-slate-100 text-slate-900 font-bold px-6 py-2.5 text-sm shadow-sm transition-colors"
                id="hero-view-plans-btn"
              >
                View Plans
              </button>

              <button
                type="button"
                onClick={onOpenGoogleAuth}
                className="rounded-md bg-[#00828a] hover:bg-[#00929b] text-white font-bold px-6 py-2.5 text-sm shadow-sm transition-colors"
                id="hero-create-account-btn"
              >
                Create Free Account
              </button>
            </div>
          </div>

          {/* Right Column: Iconic TinyURL Card with Tab Header */}
          <div className="lg:col-span-6">
            <div className="w-full max-w-lg mx-auto lg:ml-auto">
              {/* Header Tabs */}
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => setCardTab('shorten')}
                  className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-t-lg transition-all ${
                    cardTab === 'shorten'
                      ? 'bg-white text-[#002033] shadow-sm z-10'
                      : 'bg-[#007a87] text-white hover:bg-[#006f7b]'
                  }`}
                  id="tab-shorten-link"
                >
                  <Send className="h-4 w-4 rotate-45" />
                  <span>Shorten a Link</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCardTab('qrcode')}
                  className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-t-lg transition-all ${
                    cardTab === 'qrcode'
                      ? 'bg-white text-[#002033] shadow-sm z-10'
                      : 'bg-[#007a87] text-white hover:bg-[#006f7b]'
                  }`}
                  id="tab-generate-qr"
                >
                  <QrCode className="h-4 w-4" />
                  <span>Generate QR Code</span>
                </button>
              </div>

              {/* Main Card Body */}
              <div className="bg-white text-slate-900 p-6 sm:p-7 rounded-b-xl rounded-tr-xl shadow-2xl space-y-5">
                {cardTab === 'shorten' ? (
                  !createdLink ? (
                    <form onSubmit={handleSubmit} className="space-y-4" id="shorten-form">
                      {/* Long URL Input */}
                      <div>
                        <label
                          htmlFor="url-input"
                          className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-1.5"
                        >
                          <Send className="h-3.5 w-3.5 text-slate-600 rotate-45" />
                          <span>Long URL</span>
                          <span className="text-red-500">*</span>
                        </label>
                        <div className="relative flex items-center">
                          <input
                            type="url"
                            id="url-input"
                            value={url}
                            onChange={(e) => {
                              setUrl(e.target.value);
                              setError(null);
                            }}
                            placeholder="Paste long URL here"
                            required
                            className="w-full rounded-md border border-slate-300 bg-white py-2.5 px-3 pr-20 text-sm text-slate-900 placeholder-slate-400 focus:border-[#00828a] focus:outline-none focus:ring-1 focus:ring-[#00828a]"
                          />
                          <div className="absolute right-2 flex items-center gap-1">
                            {url && (
                              <button
                                type="button"
                                onClick={() => setUrl('')}
                                className="p-1 text-slate-400 hover:text-slate-700"
                                title="Clear"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={handlePaste}
                              className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                              title="Paste from clipboard"
                            >
                              Paste
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Domain and Alias Row */}
                      <div className="grid grid-cols-12 gap-2.5 items-start">
                        {/* Domain Dropdown */}
                        <div className="col-span-5">
                          <label
                            htmlFor="domain-select"
                            className="flex items-center gap-1 text-xs font-bold text-slate-800 mb-1.5"
                          >
                            <Globe className="h-3.5 w-3.5 text-slate-600" />
                            <span>Domain</span>
                          </label>
                          <select
                            id="domain-select"
                            value={domain}
                            onChange={(e) => setDomain(e.target.value)}
                            className="w-full rounded-md border border-slate-300 bg-white py-2 px-2.5 text-xs text-slate-800 focus:border-[#00828a] focus:outline-none focus:ring-1 focus:ring-[#00828a]"
                          >
                            <option value="tinyurl.com">tinyurl.com</option>
                            <option value="minify.link">minify.link</option>
                            <option value="mini.fy">mini.fy</option>
                            <option value="m.link">m.link</option>
                          </select>
                        </div>

                        {/* Slash separator */}
                        <div className="col-span-1 flex justify-center items-center pt-7 text-slate-400 font-bold text-lg">
                          /
                        </div>

                        {/* Alias input */}
                        <div className="col-span-6">
                          <label
                            htmlFor="alias-input"
                            className="flex items-center gap-1 text-xs font-bold text-slate-800 mb-1.5"
                          >
                            <Edit2 className="h-3.5 w-3.5 text-slate-600" />
                            <span>Alias (optional)</span>
                          </label>
                          <input
                            type="text"
                            id="alias-input"
                            value={customAlias}
                            onChange={(e) =>
                              setCustomAlias(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))
                            }
                            placeholder="Add alias here"
                            className="w-full rounded-md border border-slate-300 bg-white py-2 px-2.5 text-xs text-slate-800 placeholder-slate-400 focus:border-[#00828a] focus:outline-none focus:ring-1 focus:ring-[#00828a]"
                          />
                          <p className="text-[10px] text-slate-500 mt-1">
                            Must be at least 5 characters
                          </p>
                        </div>
                      </div>

                      {/* Advanced Options Accordion */}
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setShowAdvanced(!showAdvanced)}
                          className="flex items-center gap-1.5 text-xs font-semibold text-[#00828a] hover:text-[#006b72] focus:outline-none"
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          <span>
                            {showAdvanced
                              ? 'Hide Advanced Link Controls'
                              : 'Advanced: Password, Expiration & UTM'}
                          </span>
                          {showAdvanced ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>

                        {showAdvanced && (
                          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label
                                  htmlFor="password-input"
                                  className="block text-[11px] font-bold text-slate-700 mb-1"
                                >
                                  PIN Passcode Protection
                                </label>
                                <div className="relative flex items-center">
                                  <Lock className="absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                                  <input
                                    type="text"
                                    id="password-input"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="e.g. 1234"
                                    className="w-full rounded border border-slate-300 bg-white py-1.5 pl-8 pr-2 text-xs text-slate-800 focus:border-[#00828a] focus:outline-none"
                                  />
                                </div>
                              </div>

                              <div>
                                <label
                                  htmlFor="expires-input"
                                  className="block text-[11px] font-bold text-slate-700 mb-1"
                                >
                                  Expiration Date
                                </label>
                                <div className="relative flex items-center">
                                  <Clock className="absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                                  <input
                                    type="datetime-local"
                                    id="expires-input"
                                    value={expiresAt}
                                    onChange={(e) => setExpiresAt(e.target.value)}
                                    className="w-full rounded border border-slate-300 bg-white py-1.5 pl-8 pr-2 text-xs text-slate-800 focus:border-[#00828a] focus:outline-none"
                                  />
                                </div>
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="title-input"
                                className="block text-[11px] font-bold text-slate-700 mb-1"
                              >
                                Link Title / Note
                              </label>
                              <input
                                type="text"
                                id="title-input"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Campaign, project, or personal note"
                                className="w-full rounded border border-slate-300 bg-white py-1.5 px-2.5 text-xs text-slate-800 focus:border-[#00828a] focus:outline-none"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Error Banner */}
                      {error && (
                        <div className="rounded-md border border-red-200 bg-red-50 p-2.5 text-xs text-red-700 flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                          <span>{error}</span>
                        </div>
                      )}

                      {/* Vibrant Green "Shorten Link" Button */}
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-md bg-[#198754] hover:bg-[#157347] py-3.5 px-6 text-base font-extrabold text-white shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                        id="shorten-submit-btn"
                      >
                        {loading ? (
                          <>
                            <RefreshCw className="h-4 w-4 animate-spin" />
                            <span>Shortening Link...</span>
                          </>
                        ) : (
                          <span>Shorten Link</span>
                        )}
                      </button>

                      {/* Disclaimer text */}
                      <p className="text-[11px] text-slate-500 text-center leading-relaxed">
                        By clicking Shorten Link, you agree with our{' '}
                        <span className="text-[#00828a] underline cursor-pointer">
                          Terms of Service
                        </span>
                        ,{' '}
                        <span className="text-[#00828a] underline cursor-pointer">
                          Privacy Policy
                        </span>
                        , and{' '}
                        <span className="text-[#00828a] underline cursor-pointer">
                          Use of Cookies
                        </span>
                        .
                      </p>
                    </form>
                  ) : (
                    /* Created Link View */
                    <div className="space-y-5 animate-in fade-in">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          <h3 className="text-base font-extrabold text-slate-900">
                            Your Shortened URL is Ready!
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setCreatedLink(null);
                            setUrl('');
                            setCustomAlias('');
                          }}
                          className="text-xs font-semibold text-[#00828a] hover:underline"
                        >
                          Shorten Another
                        </button>
                      </div>

                      {/* Short Link Display Field */}
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-center justify-between gap-3">
                        <div className="truncate font-mono font-bold text-sm text-[#002033]">
                          {createdLink.shortUrl}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(createdLink.shortUrl)}
                          className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition-all ${
                            copied
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#198754] hover:bg-[#157347] text-white shadow-sm'
                          }`}
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Link</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Original URL Preview */}
                      <div className="text-xs text-slate-600 truncate">
                        <strong className="text-slate-800">Redirects to:</strong>{' '}
                        {createdLink.originalUrl}
                      </div>

                      {/* Action buttons: Test Redirect, QR, Analytics */}
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <a
                          href={createdLink.shortUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-md border border-slate-300 bg-white hover:bg-slate-50 py-2 px-2 text-center text-xs font-bold text-slate-800 flex items-center justify-center gap-1 transition-colors"
                        >
                          <span>Test URL</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>

                        <button
                          type="button"
                          onClick={() => onOpenQr(createdLink)}
                          className="rounded-md border border-slate-300 bg-white hover:bg-slate-50 py-2 px-2 text-center text-xs font-bold text-slate-800 flex items-center justify-center gap-1 transition-colors"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          <span>QR Code</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenAnalytics(createdLink)}
                          className="rounded-md border border-slate-300 bg-white hover:bg-slate-50 py-2 px-2 text-center text-xs font-bold text-slate-800 flex items-center justify-center gap-1 transition-colors"
                        >
                          <BarChart2 className="h-3.5 w-3.5" />
                          <span>Analytics</span>
                        </button>
                      </div>

                      {/* Inline QR Preview if generated */}
                      {qrDataUrl && (
                        <div className="flex items-center justify-center pt-2">
                          <img
                            src={qrDataUrl}
                            alt="QR Code"
                            className="h-28 w-28 rounded border border-slate-200 p-1"
                          />
                        </div>
                      )}
                    </div>
                  )
                ) : (
                  /* Standalone QR Code Generator Tab */
                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="qr-url-input"
                        className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-1.5"
                      >
                        <QrCode className="h-3.5 w-3.5 text-slate-600" />
                        <span>Target URL for QR Code</span>
                        <span className="text-red-500">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          id="qr-url-input"
                          value={qrInputUrl}
                          onChange={(e) => setQrInputUrl(e.target.value)}
                          placeholder="https://example.com"
                          className="w-full rounded-md border border-slate-300 bg-white py-2.5 px-3 text-sm text-slate-900 focus:border-[#00828a] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleGenerateStandaloneQr(qrInputUrl)}
                          className="shrink-0 rounded-md bg-[#00828a] hover:bg-[#006f7b] text-white font-bold px-4 text-xs"
                        >
                          Generate
                        </button>
                      </div>
                    </div>

                    {standaloneQrUrl ? (
                      <div className="flex flex-col items-center justify-center space-y-3 pt-2">
                        <img
                          src={standaloneQrUrl}
                          alt="Generated QR Code"
                          className="h-36 w-36 rounded-lg border border-slate-200 p-2 shadow-sm"
                        />
                        <a
                          href={standaloneQrUrl}
                          download="url-shortener-qrcode.png"
                          className="rounded-md bg-[#198754] hover:bg-[#157347] text-white font-bold text-xs px-4 py-2 flex items-center gap-1.5 shadow-sm"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download QR Code</span>
                        </a>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 text-center py-4">
                        Enter any web address above to generate a high-resolution, scannable QR
                        code.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Hero Section: Your Recent Links */}
        <div className="mt-14 pt-8 border-t border-slate-800">
          <h3 className="text-base sm:text-lg font-bold text-white mb-3 tracking-tight">
            Your Recent Links:
          </h3>

          {recentLinks.length === 0 ? (
            /* Authentic TinyURL empty state alert bar */
            <div className="rounded-lg bg-white text-slate-800 p-3.5 sm:p-4 flex items-center gap-3 shadow-md">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white text-xs font-black">
                !
              </div>
              <span className="text-sm font-semibold text-slate-800">
                No links yet in your history
              </span>
            </div>
          ) : (
            /* Recent Links Cards */
            <div className="space-y-2.5">
              {recentLinks.slice(0, 3).map((link) => (
                <div
                  key={link.id}
                  className="rounded-lg bg-white text-slate-800 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md"
                >
                  <div className="truncate max-w-xl space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-[#002033] truncate">
                        {link.title || link.shortUrl}
                      </span>
                      <span className="rounded bg-emerald-100 text-emerald-800 px-2 py-0.5 font-bold text-[10px]">
                        {link.clicks} clicks
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-500 truncate">
                      <a
                        href={link.shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-[#00828a] hover:underline"
                      >
                        {link.shortUrl}
                      </a>
                      <span>•</span>
                      <span className="truncate">{link.originalUrl}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleCopyRecent(link.shortUrl, link.id)}
                      className={`rounded px-3 py-1.5 text-xs font-bold transition-all ${
                        recentCopiedId === link.id
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                      title="Copy short link"
                    >
                      {recentCopiedId === link.id ? 'Copied!' : 'Copy'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenQr(link)}
                      className="rounded bg-slate-100 hover:bg-slate-200 p-1.5 text-slate-700"
                      title="QR Code"
                    >
                      <QrCode className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenAnalytics(link)}
                      className="rounded bg-slate-100 hover:bg-slate-200 p-1.5 text-slate-700"
                      title="Analytics"
                    >
                      <BarChart2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

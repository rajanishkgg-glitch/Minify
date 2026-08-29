/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroShortener } from './components/HeroShortener';
import { LinksTable } from './components/LinksTable';
import { AnalyticsModal } from './components/AnalyticsModal';
import { QrCodeModal } from './components/QrCodeModal';
import { BulkShortenModal } from './components/BulkShortenModal';
import { ArchitectureModal } from './components/ArchitectureModal';
import { ApiDocsModal } from './components/ApiDocsModal';
import { PricingSection } from './components/PricingSection';
import { EditLinkModal } from './components/EditLinkModal';
import { PasswordUnlockModal } from './components/PasswordUnlockModal';
import { LinkPreviewModal } from './components/LinkPreviewModal';
import { FeaturesSection } from './components/FeaturesSection';
import { Footer } from './components/Footer';
import { ShortLink, SystemStats } from './types';
import {
  ListOrdered,
  Sparkles,
  ArrowRight,
  TrendingUp,
  ExternalLink,
  Copy,
  Check,
  QrCode,
  BarChart2,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'shortener' | 'links'>('shortener');
  const [links, setLinks] = useState<ShortLink[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);

  // Modal States
  const [analyticsLink, setAnalyticsLink] = useState<ShortLink | null>(null);
  const [qrLink, setQrLink] = useState<ShortLink | null>(null);
  const [editingLink, setEditingLink] = useState<ShortLink | null>(null);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [archModalOpen, setArchModalOpen] = useState(false);
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [pricingModalOpen, setPricingModalOpen] = useState(false);

  // Interstitial States from query parameters
  const [unlockCode, setUnlockCode] = useState<string | null>(null);
  const [previewCode, setPreviewCode] = useState<string | null>(null);

  const [copiedRecentId, setCopiedRecentId] = useState<string | null>(null);

  // Detect URL search params on mount (e.g. ?unlockCode=xyz or ?previewCode=xyz)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const unlock = urlParams.get('unlockCode');
    const preview = urlParams.get('previewCode');

    if (unlock) setUnlockCode(unlock);
    if (preview) setPreviewCode(preview);
  }, []);

  const fetchLinks = async () => {
    try {
      const res = await fetch('/api/links');
      const data = await res.json();
      if (res.ok && data.data) {
        setLinks(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch links:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/system/stats');
      const data = await res.json();
      if (res.ok) {
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch system stats:', err);
    }
  };

  useEffect(() => {
    fetchLinks();
    fetchStats();

    // Periodic telemetry refresh
    const interval = setInterval(fetchStats, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleLinkCreated = (newLink: ShortLink) => {
    setLinks((prev) => [newLink, ...prev]);
    fetchStats();
  };

  const handleBulkLinksCreated = (newLinks: ShortLink[]) => {
    setLinks((prev) => [...newLinks, ...prev]);
    fetchStats();
  };

  const handleDeleteLink = async (code: string) => {
    try {
      const res = await fetch(`/api/links/${encodeURIComponent(code)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setLinks((prev) => prev.filter((l) => l.code.toLowerCase() !== code.toLowerCase()));
        fetchStats();
      }
    } catch (err) {
      console.error('Error deleting link:', err);
    }
  };

  const handleToggleActive = async (code: string, active: boolean) => {
    try {
      const res = await fetch(`/api/links/${encodeURIComponent(code)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: active }),
      });
      const data = await res.json();
      if (res.ok && data.data) {
        setLinks((prev) =>
          prev.map((l) =>
            l.code.toLowerCase() === code.toLowerCase() ? data.data : l
          )
        );
        fetchStats();
      }
    } catch (err) {
      console.error('Error toggling link active status:', err);
    }
  };

  const handleSaveEdit = (updatedLink: ShortLink) => {
    setLinks((prev) =>
      prev.map((l) => (l.id === updatedLink.id ? updatedLink : l))
    );
    fetchStats();
  };

  const handleCopyRecent = (shortUrl: string, id: string) => {
    navigator.clipboard.writeText(shortUrl);
    setCopiedRecentId(id);
    setTimeout(() => setCopiedRecentId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-teal-500 selection:text-slate-950 flex flex-col justify-between">
      <div>
        {/* Navigation */}
        <Navbar
          stats={stats}
          activeTab={activeTab}
          setActiveTab={(tab: any) => setActiveTab(tab)}
          onOpenBulk={() => setBulkModalOpen(true)}
          onOpenArch={() => setArchModalOpen(true)}
          onOpenApi={() => setApiModalOpen(true)}
          onOpenPricing={() => setPricingModalOpen(true)}
        />

        {/* Main Content Area */}
        <main>
          {activeTab === 'shortener' && (
            <div>
              {/* Main Hero URL Shortener */}
              <HeroShortener
                onLinkCreated={handleLinkCreated}
                onOpenAnalytics={(link) => setAnalyticsLink(link)}
                onOpenQr={(link) => setQrLink(link)}
              />

              {/* Recent Links Quick Peek */}
              {links.length > 0 && (
                <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-12">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                        Recent Active Links
                      </h2>
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-400">
                        {links.length} total
                      </span>
                    </div>

                    <button
                      onClick={() => setActiveTab('links')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-400 hover:text-teal-300 transition-colors"
                      id="view-all-urls-btn"
                    >
                      <span>Manage All URLs</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {links.slice(0, 3).map((link) => (
                      <div
                        key={link.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 hover:border-slate-700 transition-all text-xs"
                      >
                        <div className="space-y-0.5 truncate max-w-lg">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white truncate">
                              {link.title}
                            </span>
                            <span className="rounded bg-teal-500/10 text-teal-400 px-1.5 py-0.2 font-mono text-[10px]">
                              {link.clicks} clicks
                            </span>
                          </div>

                          <div className="flex items-center gap-3 font-mono text-[11px]">
                            <a
                              href={link.shortUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-bold text-teal-300 hover:underline"
                            >
                              {link.shortUrl}
                            </a>
                            <span className="text-slate-500">•</span>
                            <span className="truncate text-slate-400">
                              {link.originalUrl}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 self-end sm:self-center">
                          <button
                            onClick={() => handleCopyRecent(link.shortUrl, link.id)}
                            className={`rounded-lg p-2 transition-all ${
                              copiedRecentId === link.id
                                ? 'bg-emerald-600 text-white'
                                : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                            title="Copy link"
                          >
                            {copiedRecentId === link.id ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>

                          <button
                            onClick={() => setQrLink(link)}
                            className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700"
                            title="QR Code"
                          >
                            <QrCode className="h-3.5 w-3.5" />
                          </button>

                          <button
                            onClick={() => setAnalyticsLink(link)}
                            className="rounded-lg border border-teal-500/30 bg-teal-500/10 p-2 text-teal-300 hover:bg-teal-500/20"
                            title="Analytics"
                          >
                            <BarChart2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* TinyURL Features & Comparison */}
              <FeaturesSection
                onOpenArch={() => setArchModalOpen(true)}
                onOpenBulk={() => setBulkModalOpen(true)}
              />
            </div>
          )}

          {activeTab === 'links' && (
            <LinksTable
              links={links}
              onRefresh={fetchLinks}
              onOpenAnalytics={(link) => setAnalyticsLink(link)}
              onOpenQr={(link) => setQrLink(link)}
              onDeleteLink={handleDeleteLink}
              onToggleActive={handleToggleActive}
              onEditLink={(link) => setEditingLink(link)}
            />
          )}
        </main>
      </div>

      {/* Footer */}
      <Footer
        stats={stats}
        onOpenArch={() => setArchModalOpen(true)}
        onOpenApi={() => setApiModalOpen(true)}
        onOpenPricing={() => setPricingModalOpen(true)}
        onOpenBulk={() => setBulkModalOpen(true)}
      />

      {/* MODALS */}
      <AnalyticsModal
        link={analyticsLink}
        onClose={() => setAnalyticsLink(null)}
      />

      <QrCodeModal
        link={qrLink}
        onClose={() => setQrLink(null)}
      />

      <BulkShortenModal
        isOpen={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        onLinksCreated={handleBulkLinksCreated}
      />

      <ArchitectureModal
        isOpen={archModalOpen}
        onClose={() => setArchModalOpen(false)}
        stats={stats}
      />

      <ApiDocsModal
        isOpen={apiModalOpen}
        onClose={() => setApiModalOpen(false)}
      />

      <PricingSection
        isOpen={pricingModalOpen}
        onClose={() => setPricingModalOpen(false)}
        onSelectFree={() => setActiveTab('shortener')}
      />

      <EditLinkModal
        link={editingLink}
        onClose={() => setEditingLink(null)}
        onSave={handleSaveEdit}
      />

      {/* Password Interstitial modal */}
      {unlockCode && (
        <PasswordUnlockModal
          code={unlockCode}
          onClose={() => {
            setUnlockCode(null);
            window.history.replaceState({}, '', '/');
          }}
        />
      )}

      {/* Preview Interstitial modal */}
      {previewCode && (
        <LinkPreviewModal
          code={previewCode}
          onClose={() => {
            setPreviewCode(null);
            window.history.replaceState({}, '', '/');
          }}
        />
      )}
    </div>
  );
}

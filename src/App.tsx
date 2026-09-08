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
import { GoogleAuthModal } from './components/GoogleAuthModal';
import { ShortLink, SystemStats, User } from './types';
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
  const [googleAuthModalOpen, setGoogleAuthModalOpen] = useState(false);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Interstitial States from query parameters
  const [unlockCode, setUnlockCode] = useState<string | null>(null);
  const [previewCode, setPreviewCode] = useState<string | null>(null);

  const [copiedRecentId, setCopiedRecentId] = useState<string | null>(null);

  // Restore session on mount
  const fetchCurrentUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (res.ok && data.authenticated && data.user) {
        setCurrentUser(data.user);
      }
    } catch {
      // Ignore
    }
  };

  const handleLoginSuccess = (user: User, token: string) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('minify_token', token);
    } catch {
      // Ignore
    }
    fetchLinks();
    fetchStats();
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      localStorage.removeItem('minify_token');
    } catch (err) {
      console.error('Logout error:', err);
    }
    setCurrentUser(null);
    fetchLinks();
    fetchStats();
  };

  // Detect URL search params on mount (e.g. ?unlockCode=xyz or ?previewCode=xyz)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const unlock = urlParams.get('unlockCode');
    const preview = urlParams.get('previewCode');

    if (unlock) setUnlockCode(unlock);
    if (preview) setPreviewCode(preview);
  }, []);

  const normalizeLinkWithOrigin = (link: ShortLink): ShortLink => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    if (!origin) return link;
    return {
      ...link,
      shortUrl: `${origin}/${link.code}`,
    };
  };

  const fetchLinks = async () => {
    try {
      const res = await fetch('/api/links');
      const data = await res.json();
      if (res.ok && data.data) {
        setLinks(data.data.map(normalizeLinkWithOrigin));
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
    fetchCurrentUser();
    fetchLinks();
    fetchStats();

    // Periodic telemetry refresh
    const interval = setInterval(fetchStats, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleLinkCreated = (newLink: ShortLink) => {
    const normalized = normalizeLinkWithOrigin(newLink);
    setLinks((prev) => [normalized, ...prev]);
    fetchStats();
  };

  const handleBulkLinksCreated = (newLinks: ShortLink[]) => {
    const normalized = newLinks.map(normalizeLinkWithOrigin);
    setLinks((prev) => [...normalized, ...prev]);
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
    <div className="min-h-screen bg-[#002033] text-slate-100 font-sans selection:bg-teal-500 selection:text-slate-950 flex flex-col justify-between">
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
          currentUser={currentUser}
          onOpenGoogleAuth={() => setGoogleAuthModalOpen(true)}
          onLogout={handleLogout}
        />

        {/* Main Content Area */}
        <main>
          {activeTab === 'shortener' && (
            <div>
              {/* Main Authentic TinyURL Hero Shortener */}
              <HeroShortener
                onLinkCreated={handleLinkCreated}
                onOpenAnalytics={(link) => setAnalyticsLink(link)}
                onOpenQr={(link) => setQrLink(link)}
                currentUser={currentUser}
                onOpenGoogleAuth={() => setGoogleAuthModalOpen(true)}
                onOpenPricing={() => setPricingModalOpen(true)}
                recentLinks={links}
              />

              {/* Authentic TinyURL Plans Include Section */}
              <FeaturesSection
                onOpenArch={() => setArchModalOpen(true)}
                onOpenBulk={() => setBulkModalOpen(true)}
                onOpenPricing={() => setPricingModalOpen(true)}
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
              currentUser={currentUser}
              onOpenGoogleAuth={() => setGoogleAuthModalOpen(true)}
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
      <GoogleAuthModal
        isOpen={googleAuthModalOpen}
        onClose={() => setGoogleAuthModalOpen(false)}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
      />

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

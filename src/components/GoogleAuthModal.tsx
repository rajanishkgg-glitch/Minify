import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  ExternalLink,
  Copy,
  Check,
  Key,
  UserCheck,
  AlertCircle,
  LogOut,
  Sparkles,
  Link2,
} from 'lucide-react';
import { User } from '../types';

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onLoginSuccess: (user: User, token: string) => void;
  onLogout: () => void;
}

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess,
  onLogout,
}) => {
  const [config, setConfig] = useState<{
    isConfigured: boolean;
    googleClientIdConfigured: boolean;
    googleClientSecretConfigured: boolean;
    redirectUris: { current: string; dev: string; shared: string };
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'signin' | 'setup'>('signin');

  useEffect(() => {
    if (isOpen) {
      fetchConfig();
      setError(null);
    }
  }, [isOpen]);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/auth/config');
      const data = await res.json();
      setConfig(data);
      if (!data.isConfigured && !currentUser) {
        setActiveTab('signin');
      }
    } catch {
      // Ignore
    }
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(label);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  // Google OAuth Popup Flow
  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);

    try {
      const redirectUri = `${window.location.origin}/auth/google/callback`;
      const res = await fetch(`/api/auth/google/url?redirect_uri=${encodeURIComponent(redirectUri)}`);
      const data = await res.json();

      if (!data.configured || !data.url) {
        setError('Google Client ID is not configured yet. Follow the 3-step setup guide below or use Instant Demo Sign-In.');
        setActiveTab('setup');
        setLoading(false);
        return;
      }

      // Open OAuth provider directly in popup per AI Studio guidelines
      const width = 520;
      const height = 650;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const popup = window.open(
        data.url,
        'google_oauth_popup',
        `width=${width},height=${height},left=${left},top=${top},status=no,toolbar=no,menubar=no`
      );

      if (!popup) {
        setError('Popup was blocked by your browser. Please allow popups for this domain.');
        setLoading(false);
        return;
      }

      const messageListener = (event: MessageEvent) => {
        // Validate origin: accept run.app, current origin, or localhost
        const origin = event.origin;
        if (
          !origin.endsWith('.run.app') &&
          !origin.includes('localhost') &&
          origin !== window.location.origin
        ) {
          return;
        }

        if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
          window.removeEventListener('message', messageListener);
          setLoading(false);
          if (event.data.user && event.data.token) {
            onLoginSuccess(event.data.user, event.data.token);
            onClose();
          }
        } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
          window.removeEventListener('message', messageListener);
          setLoading(false);
          setError(event.data.error || 'Google authentication failed.');
        }
      };

      window.addEventListener('message', messageListener);

      // Timeout safety check if popup was closed manually
      const checkPopupClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkPopupClosed);
          window.removeEventListener('message', messageListener);
          setLoading(false);
        }
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred while contacting Google.');
      setLoading(false);
    }
  };

  // Instant Demo Sign-In
  const handleDemoSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Alex Mercer (Google User)',
          email: 'alex.mercer@gmail.com',
        }),
      });
      const data = await res.json();
      if (res.ok && data.user && data.token) {
        onLoginSuccess(data.user, data.token);
        onClose();
      } else {
        throw new Error('Failed to create demo session');
      }
    } catch (err: any) {
      setError(err.message || 'Error signing in with demo account');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        id="google-auth-modal"
        className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl shadow-blue-500/10 text-white"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          id="close-google-auth-modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white p-2.5 shadow-md">
            {/* Google Brand 'G' SVG */}
            <svg viewBox="0 0 24 24" className="h-6 w-6">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.67v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.16z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.26 21.36 7.33 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.97 0 12s.46 3.84 1.26 5.42l4.02-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              Google OAuth 2.0
            </h2>
            <p className="text-xs text-slate-400">
              Secure authentication & link ownership management
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 mb-5">
          <button
            onClick={() => setActiveTab('signin')}
            className={`pb-2.5 px-3 text-xs font-semibold tracking-wide border-b-2 transition-colors ${
              activeTab === 'signin'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {currentUser ? 'Current Profile' : 'Sign In'}
          </button>
          <button
            onClick={() => setActiveTab('setup')}
            className={`pb-2.5 px-3 text-xs font-semibold tracking-wide border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'setup'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key className="h-3.5 w-3.5" />
            OAuth Setup & URIs
            {config && !config.isConfigured && (
              <span className="h-2 w-2 rounded-full bg-amber-400"></span>
            )}
          </button>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="mb-4 flex items-start gap-2.5 rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
            <div className="flex-1">{error}</div>
          </div>
        )}

        {/* TAB 1: SIGN IN / CURRENT PROFILE */}
        {activeTab === 'signin' && (
          <div>
            {currentUser ? (
              // Logged in state
              <div className="space-y-4">
                <div className="flex items-center gap-3.5 p-4 rounded-xl bg-slate-800/60 border border-slate-700/60">
                  {currentUser.picture ? (
                    <img
                      src={currentUser.picture}
                      alt={currentUser.name}
                      className="h-12 w-12 rounded-full ring-2 ring-blue-500/50 object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-lg">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-white truncate text-sm">
                        {currentUser.name}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
                        <ShieldCheck className="h-3 w-3" />
                        Google Verified
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Provider: {currentUser.provider === 'google' ? 'Google OAuth 2.0' : 'Demo Test User'}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-950/30 border border-blue-800/40 text-xs text-blue-200 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5 text-blue-300">
                    <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                    Authenticated Features Unlocked
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-300 pl-1">
                    <li>Links you shorten are securely associated with your account</li>
                    <li>Toggle "My URLs" in the dashboard to manage private links</li>
                    <li>Full telemetry and click logs synced to your profile</li>
                  </ul>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    Close
                  </button>
                  <button
                    onClick={onLogout}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-red-300 hover:text-red-200 bg-red-950/40 hover:bg-red-900/50 border border-red-800/40 rounded-lg transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              // Not logged in
              <div className="space-y-4">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Sign in with your Google account to associate shortened URLs, protect custom aliases, and access unified link performance telemetry.
                </p>

                {/* Primary Google Sign-In Button */}
                <button
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  id="primary-google-signin-btn"
                  className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm shadow-lg transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.67v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.16z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.26 21.36 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.97 0 12s.46 3.84 1.26 5.42l4.02-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                  {loading ? 'Opening Google Sign-In...' : 'Continue with Google'}
                </button>

                {/* Instant Demo Testing Button */}
                <div className="relative my-3 text-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-800"></div>
                  </div>
                  <span className="relative bg-slate-900 px-3 text-[11px] uppercase tracking-wider text-slate-400">
                    or instant test
                  </span>
                </div>

                <button
                  onClick={handleDemoSignIn}
                  disabled={loading}
                  id="instant-demo-signin-btn"
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 text-xs font-medium transition-colors disabled:opacity-50"
                >
                  <UserCheck className="h-4 w-4 text-teal-400" />
                  Sign In with Demo Google Account (Instant Preview)
                </button>

                <p className="text-[11px] text-slate-400 text-center">
                  OAuth popup communicates via postMessage & secure SameSite cookies per AI Studio preview standards.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: OAUTH SETUP GUIDE & REDIRECT URIS */}
        {activeTab === 'setup' && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-slate-800/50 border border-slate-700/60 p-3.5 space-y-2">
              <div className="flex items-center justify-between font-semibold text-slate-200">
                <span>Google OAuth Status:</span>
                {config?.isConfigured ? (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                    <Check className="h-3 w-3" />
                    CONFIGURED & ACTIVE
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/20">
                    REQUIRES CREDENTIALS
                  </span>
                )}
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                To enable production Google OAuth login, configure an OAuth 2.0 Web Application in the Google Cloud Console.
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-slate-300">
                1. Authorized Redirect URIs for Google Cloud Console:
              </div>
              <div className="space-y-1.5">
                <div>
                  <div className="text-[10px] text-slate-400 mb-0.5">Development Container URL:</div>
                  <div className="flex items-center justify-between bg-slate-950 p-2 rounded-lg border border-slate-800 font-mono text-[11px] text-blue-300">
                    <span className="truncate mr-2">
                      https://ais-dev-r3iumjw6lpvffqd6twdw3j-554124315897.asia-east1.run.app/auth/google/callback
                    </span>
                    <button
                      onClick={() =>
                        handleCopy(
                          'https://ais-dev-r3iumjw6lpvffqd6twdw3j-554124315897.asia-east1.run.app/auth/google/callback',
                          'dev'
                        )
                      }
                      className="p-1 hover:text-white text-slate-400"
                      title="Copy URL"
                    >
                      {copiedUrl === 'dev' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-slate-400 mb-0.5">Shared / Production URL:</div>
                  <div className="flex items-center justify-between bg-slate-950 p-2 rounded-lg border border-slate-800 font-mono text-[11px] text-blue-300">
                    <span className="truncate mr-2">
                      https://ais-pre-r3iumjw6lpvffqd6twdw3j-554124315897.asia-east1.run.app/auth/google/callback
                    </span>
                    <button
                      onClick={() =>
                        handleCopy(
                          'https://ais-pre-r3iumjw6lpvffqd6twdw3j-554124315897.asia-east1.run.app/auth/google/callback',
                          'shared'
                        )
                      }
                      className="p-1 hover:text-white text-slate-400"
                      title="Copy URL"
                    >
                      {copiedUrl === 'shared' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="font-semibold text-slate-300">
                2. Environment Variables:
              </div>
              <p className="text-[11px] text-slate-400">
                Set these in AI Studio Settings &gt; Secrets:
              </p>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 font-mono text-[11px] space-y-1 text-teal-300">
                <div>GOOGLE_CLIENT_ID="&lt;your-google-client-id&gt;.apps.googleusercontent.com"</div>
                <div>GOOGLE_CLIENT_SECRET="&lt;your-google-client-secret&gt;"</div>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center">
              <a
                href="https://console.cloud.google.com/apis/credentials"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-xs font-medium"
              >
                Open Google Cloud Console
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                onClick={() => setActiveTab('signin')}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors"
              >
                Back to Sign In
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Lock, ArrowRight, ShieldCheck, RefreshCw, X } from 'lucide-react';

interface PasswordUnlockModalProps {
  code: string;
  onClose: () => void;
}

export const PasswordUnlockModal: React.FC<PasswordUnlockModalProps> = ({
  code,
  onClose,
}) => {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/links/${encodeURIComponent(code)}/verify-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Incorrect passcode');

      // Redirect user to verified destination URL
      window.location.href = data.destinationUrl;
    } catch (err: any) {
      setError(err.message || 'Incorrect PIN / passcode.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 sm:p-8 shadow-2xl space-y-6 text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Lock className="h-7 w-7" />
        </div>

        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white">Password Protected Link</h2>
          <p className="text-xs text-slate-400">
            This short link (<code className="font-mono text-teal-300 font-bold">/{code}</code>) requires a passcode to access.
          </p>
        </div>

        <form onSubmit={handleUnlock} className="space-y-4">
          <div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter link passcode"
              required
              autoFocus
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center text-sm text-white font-mono placeholder-slate-600 focus:border-amber-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-600 py-3 text-xs font-bold text-white hover:bg-amber-500 shadow-lg shadow-amber-600/30 disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" /> Verifying...
              </>
            ) : (
              <>
                <span>Unlock & Continue</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

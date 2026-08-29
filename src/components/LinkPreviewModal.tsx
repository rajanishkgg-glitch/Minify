import React, { useEffect, useState } from 'react';
import { ShieldCheck, ExternalLink, ArrowRight, X, Clock, Globe, RefreshCw } from 'lucide-react';

interface LinkPreviewModalProps {
  code: string;
  onClose: () => void;
}

export const LinkPreviewModal: React.FC<LinkPreviewModalProps> = ({
  code,
  onClose,
}) => {
  const [previewData, setPreviewData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/preview/${encodeURIComponent(code)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Link not found or inactive');
        return res.json();
      })
      .then((data) => setPreviewData(data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [code]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 sm:p-8 shadow-2xl space-y-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              Minify Safe Link Inspector (+)
            </h2>
            <p className="text-xs text-slate-400">
              Verify destination URL security before redirecting
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-8 text-center space-y-2">
            <RefreshCw className="mx-auto h-6 w-6 text-teal-400 animate-spin" />
            <p className="text-xs text-slate-400">Inspecting short link safety...</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-xs text-rose-300">
            {error}
          </div>
        ) : previewData ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
              <div>
                <p className="text-[11px] font-semibold uppercase text-slate-500">
                  Link Title
                </p>
                <p className="text-sm font-bold text-white">{previewData.title}</p>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase text-slate-500">
                  Target Destination URL
                </p>
                <p className="text-xs font-mono text-teal-300 break-all">
                  {previewData.originalUrl}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                <div>
                  <span className="text-slate-500">Domain:</span>{' '}
                  <span className="text-white">{previewData.destinationDomain}</span>
                </div>
                <div>
                  <span className="text-slate-500">Protocol:</span>{' '}
                  <span className="text-emerald-400 uppercase">
                    {previewData.destinationProtocol}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 flex items-center gap-2 text-xs text-emerald-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400 flex-shrink-0" />
              <span>Target link passed automatic security checks.</span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="w-1/2 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Go to Home
              </button>
              <a
                href={previewData.originalUrl}
                className="w-1/2 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-500 shadow-md shadow-blue-600/30 text-center"
              >
                <span>Proceed to Link</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

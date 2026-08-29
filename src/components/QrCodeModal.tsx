import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  QrCode,
  Download,
  Copy,
  Check,
  Palette,
  Sliders,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import QRCode from 'qrcode';
import { ShortLink } from '../types';

interface QrCodeModalProps {
  link: ShortLink | null;
  onClose: () => void;
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({ link, onClose }) => {
  const [darkColor, setDarkColor] = useState('#0f172a');
  const [lightColor, setLightColor] = useState('#ffffff');
  const [errorCorrectionLevel, setErrorCorrectionLevel] = useState<
    'L' | 'M' | 'Q' | 'H'
  >('M');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!link) return;

    QRCode.toDataURL(link.shortUrl, {
      width: 400,
      margin: 2,
      errorCorrectionLevel,
      color: {
        dark: darkColor,
        light: lightColor,
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error(err));
  }, [link, darkColor, lightColor, errorCorrectionLevel]);

  if (!link) return null;

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const highResUrl = await QRCode.toDataURL(link.shortUrl, {
        width: 1024,
        margin: 2,
        errorCorrectionLevel: 'H',
        color: {
          dark: darkColor,
          light: lightColor,
        },
      });

      const a = document.createElement('a');
      a.href = highResUrl;
      a.download = `minify_qr_${link.code}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadSvg = async () => {
    try {
      const svgString = await QRCode.toString(link.shortUrl, {
        type: 'svg',
        margin: 2,
        errorCorrectionLevel,
        color: {
          dark: darkColor,
          light: lightColor,
        },
      });

      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `minify_qr_${link.code}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(link.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl shadow-slate-950 my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 p-5 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Dynamic QR Code Studio
              </h2>
              <p className="text-xs text-slate-400">
                Customizable, print-ready vector & PNG formats
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
            id="close-qr-modal-btn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* QR Display Card */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-950/60 p-6 space-y-4">
            <div className="relative rounded-2xl p-4 shadow-xl overflow-hidden bg-white">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${link.shortUrl}`}
                  className="h-48 w-48 rounded-lg object-contain transition-all"
                />
              ) : (
                <div className="h-48 w-48 flex items-center justify-center text-slate-400">
                  Rendering...
                </div>
              )}
            </div>

            <div className="text-center space-y-1">
              <p className="font-mono text-sm font-bold text-teal-400">
                {link.shortUrl}
              </p>
              <p className="text-xs text-slate-400 truncate max-w-xs">
                {link.title || link.originalUrl}
              </p>
            </div>
          </div>

          {/* Customization Controls */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Palette className="h-4 w-4 text-teal-400" />
              Color & Error Correction
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Foreground Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={darkColor}
                    onChange={(e) => setDarkColor(e.target.value)}
                    className="h-8 w-10 rounded border border-slate-700 bg-slate-900 cursor-pointer p-0.5"
                  />
                  <span className="font-mono text-xs text-slate-300">
                    {darkColor}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Background Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={lightColor}
                    onChange={(e) => setLightColor(e.target.value)}
                    className="h-8 w-10 rounded border border-slate-700 bg-slate-900 cursor-pointer p-0.5"
                  />
                  <span className="font-mono text-xs text-slate-300">
                    {lightColor}
                  </span>
                </div>
              </div>
            </div>

            {/* Error correction */}
            <div className="pt-1">
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Error Correction Level
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['L', 'M', 'Q', 'H'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setErrorCorrectionLevel(lvl)}
                    className={`py-1 text-xs font-semibold rounded-lg border transition-all ${
                      errorCorrectionLevel === lvl
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lvl} {lvl === 'L' && '(7%)'} {lvl === 'M' && '(15%)'}{' '}
                    {lvl === 'Q' && '(25%)'} {lvl === 'H' && '(30%)'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleDownloadPng}
              disabled={downloading}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 px-4 text-xs font-bold text-white hover:bg-blue-500 shadow-md shadow-blue-600/30 transition-all"
              id="download-qr-png-btn"
            >
              <Download className="h-4 w-4" />
              Download PNG (1024px)
            </button>

            <button
              onClick={handleDownloadSvg}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 py-3 px-4 text-xs font-bold text-slate-200 hover:bg-slate-700 hover:text-white transition-all"
              id="download-qr-svg-btn"
            >
              <Download className="h-4 w-4" />
              Download Vector SVG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

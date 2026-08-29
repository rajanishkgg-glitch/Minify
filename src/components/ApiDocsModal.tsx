import React, { useState } from 'react';
import {
  X,
  Code2,
  Copy,
  Check,
  Play,
  Terminal,
  Send,
  Sparkles,
} from 'lucide-react';

interface ApiDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiDocsModal: React.FC<ApiDocsModalProps> = ({ isOpen, onClose }) => {
  const [selectedLang, setSelectedLang] = useState<'curl' | 'js' | 'python'>('curl');
  const [copied, setCopied] = useState(false);
  const [testUrl, setTestUrl] = useState('https://news.ycombinator.com');
  const [testAlias, setTestAlias] = useState('');
  const [apiResponse, setApiResponse] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  if (!isOpen) return null;

  const curlCode = `curl -X POST "${window.location.origin}/api/shorten" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "${testUrl}",
    "customAlias": "${testAlias || 'my-custom-link'}",
    "domain": "minify.link",
    "tags": ["API", "Automation"]
  }'`;

  const jsCode = `const response = await fetch("${window.location.origin}/api/shorten", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    url: "${testUrl}",
    customAlias: "${testAlias || 'my-custom-link'}",
    domain: "minify.link",
    tags: ["API", "Automation"]
  })
});

const data = await response.json();
console.log("Shortened URL:", data.data.shortUrl);`;

  const pythonCode = `import requests

payload = {
    "url": "${testUrl}",
    "customAlias": "${testAlias || 'my-custom-link'}",
    "domain": "minify.link",
    "tags": ["API", "Automation"]
}

response = requests.post("${window.location.origin}/api/shorten", json=payload)
data = response.json()
print("Shortened URL:", data["data"]["shortUrl"])`;

  const activeSnippet =
    selectedLang === 'curl'
      ? curlCode
      : selectedLang === 'js'
      ? jsCode
      : pythonCode;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunTest = async () => {
    setTesting(true);
    setApiResponse(null);
    try {
      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: testUrl,
          customAlias: testAlias.trim() || undefined,
          domain: 'minify.link',
          tags: ['APITester'],
        }),
      });
      const data = await res.json();
      setApiResponse(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setApiResponse(JSON.stringify({ error: err.message }, null, 2));
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl shadow-slate-950 my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 p-5 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Developer API Reference
              </h2>
              <p className="text-xs text-slate-400">
                Programmatic URL shortening with Base62 encoding
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
            id="close-api-modal-btn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Endpoint badge */}
          <div className="flex items-center gap-2">
            <span className="rounded bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-400 font-mono">
              POST
            </span>
            <code className="text-sm font-mono text-white">/api/shorten</code>
          </div>

          {/* Code snippet with language switcher */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 bg-slate-900/60">
              <div className="flex items-center gap-2 text-xs">
                {(['curl', 'js', 'python'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLang(lang)}
                    className={`px-2.5 py-1 rounded-md font-mono text-xs transition-colors ${
                      selectedLang === lang
                        ? 'bg-blue-600 text-white font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {lang === 'curl' ? 'cURL' : lang === 'js' ? 'JavaScript' : 'Python'}
                  </button>
                ))}
              </div>

              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 text-xs font-mono text-teal-300 overflow-x-auto">
              {activeSnippet}
            </pre>
          </div>

          {/* Live Interactive API Tester */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Terminal className="h-4 w-4 text-teal-400" />
              Live Interactive Request Tester
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Destination URL (url)
                </label>
                <input
                  type="url"
                  value={testUrl}
                  onChange={(e) => setTestUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Custom Alias (customAlias - optional)
                </label>
                <input
                  type="text"
                  value={testAlias}
                  onChange={(e) => setTestAlias(e.target.value)}
                  placeholder="e.g. dev-api-test"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                />
              </div>
            </div>

            <button
              onClick={handleRunTest}
              disabled={testing}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2 px-4 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {testing ? 'Sending Request...' : 'Send Live API Request'}
            </button>

            {apiResponse && (
              <div className="mt-3">
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Response Payload
                </label>
                <pre className="rounded-lg bg-slate-900 p-3 text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-48">
                  {apiResponse}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

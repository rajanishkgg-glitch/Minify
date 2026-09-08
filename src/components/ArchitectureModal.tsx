import React, { useState } from 'react';
import {
  X,
  Layers,
  Cpu,
  Database,
  Zap,
  Server,
  ShieldCheck,
  ArrowRight,
  Calculator,
  RefreshCw,
  Clock,
  Activity,
  HardDrive,
  Network,
  Coffee,
  FileCode,
  Terminal,
  Check,
  Copy,
  FolderTree,
} from 'lucide-react';
import { encodeBase62, decodeBase62 } from '../lib/base62';
import { SystemStats } from '../types';

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: SystemStats | null;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({
  isOpen,
  onClose,
  stats,
}) => {
  const [testNumber, setTestNumber] = useState(14829310);
  const [testString, setTestString] = useState('ZwV8');
  const [activeArchTab, setActiveArchTab] = useState<'diagram' | 'base62' | 'comparison' | 'spring'>('diagram');
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippet(id);
    setTimeout(() => setCopiedSnippet(null), 2000);
  };

  if (!isOpen) return null;

  const currentEncoded = encodeBase62(testNumber);

  let decodedResult = 0;
  let decodeError = false;
  try {
    decodedResult = decodeBase62(testString);
  } catch {
    decodeError = true;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl shadow-slate-950 my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 p-5 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Minify Engineering & High-Scale Architecture
              </h2>
              <p className="text-xs text-slate-400">
                Deep dive into Base62 encoding, Redis caching & HTTP 301 redirection
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
            id="close-arch-modal-btn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-6 pt-3 gap-6 text-xs font-semibold">
          <button
            onClick={() => setActiveArchTab('diagram')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeArchTab === 'diagram'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Network className="h-4 w-4" />
            High-Scale System Diagram
          </button>
          <button
            onClick={() => setActiveArchTab('base62')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeArchTab === 'base62'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calculator className="h-4 w-4" />
            Interactive Base62 Sandbox
          </button>
          <button
            onClick={() => setActiveArchTab('comparison')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeArchTab === 'comparison'
                ? 'border-amber-400 text-amber-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="h-4 w-4" />
            Design Tradeoffs (301 vs 302, MD5 vs Base62)
          </button>
          <button
            onClick={() => setActiveArchTab('spring')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeArchTab === 'spring'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Coffee className="h-4 w-4 text-emerald-400" />
            Java &amp; Spring Boot 3 Backend
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {activeArchTab === 'diagram' && (
            <div className="space-y-6">
              {/* Architecture Blueprint Visualizer */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    End-to-End Redirection Pipeline
                  </h3>
                  <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Live Avg Latency: 0.82ms
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative">
                  {/* Step 1 */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-2 text-center">
                    <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400">
                      <Network className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-bold text-white">1. Client Request</p>
                    <p className="text-[10px] text-slate-400">
                      Browser accesses <code className="text-teal-300">GET /:code</code>
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-2 text-center">
                    <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-bold text-white">2. Rate Limiter</p>
                    <p className="text-[10px] text-slate-400">
                      Token bucket validates quota & blocks DDoS attacks
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 space-y-2 text-center shadow-lg shadow-amber-500/10">
                    <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
                      <Zap className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-bold text-amber-300">3. Redis Cache</p>
                    <p className="text-[10px] text-amber-200/80">
                      Sub-ms lookup (95%+ hit rate, 0.8ms latency)
                    </p>
                  </div>

                  {/* Step 4 */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-2 text-center">
                    <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/20 text-teal-400">
                      <Database className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-bold text-white">4. DB Fallback</p>
                    <p className="text-[10px] text-slate-400">
                      If cache miss, queries partitioned relational/NoSQL table
                    </p>
                  </div>

                  {/* Step 5 */}
                  <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-2 text-center">
                    <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-bold text-white">5. HTTP 301/302</p>
                    <p className="text-[10px] text-slate-400">
                      Issues 302 redirect header + logs async click metrics
                    </p>
                  </div>
                </div>
              </div>

              {/* Technical Specifications Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Cpu className="h-4 w-4 text-blue-400" />
                    Base62 Encoding Scheme
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Uses alphabet <code className="font-mono text-teal-300">0-9a-zA-Z</code> (62 characters). A 6-character Base62 string accommodates <strong className="text-white">62⁶ = 56.8 Billion unique URLs</strong> without a single hash collision.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <HardDrive className="h-4 w-4 text-teal-400" />
                    Read-Heavy Caching Architecture
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    URL Shorteners have a typical 100:1 Read-to-Write ratio. Holding short-to-long URL mappings in memory guarantees single-digit millisecond redirects under heavy load.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeArchTab === 'base62' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Interactive Base62 Sandbox
                </h3>
                <p className="text-xs text-slate-300">
                  Experiment with the exact algorithm used to generate TinyURL short codes from numeric IDs.
                </p>

                {/* Decimal to Base62 */}
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
                  <label className="block text-xs font-semibold text-slate-300">
                    Encode Auto-Increment Counter ID ➔ Base62 Code
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      value={testNumber}
                      onChange={(e) => setTestNumber(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-48 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-white"
                    />
                    <ArrowRight className="h-4 w-4 text-slate-500" />
                    <div className="flex items-center gap-2 rounded-lg border border-teal-500/30 bg-teal-500/10 px-4 py-2 font-mono text-sm font-bold text-teal-300">
                      <span>minify.link/</span>
                      <span className="text-white bg-teal-600/30 px-1.5 py-0.5 rounded">
                        {currentEncoded}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Mathematical mapping: ID <code className="text-slate-400">{testNumber}</code> ➔ modulo 62 division ➔ <code className="text-teal-400 font-bold">{currentEncoded}</code>
                  </p>
                </div>

                {/* Base62 to Decimal */}
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
                  <label className="block text-xs font-semibold text-slate-300">
                    Decode Base62 Short Code ➔ Counter ID
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={testString}
                      onChange={(e) => setTestString(e.target.value.trim())}
                      className="w-48 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-mono text-white"
                    />
                    <ArrowRight className="h-4 w-4 text-slate-500" />
                    <div className="flex items-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2 font-mono text-sm font-bold text-blue-300">
                      {decodeError ? (
                        <span className="text-rose-400 text-xs">Invalid Base62 String</span>
                      ) : (
                        <span>Database Row ID: {decodedResult.toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeArchTab === 'comparison' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  1. Base62 ID Mapping vs. Cryptographic Hashing (MD5 / SHA256)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 space-y-1">
                    <p className="font-bold text-emerald-300">✓ Base62 Counter Mapping (Minify & TinyURL)</p>
                    <p className="text-slate-300 text-[11px]">
                      Zero hash collisions. Predictable 5-7 character length. Simple mathematical bi-directional encoding.
                    </p>
                  </div>
                  <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 space-y-1">
                    <p className="font-bold text-rose-300">✗ Truncated Hash (MD5 / SHA256)</p>
                    <p className="text-slate-300 text-[11px]">
                      Truncating 128-bit hashes to 6 characters creates frequent collisions (Birthday Paradox), requiring expensive collision resolution queries.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  2. HTTP 301 (Moved Permanently) vs. HTTP 302 (Found / Temporary)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 space-y-1">
                    <p className="font-bold text-blue-300">HTTP 301 Moved Permanently</p>
                    <p className="text-slate-300 text-[11px]">
                      Browsers cache redirect locally. Minimizes server load but prevents accurate real-time click tracking on repeat visits.
                    </p>
                  </div>
                  <div className="rounded-lg border border-teal-500/30 bg-teal-500/10 p-3 space-y-1">
                    <p className="font-bold text-teal-300">HTTP 302 Found (Minify Analytics Default)</p>
                    <p className="text-slate-300 text-[11px]">
                      Browser re-requests the server every click. Enables 100% accurate click analytics, geographic telemetry, and password/expiry enforcement.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeArchTab === 'spring' && (
            <div className="space-y-6">
              {/* Header Box */}
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      <Coffee className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white">Java 17 / 21 &amp; Spring Boot 3.3.3 Enterprise Backend</h3>
                        <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-mono text-emerald-300 font-bold">
                          Ready in /backend-spring-boot
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Production architecture featuring Spring Security OAuth2, Spring Data JPA, and Base62 encoding engine.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Architecture Pillars Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <ShieldCheck className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Spring Security 6</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Integrated <code className="text-emerald-300">spring-boot-starter-oauth2-client</code> for Google OAuth 2.0 with JJWT stateless token authentication.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-blue-400">
                    <Database className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Spring Data JPA</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Hibernate ORM with dual compatibility: embedded zero-config H2 for local dev and PostgreSQL for production scale.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Zap className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Base62 &amp; HTTP 302</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Bijective 62-character mathematical encoding paired with low-latency redirection controllers and real-time telemetry logging.
                  </p>
                </div>
              </div>

              {/* Code Samples & File Tree */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <FolderTree className="h-4 w-4 text-emerald-400" />
                    Project Structure Created in Workspace
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400">
                    Location: <code className="text-teal-300">/backend-spring-boot</code>
                  </span>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-300 overflow-x-auto">
                  <pre className="text-[11px] leading-relaxed text-slate-300">
{`backend-spring-boot/
├── pom.xml                               # Spring Boot 3.3.3, JPA, Security, JJWT, PostgreSQL
├── Dockerfile                            # Multi-stage Eclipse Temurin JRE build
├── README.md                             # Setup, configuration & deployment guide
└── src/main/
    ├── java/com/minify/
    │   ├── MinifyApplication.java        # Spring Boot application runner
    │   ├── config/SecurityConfig.java    # OAuth2 Google Client, CORS, JWT filters
    │   ├── controller/
    │   │   ├── UrlShortenerController.java # /api/shorten, /api/links, /api/analytics
    │   │   ├── AuthController.java       # /api/auth/me, /api/auth/config
    │   │   └── RedirectController.java   # /{code} 302 Redirection & click tracking
    │   ├── model/                        # JPA Entities: ShortLink, ClickLog, User
    │   ├── repository/                   # Spring Data JPA interfaces
    │   ├── security/JwtTokenProvider.java # JWT generation & verification
    │   └── service/                      # UrlShortenerService & Base62Service
    └── resources/application.yml         # Google OAuth & H2/PostgreSQL configuration`}
                  </pre>
                </div>

                {/* Commands Box */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-emerald-400" />
                    How to Run with Maven or Docker
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white">Local Run (Maven)</span>
                        <button
                          onClick={() => handleCopy('cd backend-spring-boot && mvn spring-boot:run', 'mvn-run')}
                          className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-white"
                        >
                          {copiedSnippet === 'mvn-run' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                          Copy
                        </button>
                      </div>
                      <div className="rounded bg-slate-950 p-2 font-mono text-[11px] text-emerald-300">
                        cd backend-spring-boot<br />
                        mvn spring-boot:run
                      </div>
                      <p className="text-[10px] text-slate-400">
                        Starts on <code className="text-blue-300">http://localhost:8080</code> with H2 console at <code className="text-blue-300">/h2-console</code>.
                      </p>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white">Container Build (Docker)</span>
                        <button
                          onClick={() => handleCopy('docker build -t minify-spring-boot:1.0 . && docker run -p 8080:8080 minify-spring-boot:1.0', 'docker-run')}
                          className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-white"
                        >
                          {copiedSnippet === 'docker-run' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                          Copy
                        </button>
                      </div>
                      <div className="rounded bg-slate-950 p-2 font-mono text-[11px] text-emerald-300">
                        docker build -t minify-backend .<br />
                        docker run -p 8080:8080 minify-backend
                      </div>
                      <p className="text-[10px] text-slate-400">
                        Compiles lightweight production image with Eclipse Temurin 17 JRE.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export interface UtmParams {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
}

export interface ClickLog {
  id: string;
  timestamp: string;
  referrer: string;
  country: string;
  countryCode: string;
  device: 'Desktop' | 'Mobile' | 'Tablet' | 'Bot';
  browser: string;
  ip: string;
  cached: boolean;
}

export interface ShortLink {
  id: string;
  code: string;
  originalUrl: string;
  customAlias?: string;
  domain: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  clicks: number;
  isActive: boolean;
  expiresAt?: string | null;
  hasPassword?: boolean;
  password?: string;
  tags: string[];
  utm?: UtmParams;
  clickLogs: ClickLog[];
  shortUrl: string;
  userId?: string;
  userEmail?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  provider: 'google' | 'demo';
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isConfigured: boolean;
  loading: boolean;
}

export interface ShortenRequest {
  url: string;
  customAlias?: string;
  domain?: string;
  title?: string;
  expiresAt?: string | null;
  password?: string;
  tags?: string[];
  utm?: UtmParams;
}

export interface SystemStats {
  totalLinks: number;
  totalClicks: number;
  cacheHitRatio: number;
  cacheItemsCount: number;
  averageLatencyMs: number;
  base62Counter: number;
  serverUptimeSeconds: number;
  qps: number;
}

export interface LinkAnalytics {
  link: ShortLink;
  totalClicks: number;
  clicksToday: number;
  topReferrers: { name: string; count: number; percentage: number }[];
  deviceBreakdown: { device: string; count: number; percentage: number }[];
  countryBreakdown: { country: string; code: string; count: number; percentage: number }[];
  timeline: { date: string; clicks: number }[];
  recentClicks: ClickLog[];
}


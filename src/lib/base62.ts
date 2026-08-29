const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const BASE = 62;

/**
 * Encodes a numeric auto-increment counter integer into a clean Base62 string.
 */
export function encodeBase62(num: number): string {
  if (num === 0) return '0';
  let encoded = '';
  let n = Math.floor(Math.abs(num));

  while (n > 0) {
    const remainder = n % BASE;
    encoded = BASE62_CHARS[remainder] + encoded;
    n = Math.floor(n / BASE);
  }

  return encoded;
}

/**
 * Decodes a Base62 string back into its numeric integer ID.
 */
export function decodeBase62(str: string): number {
  let decoded = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const index = BASE62_CHARS.indexOf(char);
    if (index === -1) {
      throw new Error(`Invalid character '${char}' in Base62 string.`);
    }
    decoded = decoded * BASE + index;
  }
  return decoded;
}

/**
 * Validates a custom alias (alphanumeric, dashes, underscores, length 2-30)
 */
export function isValidAlias(alias: string): boolean {
  return /^[a-zA-Z0-9_-]{2,30}$/.test(alias);
}

/**
 * Checks if an alias is in reserved keywords (e.g. api, assets, etc.)
 */
const RESERVED_ALIASES = new Set([
  'api', 'assets', 'static', 'admin', 'auth', 'login', 'signup',
  'register', 'app', 'dashboard', 'analytics', 'preview', 'r', 'system',
  'health', 'favicon', 'robots', 'sitemap', 'minify', 'tinyurl'
]);

export function isReservedAlias(alias: string): boolean {
  return RESERVED_ALIASES.has(alias.toLowerCase());
}

import * as crypto from 'crypto';

// Server-only admin authentication helpers. Import this ONLY from route
// handlers or server code — never from a client component. All secrets come
// from environment variables so nothing sensitive reaches the browser.
//
// Required environment variables (see ADMIN_SETUP.md):
//   ADMIN_EMAIL           - the single admin email allowed to sign in
//   ADMIN_PASSWORD_HASH   - "salt:hash" (PBKDF2-SHA512, hex) of the password
//   ADMIN_SESSION_SECRET  - long random string used to sign session cookies

export const SESSION_COOKIE = 'vyro_admin_session';

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const RATE_WINDOW_MS = 1000 * 60; // 1 minute
const RATE_MAX_ATTEMPTS = 5;

export function isAuthConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_EMAIL &&
      process.env.ADMIN_PASSWORD_HASH &&
      process.env.ADMIN_SESSION_SECRET,
  );
}

/** Generate a "salt:hash" string for ADMIN_PASSWORD_HASH. */
export function hashPassword(password: string, salt = crypto.randomBytes(16).toString('hex')): string {
  const hash = crypto.pbkdf2Sync(password, salt, 100_000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

/** Constant-time password check against an "salt:hash" string. */
export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  const actual = crypto.pbkdf2Sync(password, salt, 100_000, 64, 'sha512');
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

// ---------------------------------------------------------------------------
// Rate limiting (in-memory, per process). Swap for Redis in multi-instance.
// ---------------------------------------------------------------------------
const attempts = new Map<string, { count: number; first: number }>();

export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.first > RATE_WINDOW_MS) {
    attempts.set(key, { count: 1, first: now });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX_ATTEMPTS;
}

export function clearRateLimit(key: string): void {
  attempts.delete(key);
}

// ---------------------------------------------------------------------------
// Signed session token: "<email>:<expiresAt>:<nonce>:<hmac>"
// The HMAC is computed with the same scheme middleware verifies via Web Crypto,
// so keep the message format identical in both places.
// ---------------------------------------------------------------------------
export function signSession(email: string): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = `${email}:${exp}:${nonce}`;
  const sig = crypto
    .createHmac('sha256', process.env.ADMIN_SESSION_SECRET as string)
    .update(payload)
    .digest('hex');
  return `${payload}:${sig}`;
}

export function verifySession(token: string | undefined): { email: string } | null {
  if (!token) return null;
  const idx = token.lastIndexOf(':');
  if (idx < 0) return null;
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto
    .createHmac('sha256', process.env.ADMIN_SESSION_SECRET as string)
    .update(payload)
    .digest('hex');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'))) return null;
  const [email, expStr] = payload.split(':');
  if (!email || Number(expStr) < Date.now()) return null;
  return { email };
}

export function getServerSession(req: Request): { email: string } | null {
  const cookie = req.headers.get('cookie') ?? '';
  const match = cookie.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`));
  const token = match?.[1];
  // NextRequest.cookies.get() auto-decodes, but req.headers.get('cookie') does not.
  // Decode URL-encoded value (e.g., %40 -> @, %3A -> :) before verification.
  return verifySession(token ? decodeURIComponent(token) : undefined);
}

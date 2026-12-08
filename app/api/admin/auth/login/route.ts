import { NextResponse } from 'next/server';
import {
  isAuthConfigured,
  isRateLimited,
  clearRateLimit,
  signSession,
  verifyPassword,
  SESSION_COOKIE,
} from '@/lib/auth';

export const runtime = 'nodejs';

const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // matches signSession TTL

function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') ?? 'unknown';
}

export async function POST(req: Request) {
  // If the server has not been provisioned with admin credentials, refuse
  // rather than fall back to anything insecure.
  if (!isAuthConfigured()) {
    return NextResponse.json(
      { error: 'Admin authentication is not configured on this server.' },
      { status: 503 },
    );
  }

  const ip = clientIp(req);
  if (isRateLimited(`login:${ip}`)) {
    return NextResponse.json(
      { error: 'Too many attempts. Please wait a minute and try again.' },
      { status: 429 },
    );
  }

  let body: { email?: string; password?: string; keepSignedIn?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const email = (body.email ?? '').trim().toLowerCase();
  const password = body.password ?? '';
  const keepSignedIn = Boolean(body.keepSignedIn);

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  const expectedEmail = (process.env.ADMIN_EMAIL as string).trim().toLowerCase();
  const passwordOk = verifyPassword(password, process.env.ADMIN_PASSWORD_HASH as string);

  // Verify both factors and use a generic message. Do not reveal which failed.
  if (email !== expectedEmail || !passwordOk) {
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }

  clearRateLimit(`login:${ip}`);

  const token = signSession(expectedEmail);
  const res = NextResponse.json({ ok: true, email: expectedEmail });

  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    // Session cookie when "keep me signed in" is off; persistent otherwise.
    ...(keepSignedIn ? { maxAge: SESSION_MAX_AGE } : {}),
  });

  return res;
}

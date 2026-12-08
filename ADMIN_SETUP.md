# VYRO Admin Command Center — Setup

## Admin login page

Route: `/admin/login`
Files:
- `app/admin/login/page.tsx` — client login form
- `app/admin/login/AdminLogin.module.css` — dark theme styles
- `app/api/admin/auth/login/route.ts` — sign-in endpoint
- `app/api/admin/auth/logout/route.ts` — sign-out endpoint
- `middleware.ts` — protects `/admin` routes
- `lib/auth.ts` — password hashing + signed session helpers

## Required environment variables

Create a `.env` file at the project root before signing in:

```env
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD_HASH=<salt:hash>
ADMIN_SESSION_SECRET=<long random string>
NODE_ENV=development
```

## Generating the password hash

Run this once to generate the `ADMIN_PASSWORD_HASH` value:

```bash
node -e "
const crypto = require('crypto');
const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.pbkdf2Sync('<YOUR_PASSWORD>', salt, 100000, 64, 'sha512').toString('hex');
console.log(salt + ':' + hash);
"
```

Paste the printed `salt:hash` value into `ADMIN_PASSWORD_HASH`. The hash and secret never reach the browser.

## Security notes

- Session cookie `vyro_admin_session` is `HttpOnly`, `SameSite=lax`, and `Secure` in production.
- Tokens are not stored in localStorage.
- Rate limiting: 5 failed attempts per minute per IP.
- Login failures return a generic "Invalid email or password" message.
- OTP ("Use OTP instead") is a non-functional placeholder until SMS delivery is configured.

## Deployment check

Run `npm run typecheck` and `npm run build` to confirm everything compiles. The app will refuse to sign in (503) until `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `ADMIN_SESSION_SECRET` are all set.

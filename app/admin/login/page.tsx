'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import styles from './AdminLogin.module.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type FieldErrors = Partial<Record<'email' | 'password' | 'form', string>>;

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!email.trim()) next.email = 'Enter your admin email.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const found = validate();
    setErrors(found);
    if (found.email) {
      emailRef.current?.focus();
      return;
    }
    if (found.password) {
      passwordRef.current?.focus();
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email: email.trim(), password, keepSignedIn }),
      });

      if (res.status === 503) {
        setErrors({
          form: 'Admin authentication is not configured on this server yet. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET, then restart.',
        });
        return;
      }

      if (res.status === 429) {
        setErrors({ form: 'Too many attempts. Please wait a minute and try again.' });
        return;
      }

      if (!res.ok) {
        setErrors({ form: 'Invalid email or password.' });
        passwordRef.current?.focus();
        return;
      }

      const data = (await res.json().catch(() => ({}))) as { role?: string };
      if (data.role && data.role !== 'admin') {
        setErrors({ form: 'This account does not have admin access.' });
        return;
      }

      window.location.assign('/admin');
      return;
    } catch {
      setErrors({ form: 'Unable to reach the server. Check your connection and try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      {/* LEFT: brand visual */}
      <aside className={styles.brand} aria-hidden='true'>
        <div className={styles.fabric} />
        <div className={styles.fabricPhoto} />
        <div className={styles.brandFade} />

        <div className={styles.tagWrap}>
          <div className={styles.tag}>
            <span className={styles.tagBrand}>
              VYRO<sup className={styles.reg}>®</sup>
            </span>
            <span className={styles.tagStitch} />
          </div>
        </div>

        <div className={styles.brandCopy}>
          <span className={styles.brandRule} />
          <p className={styles.brandLine}>MANAGE. ANALYZE. GROW.</p>
          <p className={styles.brandSub}>The official VYRO Admin Command Center.</p>
        </div>
      </aside>

      {/* RIGHT: login form */}
      <main className={styles.panel}>
        <div className={styles.card}>
          <div className={styles.wordmark}>
            VYRO<sup className={styles.reg}>®</sup>
          </div>

          <h1 className={styles.title}>
            Admin <span className={styles.accent}>Command Center</span>
          </h1>
          <p className={styles.subtitle}>Manage your store, orders, products and performance.</p>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor='admin-email' className={styles.srOnly}>
                Admin Email
              </label>
              <div className={`${styles.input} ${errors.email ? styles.inputError : ''}`}>
                <Mail size={18} className={styles.inputIcon} aria-hidden='true' />
                <input
                  id='admin-email'
                  ref={emailRef}
                  type='email'
                  name='email'
                  autoComplete='username'
                  inputMode='email'
                  placeholder='Admin Email'
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  disabled={loading}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'admin-email-error' : undefined}
                />
              </div>
              {errors.email && (
                <p id='admin-email-error' className={styles.fieldError} role='alert'>
                  {errors.email}
                </p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor='admin-password' className={styles.srOnly}>
                Password
              </label>
              <div className={`${styles.input} ${errors.password ? styles.inputError : ''}`}>
                <Lock size={18} className={styles.inputIcon} aria-hidden='true' />
                <input
                  id='admin-password'
                  ref={passwordRef}
                  type={showPassword ? 'text' : 'password'}
                  name='password'
                  autoComplete='current-password'
                  placeholder='Password'
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                  }}
                  disabled={loading}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'admin-password-error' : undefined}
                />
                <button
                  type='button'
                  className={styles.eye}
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  tabIndex={0}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p id='admin-password-error' className={styles.fieldError} role='alert'>
                  {errors.password}
                </p>
              )}
            </div>

            <div className={styles.rowRight}>
              <button
                type='button'
                className={styles.forgotLink}
                disabled={loading}
                title='Password reset is not available until email delivery is configured.'
                onClick={() =>
                  setErrors({
                    form: 'Password reset is not available yet — it needs a configured email service.',
                  })
                }
              >
                Forgot Password?
              </button>
            </div>

            <label className={styles.check}>
              <input
                type='checkbox'
                checked={keepSignedIn}
                onChange={(e) => setKeepSignedIn(e.target.checked)}
                disabled={loading}
              />
              <span className={styles.checkBox} aria-hidden='true' />
              <span>Keep me signed in</span>
            </label>

            {errors.form && (
              <p className={styles.formError} role='alert'>
                {errors.form}
              </p>
            )}

            <button type='submit' className={styles.submit} disabled={loading}>
              {loading ? (
                <>
                  <span className={styles.spinner} aria-hidden='true' />
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <ArrowRight size={20} className={styles.submitArrow} aria-hidden='true' />
                  <span>Sign In</span>
                </>
              )}
            </button>

            <div className={styles.or}>
              <span className={styles.orLine} />
              <span className={styles.orText}>or</span>
              <span className={styles.orLine} />
            </div>

            <button
              type='button'
              className={styles.otp}
              disabled
              aria-disabled='true'
              title='OTP sign-in requires SMS delivery to be configured.'
            >
              <svg width='18' height='18' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
                <path
                  d='M12 2.5 4.5 5.2v5.1c0 5 3.2 8.6 7.5 11.2 4.3-2.6 7.5-6.2 7.5-11.2V5.2L12 2.5Z'
                  stroke='currentColor'
                  strokeWidth='1.6'
                  strokeLinejoin='round'
                />
                <path d='m8.8 11.8 2.3 2.3 4.1-4.4' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' strokeLinejoin='round' />
              </svg>
              <span>Use OTP instead</span>
            </button>
          </form>

          <p className={styles.secure}>
            <Lock size={14} aria-hidden='true' />
            Secure access. Authorized personnel only.
          </p>
        </div>
      </main>
    </div>
  );
}
'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Eye, EyeOff, Loader2 } from 'lucide-react';

/**
 * Auth shell — Solomon's reference anatomy (pale mint-white, pill everything,
 * segmented sliding toggle, centred title) in Deemachiz theme:
 * brand red #ED3311 replaces the reference green. No OTP, no card.
 */

export function useToast() {
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = (msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3200);
  };
  const node = toast ? (
    <div
      role="status"
      className="fixed left-1/2 bottom-8 z-50 -translate-x-1/2 rounded-full bg-ink text-white text-sm font-medium px-5 py-3 shadow-lg animate-rise-in max-w-[90vw] text-center"
    >
      {toast}
    </div>
  ) : null;
  return { show, node };
}

function SegmentedToggle({ active }: { active: 'login' | 'register' }) {
  const router = useRouter();
  const [shown, setShown] = useState(active);
  const go = (target: 'login' | 'register') => {
    if (target === active) return;
    setShown(target);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => router.push(target === 'login' ? '/login' : '/register'), reduced ? 0 : 190);
  };
  return (
    <div
      role="tablist"
      aria-label="Sign in or sign up"
      className="relative grid grid-cols-2 rounded-full bg-pale p-1 h-[52px]"
    >
      <span
        aria-hidden
        className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-brand-500 shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
        style={{ transform: shown === 'register' ? 'translateX(100%)' : 'translateX(0)' }}
      />
      {(
        [
          ['login', 'Sign in'],
          ['register', 'Sign up'],
        ] as const
      ).map(([key, label]) => (
        <button
          key={key}
          role="tab"
          aria-selected={shown === key}
          onClick={() => go(key)}
          className={`relative z-10 rounded-full text-[15px] font-semibold transition-colors duration-200 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-page ${
            shown === key ? 'text-white' : 'text-ink/70 hover:text-ink'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function AuthShell({
  active,
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerHref,
  children,
}: {
  active: 'login' | 'register';
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkText: string;
  footerHref: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-dvh bg-page lg:grid lg:grid-cols-[1fr_1.05fr]">
      {/* Form column */}
      <div className="relative flex min-h-dvh flex-col px-6 pt-6 pb-10 sm:px-10 lg:justify-center lg:py-12">
        <Link
          href="/"
          aria-label="Back to store"
          className="absolute left-6 top-6 sm:left-10 lg:left-12 lg:top-10 flex h-11 w-11 items-center justify-center rounded-full bg-pale text-ink transition hover:bg-[#dde5db] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
        </Link>

        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center pt-16 lg:flex-none lg:pt-0 animate-rise-in motion-reduce:animate-none">
          <h1 className="text-center text-[26px] leading-tight font-bold tracking-tight text-ink">
            {title}
          </h1>
          <p className="mx-auto mt-2.5 max-w-[300px] text-center text-[13.5px] leading-relaxed text-ink/55">
            {subtitle}
          </p>

          <div className="mt-8">
            <SegmentedToggle active={active} />
          </div>

          <div className="mt-7">{children}</div>

          <p className="mt-10 text-center text-sm text-ink/55">
            {footerText}{' '}
            <Link
              href={footerHref}
              className="font-semibold text-brand-600 hover:text-brand-700 focus-visible:outline-none focus-visible:underline"
            >
              {footerLinkText}
            </Link>
          </p>
        </div>
      </div>

      {/* Desktop colour panel — store hero language, hidden on phone */}
      <aside aria-hidden className="relative hidden overflow-hidden bg-brand-500 lg:block">
        <span className="absolute left-1/2 top-14 -translate-x-1/2 font-display text-[11rem] xl:text-[13rem] leading-none tracking-tight text-white select-none">
          SLEEP
        </span>
        <Image
          src="/images/concept/hero-duvet.png"
          alt=""
          width={1400}
          height={953}
          priority
          className="absolute left-1/2 top-[34%] w-[82%] max-w-[720px] -translate-x-1/2 drop-shadow-2xl"
        />
        <p className="absolute bottom-12 left-0 right-0 text-center text-white/90 text-[15px] font-medium">
          Pillows you can throw before you buy them.
        </p>
      </aside>
    </main>
  );
}

export function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[13px] font-semibold text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] font-medium text-brand-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export const inputClass =
  'block h-[54px] w-full rounded-full border border-[#dde5dc] bg-white/70 px-5 text-[15px] text-ink placeholder:text-ink/35 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/15 aria-[invalid=true]:border-brand-500';

export function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
  placeholder,
  invalid,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  placeholder: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        name={id}
        type={show ? 'text' : 'password'}
        autoComplete={autoComplete}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={`${inputClass} pr-12`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink/40 transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );
}

export function SubmitButton({
  loading,
  loadingText,
  children,
  disabled,
}: {
  loading: boolean;
  loadingText: string;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-brand-500 text-[15px] font-semibold text-white shadow-sm transition hover:bg-brand-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-page"
    >
      {loading ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      aria-live="polite"
      className="rounded-full bg-brand-50 px-5 py-3 text-center text-sm font-medium text-brand-700"
    >
      {message}
    </div>
  );
}

export function SocialRow({ onTap }: { onTap: (provider: string) => void }) {
  return (
    <div>
      <div className="flex items-center gap-4" aria-hidden>
        <span className="h-px flex-1 bg-ink/10" />
        <span className="text-xs font-medium uppercase tracking-widest text-ink/40">or</span>
        <span className="h-px flex-1 bg-ink/10" />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onTap('Google')}
          className="flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-pale text-[15px] font-semibold text-ink transition hover:bg-[#dde5db] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
            <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z" />
            <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z" />
            <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z" />
            <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z" />
          </svg>
          Google
        </button>
        <button
          type="button"
          onClick={() => onTap('Apple')}
          className="flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-pale text-[15px] font-semibold text-ink transition hover:bg-[#dde5db] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-ink" aria-hidden>
            <path d="M17.05 12.54c-.03-2.89 2.36-4.27 2.47-4.34-1.35-1.97-3.44-2.24-4.18-2.27-1.78-.18-3.47 1.05-4.37 1.05-.9 0-2.29-1.02-3.77-1-1.94.03-3.72 1.13-4.72 2.86-2.01 3.49-.51 8.66 1.45 11.5.96 1.39 2.1 2.94 3.6 2.88 1.45-.06 2-.93 3.74-.93s2.24.93 3.77.9c1.56-.02 2.55-1.41 3.5-2.8 1.1-1.61 1.55-3.17 1.58-3.25-.04-.02-3.03-1.16-3.07-4.6zM14.16 4.06c.8-.97 1.34-2.31 1.19-3.65-1.15.05-2.55.77-3.38 1.74-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.64z" />
          </svg>
          Apple
        </button>
      </div>
    </div>
  );
}

export function useRememberedEmail() {
  const [remember, setRemember] = useState(false);
  const [initialEmail, setInitialEmail] = useState('');
  useEffect(() => {
    try {
      const saved = localStorage.getItem('deemachiz_remember_email');
      if (saved) {
        setInitialEmail(saved);
        setRemember(true);
      }
    } catch {}
  }, []);
  const persist = (email: string) => {
    try {
      if (remember) localStorage.setItem('deemachiz_remember_email', email.trim());
      else localStorage.removeItem('deemachiz_remember_email');
    } catch {}
  };
  return { remember, setRemember, initialEmail, persist };
}

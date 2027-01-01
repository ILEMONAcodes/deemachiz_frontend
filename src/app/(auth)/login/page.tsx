'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/lib/catalog';
import {
  AuthShell,
  Field,
  FormError,
  PasswordInput,
  SocialRow,
  SubmitButton,
  inputClass,
  useRememberedEmail,
  useToast,
} from '@/components/auth/AuthShell';

function LoginForm() {
  const { login } = useAuth();
  const searchParams = useSearchParams();
  const toast = useToast();
  const { remember, setRemember, initialEmail, persist } = useRememberedEmail();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialEmail) setEmail(initialEmail);
  }, [initialEmail]);

  const rawCallback = searchParams.get('callbackUrl');
  const callbackUrl = rawCallback ? decodeURIComponent(decodeURIComponent(rawCallback)) : null;
  const justRegistered = searchParams.get('registered') === 'true';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const formData = new URLSearchParams();
      formData.append('username', email.trim());
      formData.append('password', password);

      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Incorrect email or password');

      const token = data.access_token;
      const userRes = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const userData = userRes.ok ? await userRes.json() : null;

      persist(email);
      login(token, userData);

      const userRole = String(userData?.role || '').toLowerCase().trim();
      if (userRole === 'admin' || userRole === 'administrator') {
        window.location.href = callbackUrl && callbackUrl.startsWith('/') ? callbackUrl : '/admin';
      } else if (callbackUrl && callbackUrl.startsWith('/') && !callbackUrl.startsWith('/admin')) {
        window.location.href = callbackUrl;
      } else {
        window.location.href = '/';
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
      setLoading(false);
    }
  };

  return (
    <AuthShell
      active="login"
      title="Sign In"
      subtitle="Log in to track your orders and check out faster. New here? Create an account in a minute."
      footerText="Haven't any account?"
      footerLinkText="Sign Up"
      footerHref="/register"
    >
      {justRegistered && !error && (
        <p role="status" className="mb-5 rounded-full bg-card-mint/50 px-5 py-3 text-center text-sm font-medium text-ink">
          Account created — sign in to continue.
        </p>
      )}
      <form className="space-y-5" onSubmit={handleSubmit}>
        <FormError message={error} />
        <Field id="email" label="Email">
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email here"
            className={inputClass}
          />
        </Field>
        <Field id="password" label="Password">
          <PasswordInput
            id="password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            placeholder="Enter password"
          />
        </Field>

        <div className="flex items-center justify-between pt-0.5">
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-ink/70">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-[18px] w-[18px] rounded accent-[#ED3311] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={() => toast.show('Password reset is coming soon.')}
            className="min-h-[44px] text-sm font-semibold text-brand-600 hover:text-brand-700 focus-visible:outline-none focus-visible:underline"
          >
            Forgot password?
          </button>
        </div>

        <SubmitButton loading={loading} loadingText="Signing in…">
          Log In
        </SubmitButton>
      </form>

      <div className="mt-7">
        <SocialRow onTap={(p) => toast.show(`${p} sign-in is coming soon — use email for now.`)} />
      </div>
      {toast.node}
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-page">
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" aria-label="Loading" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

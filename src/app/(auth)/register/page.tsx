'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE_URL } from '@/lib/catalog';
import {
  AuthShell,
  Field,
  FormError,
  PasswordInput,
  SocialRow,
  SubmitButton,
  inputClass,
  useToast,
} from '@/components/auth/AuthShell';

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please check and try again.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to create account.');
      router.push('/login?registered=true');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      active="register"
      title="Sign Up"
      subtitle="Create your account to track orders, save your bag and check out in seconds."
      footerText="Already have an account?"
      footerLinkText="Sign In"
      footerHref="/login"
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <FormError message={errorMessage} />
        <Field id="fullName" label="Full name">
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
        </Field>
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
            autoComplete="new-password"
            placeholder="At least 6 characters"
          />
        </Field>
        <Field
          id="confirmPassword"
          label="Confirm password"
          error={passwordsMismatch ? 'Passwords do not match' : undefined}
        >
          <PasswordInput
            id="confirmPassword"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
            placeholder="Repeat your password"
            invalid={passwordsMismatch}
            describedBy={passwordsMismatch ? 'confirmPassword-error' : undefined}
          />
        </Field>

        <div className="pt-1">
          <SubmitButton loading={isLoading} loadingText="Creating account…" disabled={passwordsMismatch}>
            Create Account
          </SubmitButton>
        </div>
      </form>

      <div className="mt-7">
        <SocialRow onTap={(p) => toast.show(`${p} sign-up is coming soon — use email for now.`)} />
      </div>
      {toast.node}
    </AuthShell>
  );
}

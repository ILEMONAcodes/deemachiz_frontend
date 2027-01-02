'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE_URL } from '@/lib/catalog';

interface UserProfile {
  email: string;
  full_name?: string;
  created_at?: string;
}

export default function AccountPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Fetch user profile data or check auth token from localStorage/cookies
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    // Example fetch to your backend API route
    fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch user');
        return res.json();
      })
      .then((data) => {
        setUser(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        // Fallback or handle session expiration
      });
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center">
        <p className="text-sm font-medium text-neutral-500">Loading your account details...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full py-8 lg:max-w-[900px] lg:py-12">
      <h1 className="mb-6 text-[26px] font-bold tracking-tight text-ink lg:text-[32px]">My account</h1>
      
      <div className="mb-6 rounded-[24px] bg-white p-6 ring-1 ring-ink/5 lg:p-8">
        <h2 className="mb-5 text-lg font-bold text-ink">Profile information</h2>
        <div className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
            <span className="shrink-0 text-sm text-neutral-500 sm:w-32">Email</span>
            <span className="break-all text-[15px] font-medium text-ink">{user?.email || 'N/A'}</span>
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-6">
            <span className="shrink-0 text-sm text-neutral-500 sm:w-32">Full name</span>
            <span className="text-[15px] font-medium text-ink">{user?.full_name || 'Not provided'}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => {
            localStorage.removeItem('token');
            router.push('/login');
          }}
          className="inline-flex h-11 items-center rounded-full bg-brand-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

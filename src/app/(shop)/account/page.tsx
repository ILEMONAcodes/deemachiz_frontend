'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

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
      router.push('/auth/login');
      return;
    }

    // Example fetch to your backend API route
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://deemachiz-backend.onrender.com'}/users/me`, {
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
      <div className="flex justify-center items-center min-h-[60vh]">
        <p className="text-gray-600">Loading your account details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">My Account</h1>
      
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
        <div className="space-y-3">
          <div>
            <span className="text-gray-500 font-medium">Email: </span>
            <span className="text-gray-900">{user?.email || 'N/A'}</span>
          </div>
          <div>
            <span className="text-gray-500 font-medium">Full Name: </span>
            <span className="text-gray-900">{user?.full_name || 'Not provided'}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => {
            localStorage.removeItem('token');
            router.push('/auth/login');
          }}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
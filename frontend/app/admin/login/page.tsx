'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, ArrowLeft } from 'lucide-react';
import { useAdminLogin, useAdminMe } from '@/features/auth/hooks';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/FormControls';
import { useToast } from '@/components/ui/Toast';

export default function AdminLoginPage() {
  const router = useRouter();
  const toast = useToast();
  const { data: existingAdmin } = useAdminMe();
  const loginMutation = useAdminLogin();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (existingAdmin) {
      router.replace('/admin');
    }
  }, [existingAdmin, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (username.trim().length < 3 || password.length === 0) {
      setFormError('Please enter both your admin username and password.');
      return;
    }

    try {
      await loginMutation.mutateAsync({ username: username.trim(), password });
      toast.success('Welcome back to Mangaldeep Admin.');
      router.replace('/admin');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-border-soft bg-white shadow-elevated overflow-hidden">
        <div className="bg-maroon-dark px-8 py-8 text-center text-ivory">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-maroon">
            <Lock className="h-5 w-5 text-gold-light" />
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-wide">Mangaldeep</h1>
          <p className="mt-1 text-xs uppercase tracking-[0.22em] text-gold-light">Admin Access</p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-7 space-y-4">
          {formError && (
            <div className="rounded-xl border border-[#E3BDC0] bg-[#F8EAEB] px-3.5 py-2.5 text-xs font-medium text-danger">
              {formError}
            </div>
          )}

          <Input
            id="admin-username"
            label="Admin Username / ID"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter admin username"
            required
          />

          <Input
            id="admin-password"
            type="password"
            label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />

          <Button type="submit" size="lg" className="w-full mt-2" loading={loginMutation.isPending}>
            Sign In to Dashboard
          </Button>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-maroon"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Customer Catalog
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

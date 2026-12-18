'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAdminLogin, useAdminMe } from '@/features/auth/hooks';
import { Button, FieldWrapper, Input, useToast } from '@/components/ui';
import { baseInputClass } from '@/components/ui/FieldWrapper';
import { cn } from '@/lib/cn';

export default function AdminLoginPage() {
  const router = useRouter();
  const toast = useToast();
  const { data: existingAdmin } = useAdminMe();
  const loginMutation = useAdminLogin();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (existingAdmin) {
      router.replace('/admin');
    }
  }, [existingAdmin, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanUsername = username.trim();
    const cleanPassword = password.trim();

    if (cleanUsername.length < 3 || cleanPassword.length === 0) {
      setFormError('Please enter both your admin username and password.');
      return;
    }

    try {
      await loginMutation.mutateAsync({ username: cleanUsername, password: cleanPassword });
      toast.success('Signed in to Mangaldeep Admin');
      router.replace('/admin');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  return (
    <div className="min-h-screen bg-ivory-deep flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-border-soft bg-white shadow-elevated overflow-hidden">
        <div className="bg-maroon-dark px-8 py-8 text-center text-white">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 border border-white/15">
            <Lock className="h-5 w-5 text-white" strokeWidth={1.7} />
          </div>
          <div className="inline-block">
            <h1 className="font-sans text-3xl font-extrabold tracking-[-0.04em] lowercase leading-none">
              mangaldeep
            </h1>
            <p className="mt-1 text-[11px] text-gold-light text-right">by Ankit Patel</p>
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-7 space-y-4">
          {formError && (
            <div className="rounded-xl border border-[#F0CACA] bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-danger">
              {formError}
            </div>
          )}

          <Input
            id="admin-username"
            label="Admin username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter admin username"
            required
          />

          <FieldWrapper label="Password" htmlFor="admin-password" required>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className={cn(baseInputClass, 'h-10 pr-11')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted hover:text-charcoal hover:bg-ivory-deep cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.7} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.7} />
                )}
              </button>
            </div>
          </FieldWrapper>

          <Button type="submit" size="lg" className="w-full mt-2 rounded-xl" loading={loginMutation.isPending}>
            Sign in to dashboard
          </Button>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-maroon transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} />
              Back to catalog
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

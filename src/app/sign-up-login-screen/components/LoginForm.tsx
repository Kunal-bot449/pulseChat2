'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { toast } from 'sonner';

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormProps {
  onSwitchToSignup: () => void;
}

export default function LoginForm({ onSwitchToSignup }: LoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<LoginFormData>({
    defaultValues: { rememberMe: true },
  });

  // Listen for demo autofill
  useEffect(() => {
    const handler = (e: Event) => {
      const { email, pass } = (e as CustomEvent<{ email: string; pass: string }>).detail;
      setValue('email', email);
      setValue('password', pass);
    };
    window.addEventListener('demo-autofill', handler);
    return () => window.removeEventListener('demo-autofill', handler);
  }, [setValue]);

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      // Backend integration point: POST /api/auth/login
      // const res = await fetch('/api/auth/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   credentials: 'include',
      //   body: JSON.stringify({ email: data.email, password: data.password, rememberMe: data.rememberMe }),
      // });
      // const json = await res.json();
      // if (!res.ok) throw new Error(json.message || 'Login failed');

      // Mock successful login
      await new Promise((r) => setTimeout(r, 900));

      // Validate mock credentials
      const validEmails = ['alex@pulsechat.dev', 'priya@pulsechat.dev', 'admin@pulsechat.dev'];
      if (!validEmails.includes(data.email) || data.password.length < 6) {
        setError('email', {
          message: 'Invalid credentials — use the demo accounts below to sign in',
        });
        setIsLoading(false);
        return;
      }

      toast.success('Welcome back! Connecting to PulseChat…');
      router.push('/chat-screen');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError('email', { message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div>
        <h2 className="text-xl font-700 text-foreground mb-1">Welcome back</h2>
        <p className="text-sm text-muted-foreground">
          Sign in to your PulseChat account
        </p>
      </div>

      {/* Email */}
      <div className="space-y-1.5">
        <label htmlFor="login-email" className="block text-sm font-500 text-foreground">
          Email address
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={`input-base ${errors.email ? 'input-error' : ''}`}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Enter a valid email address',
            },
          })}
        />
        {errors.email && (
          <p className="text-xs text-danger mt-1">{errors.email.message}</p>
        )}
      </div>

      {/* Password */}
      <div className="space-y-1.5">
        <label htmlFor="login-password" className="block text-sm font-500 text-foreground">
          Password
        </label>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Your password"
            className={`input-base pr-10 ${errors.password ? 'input-error' : ''}`}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' },
            })}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-danger mt-1">{errors.password.message}</p>
        )}
      </div>

      {/* Remember me */}
      <div className="flex items-center gap-2">
        <input
          id="login-remember"
          type="checkbox"
          className="w-4 h-4 rounded accent-primary"
          {...register('rememberMe')}
        />
        <label htmlFor="login-remember" className="text-sm text-muted-foreground cursor-pointer">
          Keep me signed in for 7 days
        </label>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="btn-primary w-full py-3 text-base font-600"
        style={{ minHeight: '46px' }}
      >
        {isLoading ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <>
            <LogIn size={16} />
            Sign In
          </>
        )}
      </button>

      <p className="text-center text-sm text-muted-foreground">
        No account?{' '}
        <button
          type="button"
          onClick={onSwitchToSignup}
          className="text-secondary-foreground font-600 hover:text-primary transition-colors"
        >
          Create one free
        </button>
      </p>
    </form>
  );
}
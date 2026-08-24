'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, UserPlus, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

interface SignupFormData {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface SignupFormProps {
  onSwitchToLogin: () => void;
}

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: 'At least 8 characters', pass: password.length >= 8 },
    { label: 'Uppercase letter', pass: /[A-Z]/.test(password) },
    { label: 'Number or symbol', pass: /[0-9!@#$%^&*]/.test(password) },
  ];
  const score = checks.filter((c) => c.pass).length;
  const colors = ['bg-danger', 'bg-warning', 'bg-success'];
  const labels = ['Weak', 'Fair', 'Strong'];

  if (!password) return null;

  return (
    <div className="space-y-2 mt-2">
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={`strength-bar-${i}`}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i < score ? colors[score - 1] : 'bg-muted'
            }`}
          />
        ))}
      </div>
      {score > 0 && (
        <p className={`text-xs font-500 ${score === 3 ? 'text-success' : score === 2 ? 'text-warning' : 'text-danger'}`}>
          {labels[score - 1]} password
        </p>
      )}
      <div className="space-y-1">
        {checks.map((c) => (
          <div key={`check-${c.label}`} className="flex items-center gap-1.5">
            {c.pass ? (
              <CheckCircle2 size={12} className="text-success flex-shrink-0" />
            ) : (
              <XCircle size={12} className="text-muted-foreground flex-shrink-0" />
            )}
            <span className={`text-xs ${c.pass ? 'text-success' : 'text-muted-foreground'}`}>
              {c.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SignupForm({ onSwitchToLogin }: SignupFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<SignupFormData>();

  const passwordValue = watch('password', '');
  const displayNameValue = watch('displayName', '');

  // Listen for demo autofill (prefill email only for signup)
  useEffect(() => {
    const handler = (e: Event) => {
      const { email } = (e as CustomEvent<{ email: string; pass: string }>).detail;
      setValue('email', email);
    };
    window.addEventListener('demo-autofill', handler);
    return () => window.removeEventListener('demo-autofill', handler);
  }, [setValue]);

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true);
    try {
      // Backend integration point: POST /api/auth/register
      // const res = await fetch('/api/auth/register', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   credentials: 'include',
      //   body: JSON.stringify({
      //     displayName: data.displayName,
      //     email: data.email,
      //     password: data.password,
      //   }),
      // });
      // const json = await res.json();
      // if (!res.ok) throw new Error(json.message || 'Registration failed');

      await new Promise((r) => setTimeout(r, 1100));
      toast.success(`Welcome to PulseChat, ${data.displayName}! 🎉`);
      router.push('/chat-screen');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      setError('email', { message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div>
        <h2 className="text-xl font-700 text-foreground mb-1">Create your account</h2>
        <p className="text-sm text-muted-foreground">
          Join PulseChat — it&apos;s free and takes 30 seconds
        </p>
      </div>

      {/* Display Name */}
      <div className="space-y-1.5">
        <label htmlFor="signup-name" className="block text-sm font-500 text-foreground">
          Display name
        </label>
        <p className="text-xs text-muted-foreground">
          This is how others see you in rooms and DMs
        </p>
        <div className="relative">
          <input
            id="signup-name"
            type="text"
            autoComplete="nickname"
            placeholder="e.g. alex_dev"
            maxLength={32}
            className={`input-base pr-12 ${errors.displayName ? 'input-error' : ''}`}
            {...register('displayName', {
              required: 'Display name is required',
              minLength: { value: 2, message: 'Must be at least 2 characters' },
              maxLength: { value: 32, message: 'Must be 32 characters or fewer' },
              pattern: {
                value: /^[a-zA-Z0-9_\- ]+$/,
                message: 'Only letters, numbers, spaces, _ and - allowed',
              },
            })}
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground tabular-nums">
            {displayNameValue.length}/32
          </span>
        </div>
        {errors.displayName && (
          <p className="text-xs text-danger mt-1">{errors.displayName.message}</p>
        )}
      </div>

      {/* Email */}
      <div className="space-y-1.5">
        <label htmlFor="signup-email" className="block text-sm font-500 text-foreground">
          Email address
        </label>
        <input
          id="signup-email"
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
        <label htmlFor="signup-password" className="block text-sm font-500 text-foreground">
          Password
        </label>
        <div className="relative">
          <input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Create a strong password"
            className={`input-base pr-10 ${errors.password ? 'input-error' : ''}`}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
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
        <PasswordStrength password={passwordValue} />
      </div>

      {/* Confirm Password */}
      <div className="space-y-1.5">
        <label htmlFor="signup-confirm" className="block text-sm font-500 text-foreground">
          Confirm password
        </label>
        <div className="relative">
          <input
            id="signup-confirm"
            type={showConfirm ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repeat your password"
            className={`input-base pr-10 ${errors.confirmPassword ? 'input-error' : ''}`}
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (v) => v === passwordValue || 'Passwords do not match',
            })}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label={showConfirm ? 'Hide password' : 'Show password'}
          >
            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-xs text-danger mt-1">{errors.confirmPassword.message}</p>
        )}
      </div>

      {/* Terms */}
      <p className="text-xs text-muted-foreground">
        By creating an account you agree to our{' '}
        <span className="text-secondary-foreground cursor-pointer hover:text-primary transition-colors">
          Terms of Service
        </span>{' '}
        and{' '}
        <span className="text-secondary-foreground cursor-pointer hover:text-primary transition-colors">
          Privacy Policy
        </span>
        .
      </p>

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
            <UserPlus size={16} />
            Create Account
          </>
        )}
      </button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-secondary-foreground font-600 hover:text-primary transition-colors"
        >
          Sign in instead
        </button>
      </p>
    </form>
  );
}
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Loader2,
  Eye,
  EyeOff,
  AlertTriangle,
  Shield,
  Monitor,
  Smartphone,
  Globe,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const mockSessions = [
  {
    id: 'sess-001',
    device: 'Chrome on Windows 11',
    icon: 'monitor' as const,
    ip: '103.21.44.x',
    location: 'Mumbai, IN',
    lastActive: 'Active now',
    isCurrent: true,
  },
  {
    id: 'sess-002',
    device: 'Firefox on macOS',
    icon: 'monitor' as const,
    ip: '49.205.12.x',
    location: 'Bangalore, IN',
    lastActive: '2h ago',
    isCurrent: false,
  },
  {
    id: 'sess-003',
    device: 'Safari on iPhone 15',
    icon: 'mobile' as const,
    ip: '103.21.44.x',
    location: 'Mumbai, IN',
    lastActive: 'Yesterday, 21:30',
    isCurrent: false,
  },
];

function SessionDeviceIcon({ type }: { type: 'monitor' | 'mobile' }) {
  if (type === 'mobile') return <Smartphone size={16} className="text-muted-foreground" />;
  return <Monitor size={16} className="text-muted-foreground" />;
}

export default function SecuritySettings() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessions, setSessions] = useState(mockSessions);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<PasswordFormData>();

  const newPasswordValue = watch('newPassword', '');

  const onSubmit = async (data: PasswordFormData) => {
    setIsLoading(true);
    try {
      // Backend integration point: POST /api/auth/change-password
      // { currentPassword, newPassword }
      // On success: all other sessions revoked, current session kept
      await new Promise((r) => setTimeout(r, 1000));

      // Mock: reject if current password doesn't match demo
      if (data.currentPassword !== 'Demo@2026!' && data.currentPassword !== 'Admin@2026!') {
        setError('currentPassword', { message: 'Current password is incorrect' });
        setIsLoading(false);
        return;
      }

      // Revoke all non-current sessions from UI
      setSessions((prev) => prev.filter((s) => s.isCurrent));
      reset();
      toast.success('Password changed — all other sessions have been signed out');
    } catch {
      toast.error('Failed to change password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const revokeSession = async (sessionId: string) => {
    setRevokingId(sessionId);
    try {
      // Backend integration point: DELETE /api/auth/sessions/:sessionId
      await new Promise((r) => setTimeout(r, 600));
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      toast.success('Session revoked successfully');
    } catch {
      toast.error('Failed to revoke session');
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Change password */}
      <div className="glass-panel rounded-2xl p-6 shadow-card">
        <div className="flex items-center gap-2.5 mb-1">
          <Shield size={18} className="text-secondary-foreground" />
          <h2 className="text-lg font-700 text-foreground">Change Password</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          Choose a strong password. After changing, you will remain signed in on this device only.
        </p>

        {/* Warning banner */}
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-warning/10 border border-warning/30 mb-6">
          <AlertTriangle size={16} className="text-warning flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-600 text-warning">All other active sessions will be revoked</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Any devices currently signed in (except this one) will be immediately signed out for security.
              This is enforced by the server and cannot be bypassed.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {/* Current password */}
          <div className="space-y-1.5">
            <label htmlFor="current-password" className="block text-sm font-500 text-foreground">
              Current password
            </label>
            <div className="relative">
              <input
                id="current-password"
                type={showCurrent ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your current password"
                className={`input-base pr-10 ${errors.currentPassword ? 'input-error' : ''}`}
                {...register('currentPassword', {
                  required: 'Current password is required',
                })}
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={showCurrent ? 'Hide password' : 'Show password'}
              >
                {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.currentPassword && (
              <p className="text-xs text-danger">{errors.currentPassword.message}</p>
            )}
          </div>

          {/* New password */}
          <div className="space-y-1.5">
            <label htmlFor="new-password" className="block text-sm font-500 text-foreground">
              New password
            </label>
            <p className="text-xs text-muted-foreground">
              At least 8 characters with uppercase, number, or symbol
            </p>
            <div className="relative">
              <input
                id="new-password"
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="New strong password"
                className={`input-base pr-10 ${errors.newPassword ? 'input-error' : ''}`}
                {...register('newPassword', {
                  required: 'New password is required',
                  minLength: { value: 8, message: 'Must be at least 8 characters' },
                  validate: (v) =>
                    v !== watch('currentPassword') ||
                    'New password must differ from current password',
                })}
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={showNew ? 'Hide password' : 'Show password'}
              >
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.newPassword && (
              <p className="text-xs text-danger">{errors.newPassword.message}</p>
            )}
            {/* Strength bars */}
            {newPasswordValue && (
              <div className="flex gap-1 mt-1">
                {[0, 1, 2].map((i) => {
                  const score = [
                    newPasswordValue.length >= 8,
                    /[A-Z]/.test(newPasswordValue),
                    /[0-9!@#$%^&*]/.test(newPasswordValue),
                  ].filter(Boolean).length;
                  return (
                    <div
                      key={`new-strength-${i}`}
                      className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                        i < score
                          ? score === 3 ? 'bg-success' : score === 2 ? 'bg-warning' : 'bg-danger' :'bg-muted'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Confirm new password */}
          <div className="space-y-1.5">
            <label htmlFor="confirm-new-password" className="block text-sm font-500 text-foreground">
              Confirm new password
            </label>
            <div className="relative">
              <input
                id="confirm-new-password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repeat new password"
                className={`input-base pr-10 ${errors.confirmPassword ? 'input-error' : ''}`}
                {...register('confirmPassword', {
                  required: 'Please confirm your new password',
                  validate: (v) => v === newPasswordValue || 'Passwords do not match',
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
              <p className="text-xs text-danger">{errors.confirmPassword.message}</p>
            )}
            {!errors.confirmPassword && watch('confirmPassword') && watch('confirmPassword') === newPasswordValue && (
              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={12} className="text-success" />
                <p className="text-xs text-success">Passwords match</p>
              </div>
            )}
          </div>

          {isDirty && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-warning/10 border border-warning/30">
              <span className="w-1.5 h-1.5 rounded-full bg-warning flex-shrink-0" />
              <p className="text-xs text-warning font-500">Unsaved changes — other sessions will be revoked on save</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !isDirty}
            className="btn-primary px-5 py-2.5"
            style={{ minWidth: '160px' }}
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                <Shield size={16} />
                Change Password
              </>
            )}
          </button>
        </form>
      </div>

      {/* Active sessions */}
      <div className="glass-panel rounded-2xl p-6 shadow-card">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-base font-700 text-foreground">Active Sessions</h3>
          <span className="text-xs text-muted-foreground tabular-nums">
            {sessions.length} session{sessions.length !== 1 ? 's' : ''}
          </span>
        </div>
        <p className="text-sm text-muted-foreground mb-5">
          These devices are currently signed in to your account. Revoke any session you don&apos;t recognise.
        </p>

        <div className="space-y-3">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${
                session.isCurrent
                  ? 'border-primary/30 bg-primary/5' :'border-border bg-muted/20 hover:bg-muted/30'
              }`}
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center">
                <SessionDeviceIcon type={session.icon} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-600 text-foreground">{session.device}</p>
                  {session.isCurrent && (
                    <span className="text-2xs px-1.5 py-0.5 rounded-full bg-success/20 text-success font-600">
                      This device
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Globe size={11} />
                    {session.ip} · {session.location}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {session.lastActive}
                  </span>
                </div>
              </div>
              {!session.isCurrent && (
                <button
                  onClick={() => revokeSession(session.id)}
                  disabled={revokingId === session.id}
                  className="btn-danger flex-shrink-0 px-3 py-1.5 text-xs"
                  title="Revoke this session — device will be signed out immediately"
                >
                  {revokingId === session.id ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <>
                      <Trash2 size={13} />
                      Revoke
                    </>
                  )}
                </button>
              )}
            </div>
          ))}

          {sessions.length === 1 && sessions[0].isCurrent && (
            <p className="text-xs text-muted-foreground text-center py-2">
              Only this device is signed in
            </p>
          )}
        </div>

        {sessions.filter((s) => !s.isCurrent).length > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <button
              onClick={async () => {
                // Backend integration point: DELETE /api/auth/sessions (revoke all except current)
                await new Promise((r) => setTimeout(r, 700));
                setSessions((prev) => prev.filter((s) => s.isCurrent));
                toast.success('All other sessions have been revoked');
              }}
              className="btn-danger w-full py-2.5 text-sm"
            >
              <Trash2 size={15} />
              Revoke All Other Sessions
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, Save, CheckCircle2, User } from 'lucide-react';
import { toast } from 'sonner';

interface ProfileFormData {
  displayName: string;
}

export default function ProfileSettings() {
  const [isLoading, setIsLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    defaultValues: { displayName: 'alex_dev' },
  });

  const displayNameValue = watch('displayName', 'alex_dev');

  const onSubmit = async (data: ProfileFormData) => {
    setIsLoading(true);
    try {
      // Backend integration point: PATCH /api/users/me { displayName }
      await new Promise((r) => setTimeout(r, 800));
      setSaved(true);
      toast.success('Display name updated successfully');
      setTimeout(() => setSaved(false), 3000);
    } catch {
      toast.error('Failed to update display name. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 shadow-card">
        <h2 className="text-lg font-700 text-foreground mb-1">Profile</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Your display name is visible to everyone in public rooms and DMs
        </p>

        {/* Avatar section */}
        <div className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-muted/30 border border-border">
          <div className="relative">
            <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-xl font-700 text-white">
              AD
            </div>
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-card status-online" />
          </div>
          <div>
            <p className="text-base font-600 text-foreground">{displayNameValue || 'alex_dev'}</p>
            <p className="text-sm text-muted-foreground">alex@pulsechat.dev</p>
            <p className="text-xs text-muted-foreground mt-1">
              Member since Aug 2026 · Avatar initials auto-generated
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {/* Display name */}
          <div className="space-y-1.5">
            <label htmlFor="display-name" className="block text-sm font-500 text-foreground">
              Display name
            </label>
            <p className="text-xs text-muted-foreground">
              2–32 characters. Letters, numbers, spaces, underscores, and hyphens only.
            </p>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <User size={15} />
              </div>
              <input
                id="display-name"
                type="text"
                maxLength={32}
                className={`input-base pl-9 pr-14 ${errors.displayName ? 'input-error' : ''}`}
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
              <p className="text-xs text-danger">{errors.displayName.message}</p>
            )}
          </div>

          {/* Email (read-only) */}
          <div className="space-y-1.5">
            <label htmlFor="profile-email" className="block text-sm font-500 text-foreground">
              Email address
            </label>
            <p className="text-xs text-muted-foreground">
              Email cannot be changed. Contact support if you need to update it.
            </p>
            <input
              id="profile-email"
              type="email"
              value="alex@pulsechat.dev"
              readOnly
              className="input-base opacity-50 cursor-not-allowed"
            />
          </div>

          {/* Unsaved changes banner */}
          {isDirty && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-warning/10 border border-warning/30">
              <span className="w-1.5 h-1.5 rounded-full bg-warning flex-shrink-0" />
              <p className="text-xs text-warning font-500">You have unsaved changes</p>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isLoading || !isDirty}
              className="btn-primary px-5 py-2.5"
              style={{ minWidth: '140px' }}
            >
              {isLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : saved ? (
                <>
                  <CheckCircle2 size={16} />
                  Saved
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
            {saved && (
              <p className="text-xs text-success font-500 fade-in">
                ✓ Display name updated
              </p>
            )}
          </div>
        </form>
      </div>

      {/* Account info card */}
      <div className="glass-panel rounded-2xl p-6 shadow-card">
        <h3 className="text-base font-600 text-foreground mb-4">Account Information</h3>
        <div className="space-y-3">
          {[
            { label: 'User ID', value: 'usr_a7f3k9m2', mono: true },
            { label: 'Account created', value: 'Aug 1, 2026' },
            { label: 'Session expires', value: 'Aug 30, 2026 (7-day rolling)' },
            { label: 'Last sign-in', value: 'Aug 23, 2026 at 15:08' },
          ].map((row) => (
            <div key={`info-${row.label}`} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <span className="text-sm text-muted-foreground">{row.label}</span>
              <span className={`text-sm font-500 text-foreground ${row.mono ? 'font-mono text-xs' : ''}`}>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
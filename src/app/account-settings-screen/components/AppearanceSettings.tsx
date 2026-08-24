'use client';

import React, { useState } from 'react';
import { Loader2, Save, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

function ThemeToggle({
  enabled,
  onChange,
  label,
}: {
  enabled: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={() => onChange(!enabled)}
      className={`theme-toggle ${enabled ? 'on' : 'off'}`}
    >
      <span className="theme-toggle-knob" />
    </button>
  );
}

export default function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const isDark = theme === 'dark';
  const isLight = theme === 'light';

  const handleDarkToggle = (v: boolean) => {
    if (v) { setTheme('dark'); setIsDirty(true); }
  };

  const handleLightToggle = (v: boolean) => {
    if (v) { setTheme('light'); setIsDirty(true); }
  };

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    setIsDirty(false);
    setIsSaving(false);
  };

  return (
    <div className="space-y-6">
      {/* Account Settings card — matches reference image */}
      <div className="rounded-2xl p-6 shadow-card" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
        <h2 className="text-lg font-bold mb-5" style={{ color: 'var(--foreground)' }}>Account Settings</h2>

        {/* Display Name */}
        <div className="mb-4">
          <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--foreground)' }}>
            Display Name
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Display Name"
              defaultValue="alex_dev"
              className="input-base pr-10"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }}>
              ✏️
            </span>
          </div>
        </div>

        {/* Change Password */}
        <div className="mb-5">
          <label className="block text-sm font-semibold mb-1.5" style={{ color: 'var(--foreground)' }}>
            Change Password
          </label>
          <input
            type="password"
            placeholder="Current Password"
            className="input-base mb-2"
          />
          <input
            type="password"
            placeholder="New Password"
            className="input-base"
          />
        </div>

        {/* Theme section */}
        <div>
          <p className="text-sm font-semibold mb-3" style={{ color: 'var(--foreground)' }}>Theme</p>

          <div className="space-y-3">
            {/* Dark Mode row */}
            <div className="flex items-center justify-between py-2 px-3 rounded-lg" style={{ background: 'var(--muted)' }}>
              <div className="flex items-center gap-2.5">
                <Moon size={16} style={{ color: 'var(--muted-foreground)' }} />
                <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>Dark Mode</span>
              </div>
              <ThemeToggle enabled={isDark} onChange={handleDarkToggle} label="Enable dark mode" />
            </div>

            {/* Light Mode row */}
            <div className="flex items-center justify-between py-2 px-3 rounded-lg" style={{ background: 'var(--muted)' }}>
              <div className="flex items-center gap-2.5">
                <Sun size={16} style={{ color: 'var(--muted-foreground)' }} />
                <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>Light Mode</span>
              </div>
              <ThemeToggle enabled={isLight} onChange={handleLightToggle} label="Enable light mode" />
            </div>
          </div>
        </div>
      </div>

      {/* Save */}
      {isDirty && (
        <div className="flex items-center justify-between px-4 py-3 rounded-xl slide-up" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <p className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>Unsaved changes</p>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn-primary px-4 py-2 text-sm"
          >
            {isSaving ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <><Save size={15} /> Save</>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
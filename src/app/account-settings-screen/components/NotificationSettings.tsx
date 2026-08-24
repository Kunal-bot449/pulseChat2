'use client';

import React, { useState } from 'react';
import { Bell, BellOff, Volume2, VolumeX, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';

interface NotifSetting {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

const initialSettings: NotifSetting[] = [
  {
    id: 'notif-browser',
    label: 'Browser notifications',
    description: 'Show desktop alerts when you receive a message while the tab is in the background',
    enabled: true,
  },
  {
    id: 'notif-dm',
    label: 'Direct message alerts',
    description: 'Always notify for new DMs, even when you are active in another room',
    enabled: true,
  },
  {
    id: 'notif-mention',
    label: 'Mentions in rooms',
    description: 'Notify when someone uses @your_name in a public room',
    enabled: true,
  },
  {
    id: 'notif-join-leave',
    label: 'Join / leave notices',
    description: 'Show system messages when users join or leave the current room',
    enabled: false,
  },
  {
    id: 'notif-edit',
    label: 'Message edits',
    description: 'Highlight messages that have been edited since you last read them',
    enabled: false,
  },
];

const soundOptions = [
  { id: 'sound-default', label: 'Default ping', value: 'default' },
  { id: 'sound-soft', label: 'Soft chime', value: 'soft' },
  { id: 'sound-none', label: 'Silent', value: 'none' },
];

function Toggle({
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
      className={`relative inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background ${
        enabled ? 'bg-primary' : 'bg-muted'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          enabled ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export default function NotificationSettings() {
  const [settings, setSettings] = useState<NotifSetting[]>(initialSettings);
  const [sound, setSound] = useState('default');
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const toggleSetting = (id: string, value: boolean) => {
    setSettings((prev) => prev.map((s) => (s.id === id ? { ...s, enabled: value } : s)));
    setIsDirty(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Backend integration point: PATCH /api/users/me/preferences { notifications: settings, sound }
      await new Promise((r) => setTimeout(r, 700));
      setIsDirty(false);
      toast.success('Notification preferences saved');
    } catch {
      toast.error('Failed to save preferences');
    } finally {
      setIsSaving(false);
    }
  };

  const browserNotifEnabled = settings.find((s) => s.id === 'notif-browser')?.enabled;

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 shadow-card">
        <div className="flex items-center gap-2.5 mb-1">
          <Bell size={18} className="text-secondary-foreground" />
          <h2 className="text-lg font-700 text-foreground">Notifications</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          Control what PulseChat notifies you about and how
        </p>

        {/* Browser permission notice */}
        {browserNotifEnabled && (
          <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-accent/10 border border-accent/30 mb-6">
            <Bell size={15} className="text-accent flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-600 text-accent">Browser permission required</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                To receive desktop notifications, allow PulseChat access when your browser prompts.
                Notifications only appear when the tab is not focused.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-1">
          {settings.map((setting) => (
            <div
              key={setting.id}
              className="flex items-start justify-between gap-4 py-4 border-b border-border last:border-0"
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="mt-0.5 flex-shrink-0">
                  {setting.enabled ? (
                    <Bell size={15} className="text-secondary-foreground" />
                  ) : (
                    <BellOff size={15} className="text-muted-foreground" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-500 text-foreground">{setting.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    {setting.description}
                  </p>
                </div>
              </div>
              <Toggle
                enabled={setting.enabled}
                onChange={(v) => toggleSetting(setting.id, v)}
                label={setting.label}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Sound */}
      <div className="glass-panel rounded-2xl p-6 shadow-card">
        <div className="flex items-center gap-2.5 mb-1">
          <Volume2 size={18} className="text-secondary-foreground" />
          <h3 className="text-base font-700 text-foreground">Notification Sound</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-5">
          Choose the sound played when you receive a new message
        </p>

        <div className="space-y-2">
          {soundOptions.map((opt) => (
            <label
              key={opt.id}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                sound === opt.value
                  ? 'border-primary/50 bg-primary/5' :'border-border hover:bg-muted/30'
              }`}
            >
              <input
                type="radio"
                name="notification-sound"
                value={opt.value}
                checked={sound === opt.value}
                onChange={() => { setSound(opt.value); setIsDirty(true); }}
                className="accent-primary"
              />
              <div className="flex items-center gap-2.5 flex-1">
                {opt.value === 'none' ? (
                  <VolumeX size={15} className="text-muted-foreground" />
                ) : (
                  <Volume2 size={15} className="text-secondary-foreground" />
                )}
                <span className="text-sm font-500 text-foreground">{opt.label}</span>
              </div>
              {sound === opt.value && (
                <span className="text-xs text-primary font-600">Selected</span>
              )}
            </label>
          ))}
        </div>
      </div>

      {/* Save */}
      {isDirty && (
        <div className="flex items-center justify-between px-4 py-3 rounded-xl glass-panel border border-warning/30 slide-up">
          <p className="text-sm text-warning font-500">You have unsaved changes</p>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn-primary px-4 py-2 text-sm"
          >
            {isSaving ? <Loader2 size={15} className="animate-spin" /> : <><Save size={15} /> Save</>}
          </button>
        </div>
      )}
    </div>
  );
}
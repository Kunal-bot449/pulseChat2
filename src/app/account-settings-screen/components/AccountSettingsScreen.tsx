'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Shield,
  Bell,
  Palette,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import ProfileSettings from './ProfileSettings';
import SecuritySettings from './SecuritySettings';
import NotificationSettings from './NotificationSettings';
import AppearanceSettings from './AppearanceSettings';

type Tab = 'profile' | 'security' | 'notifications' | 'appearance';

const tabs: { id: Tab; label: string; icon: React.ElementType; badge?: number }[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield, badge: 3 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
];

export default function AccountSettingsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeTabData = tabs.find((t) => t.id === activeTab)!;

  return (
    <div className="min-h-screen" style={{ background: 'var(--background)' }}>
      {/* Top bar */}
      <header
        className="flex items-center gap-4 px-6 py-4 border-b border-border sticky top-0 z-10"
        style={{ background: 'var(--card)' }}
      >
        <button
          onClick={() => router.push('/chat-screen')}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group"
          aria-label="Back to chat"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-0.5 transition-transform" />
          <span className="text-sm font-500 hidden sm:block">Back to Chat</span>
        </button>

        <div className="flex items-center gap-2.5 ml-2">
          <AppLogo size={28} />
          <span className="text-sm font-700 text-foreground hidden sm:block">PulseChat</span>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-3">
          <div className="relative flex-shrink-0">
            <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-700 text-white">
              AD
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-card status-online" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-600 text-foreground">alex_dev</p>
            <p className="text-xs text-muted-foreground">alex@pulsechat.dev</p>
          </div>
        </div>
      </header>

      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-700 text-foreground">Account Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your profile, security, and preferences
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Settings nav — desktop */}
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <nav className="space-y-0.5">
              {tabs.map((tab) => (
                <button
                  key={`settings-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`settings-tab w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left ${
                    activeTab === tab.id
                      ? 'settings-tab-active' :'text-muted-foreground'
                  }`}
                >
                  <tab.icon size={16} className="flex-shrink-0" />
                  <span className="text-sm font-500 flex-1">{tab.label}</span>
                  {tab.badge && (
                    <span className="unread-badge">{tab.badge}</span>
                  )}
                </button>
              ))}
            </nav>
          </aside>

          {/* Mobile tab selector */}
          <div className="lg:hidden">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl glass-panel"
            >
              <div className="flex items-center gap-2.5">
                <activeTabData.icon size={16} className="text-secondary-foreground" />
                <span className="text-sm font-600 text-foreground">{activeTabData.label}</span>
              </div>
              <ChevronRight
                size={16}
                className={`text-muted-foreground transition-transform ${mobileMenuOpen ? 'rotate-90' : ''}`}
              />
            </button>
            {mobileMenuOpen && (
              <div className="mt-2 rounded-xl glass-panel overflow-hidden">
                {tabs.map((tab) => (
                  <button
                    key={`mobile-tab-${tab.id}`}
                    onClick={() => { setActiveTab(tab.id); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-border last:border-0 transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary/10 text-foreground'
                        : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                    }`}
                  >
                    <tab.icon size={16} className="flex-shrink-0" />
                    <span className="text-sm font-500 flex-1">{tab.label}</span>
                    {tab.badge && <span className="unread-badge">{tab.badge}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Content */}
          <main className="flex-1 min-w-0">
            <div className="fade-in">
              {activeTab === 'profile' && <ProfileSettings />}
              {activeTab === 'security' && <SecuritySettings />}
              {activeTab === 'notifications' && <NotificationSettings />}
              {activeTab === 'appearance' && <AppearanceSettings />}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
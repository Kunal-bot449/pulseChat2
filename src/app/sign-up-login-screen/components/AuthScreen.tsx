'use client';

import React, { useState } from 'react';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import AppLogo from '@/components/ui/AppLogo';
import {
  MessageCircle,
  Users,
  Shield,
  Zap,
  FileText,
  Bell,
} from 'lucide-react';

const features = [
  {
    icon: MessageCircle,
    title: 'Real-time messaging',
    desc: 'Instant delivery with typing indicators and read receipts',
  },
  {
    icon: Users,
    title: 'Public rooms & DMs',
    desc: 'Join General, Study, Gaming or create your own room',
  },
  {
    icon: Shield,
    title: 'Secure sessions',
    desc: 'JWT-signed cookies, bcrypt passwords, 7-day sessions',
  },
  {
    icon: Zap,
    title: 'File sharing',
    desc: 'PNG, JPEG, GIF, PDF, TXT up to 5 MB per upload',
  },
  {
    icon: Bell,
    title: 'Browser notifications',
    desc: 'Never miss a message even when the tab is in background',
  },
  {
    icon: FileText,
    title: 'Message history',
    desc: 'Persistent storage — conversations survive restarts',
  },
];

export default function AuthScreen() {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--background)' }}>
      {/* Ambient blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="blob-primary absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-60" />
        <div className="blob-secondary absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-40" />
      </div>

      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between w-[520px] xl:w-[580px] flex-shrink-0 p-10 xl:p-14 relative z-10">
        <div className="flex items-center gap-3">
          <AppLogo size={40} />
          <span className="font-bold text-xl tracking-tight text-foreground">
            PulseChat
          </span>
        </div>

        <div className="space-y-8">
          <div>
            <h1 className="text-hero-xl text-foreground text-balance mb-4">
              Where communities{' '}
              <span className="text-transparent bg-clip-text gradient-primary">
                come alive
              </span>
            </h1>
            <p className="text-muted-foreground text-base leading-relaxed">
              Real-time messaging with persistent history, file sharing, and
              private conversations — all secured with modern auth.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {features.map((f) => (
              <div
                key={`feature-${f.title}`}
                className="flex items-start gap-3 p-3 rounded-lg glass-panel-light"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                  <f.icon size={16} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-600 text-foreground">{f.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          © 2026 PulseChat · Portfolio Project · Node.js + Socket.IO + SQLite
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <AppLogo size={36} />
            <span className="font-bold text-lg tracking-tight text-foreground">
              PulseChat
            </span>
          </div>

          {/* Tab switcher */}
          <div className="glass-panel rounded-2xl p-1 flex mb-6 shadow-card">
            <button
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-2.5 text-sm font-600 rounded-xl transition-all duration-200 ${
                activeTab === 'login' ?'gradient-primary text-white shadow-glow-sm' :'text-muted-foreground hover:text-foreground'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setActiveTab('signup')}
              className={`flex-1 py-2.5 text-sm font-600 rounded-xl transition-all duration-200 ${
                activeTab === 'signup' ?'gradient-primary text-white shadow-glow-sm' :'text-muted-foreground hover:text-foreground'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Form */}
          <div className="glass-panel rounded-2xl p-6 xl:p-8 shadow-card">
            {activeTab === 'login' ? (
              <LoginForm onSwitchToSignup={() => setActiveTab('signup')} />
            ) : (
              <SignupForm onSwitchToLogin={() => setActiveTab('login')} />
            )}
          </div>

          {/* Demo credentials */}
          <DemoCredentials onAutofill={(email, pass) => {
            // Store for form autofill — forms read from this
            if (typeof window !== 'undefined') {
              (window as Window & { __demoEmail?: string; __demoPass?: string }).__demoEmail = email;
              (window as Window & { __demoEmail?: string; __demoPass?: string }).__demoPass = pass;
              window.dispatchEvent(new CustomEvent('demo-autofill', { detail: { email, pass } }));
            }
          }} />
        </div>
      </div>
    </div>
  );
}

function DemoCredentials({
  onAutofill,
}: {
  onAutofill: (email: string, pass: string) => void;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  const accounts = [
    { role: 'User', email: 'alex@pulsechat.dev', password: 'Demo@2026!' },
    { role: 'User', email: 'priya@pulsechat.dev', password: 'Demo@2026!' },
    { role: 'Admin', email: 'admin@pulsechat.dev', password: 'Admin@2026!' },
  ];

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="mt-4 glass-panel rounded-xl p-4 shadow-card-sm">
      <p className="text-xs font-600 text-muted-foreground uppercase tracking-wider mb-3">
        Demo Accounts
      </p>
      <div className="space-y-2">
        {accounts.map((acc) => (
          <div
            key={`demo-${acc.email}`}
            className="flex items-center justify-between gap-2 py-1.5 px-2 rounded-lg hover:bg-muted/50 transition-colors group"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-2xs font-700 px-1.5 py-0.5 rounded bg-primary/20 text-secondary-foreground flex-shrink-0">
                {acc.role}
              </span>
              <span className="text-xs text-foreground font-mono truncate">
                {acc.email}
              </span>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={() => copyToClipboard(acc.password, `pass-${acc.email}`)}
                className="text-2xs px-2 py-1 rounded bg-muted text-muted-foreground hover:text-foreground hover:bg-primary/20 transition-colors"
                title="Copy password"
              >
                {copied === `pass-${acc.email}` ? '✓' : acc.password}
              </button>
              <button
                onClick={() => onAutofill(acc.email, acc.password)}
                className="text-2xs px-2 py-1 rounded gradient-primary text-white font-600 hover:opacity-90 transition-opacity"
              >
                Use
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
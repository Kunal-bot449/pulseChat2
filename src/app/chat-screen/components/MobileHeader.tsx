'use client';

import React from 'react';
import { Menu, Users } from 'lucide-react';

interface MobileHeaderProps {
  title: string;
  onToggleSidebar: () => void;
  onToggleUsers: () => void;
  usersPanelOpen: boolean;
  activeTab?: 'public' | 'private';
  onTabChange?: (tab: 'public' | 'private') => void;
}

export default function MobileHeader({
  title,
  onToggleSidebar,
  onToggleUsers,
  usersPanelOpen,
  activeTab = 'public',
  onTabChange,
}: MobileHeaderProps) {
  return (
    <div
      className="flex flex-col border-b lg:hidden flex-shrink-0"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg transition-colors"
          style={{ color: 'var(--muted-foreground)' }}
          aria-label="Open sidebar"
        >
          <Menu size={18} />
        </button>
        <span className="flex-1 text-sm font-bold truncate" style={{ color: 'var(--foreground)' }}>
          {title}
        </span>
        <button
          onClick={onToggleUsers}
          className="p-2 rounded-lg transition-colors"
          style={{ color: usersPanelOpen ? 'var(--primary)' : 'var(--muted-foreground)' }}
          aria-label="Toggle users panel"
        >
          <Users size={18} />
        </button>
      </div>

      {/* PUBLIC / PRIVATE tabs on mobile */}
      {onTabChange && (
        <div className="px-4 pb-2">
          <div className="pub-priv-tabs">
            <button
              className={`pub-priv-tab ${activeTab === 'public' ? 'active' : ''}`}
              onClick={() => onTabChange('public')}
            >
              Public
            </button>
            <button
              className={`pub-priv-tab ${activeTab === 'private' ? 'active' : ''}`}
              onClick={() => onTabChange('private')}
            >
              Private
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
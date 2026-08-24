'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Settings, LogOut, X, Search } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import type { Room, DirectMessage } from './types';

interface RoomsSidebarProps {
  rooms: Room[];
  dms: DirectMessage[];
  activeRoomId: string;
  activeDMId: string | null;
  onSelectRoom: (id: string) => void;
  onSelectDM: (id: string) => void;
  onCreateRoom: (name: string) => void;
  onClose: () => void;
}

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'now';
  if (diffMin < 60) return `${diffMin}m`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h`;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function UserAvatar({ initials, online }: { initials: string; online: boolean }) {
  return (
    <div className="relative flex-shrink-0">
      <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-white">
        {initials}
      </div>
      <span
        className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-card ${
          online ? 'status-online' : 'status-offline'
        }`}
      />
    </div>
  );
}

export default function RoomsSidebar({
  rooms,
  dms,
  activeRoomId,
  activeDMId,
  onSelectRoom,
  onSelectDM,
  onCreateRoom,
  onClose,
}: RoomsSidebarProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'public' | 'private'>('public');
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const navItemsRef = useRef<HTMLButtonElement[]>([]);

  const totalUnread =
    rooms.reduce((s, r) => s + r.unreadCount, 0) + dms.reduce((s, d) => s + d.unreadCount, 0);

  const filteredRooms = rooms.filter((r) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredDMs = dms.filter((d) =>
    d.withUser.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateRoom = () => {
    const trimmed = newRoomName.trim();
    if (!trimmed || trimmed.length < 2) return;
    onCreateRoom(trimmed);
    setNewRoomName('');
    setShowCreateRoom(false);
  };

  const registerNavItem = useCallback((el: HTMLButtonElement | null, index: number) => {
    if (el) navItemsRef.current[index] = el;
  }, []);

  useEffect(() => {
    navItemsRef.current = [];
  }, [filteredRooms.length, filteredDMs.length]);

  let navIndex = 0;

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--sidebar-bg)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2.5">
          <AppLogo size={26} />
          <div>
            <span className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>PulseChat</span>
            {totalUnread > 0 && (
              <span className="ml-2 unread-badge">{totalUnread > 99 ? '99+' : totalUnread}</span>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg transition-colors"
          style={{ color: 'var(--muted-foreground)' }}
          aria-label="Close sidebar"
        >
          <X size={16} />
        </button>
      </div>

      {/* PUBLIC / PRIVATE tab switcher */}
      <div className="px-3 pt-3 pb-1">
        <div className="pub-priv-tabs">
          <button
            className={`pub-priv-tab ${activeTab === 'public' ? 'active' : ''}`}
            onClick={() => setActiveTab('public')}
          >
            Public
          </button>
          <button
            className={`pub-priv-tab ${activeTab === 'private' ? 'active' : ''}`}
            onClick={() => setActiveTab('private')}
          >
            Private
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 py-2">
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
          <input
            type="text"
            placeholder="Search…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-base pl-8 py-1.5 text-xs"
            aria-label="Search rooms and people"
          />
        </div>
      </div>

      {/* Scrollable nav */}
      <nav className="flex-1 overflow-y-auto px-2 pb-2" aria-label="Chat navigation">

        {/* PUBLIC tab: Rooms */}
        {activeTab === 'public' && (
          <div>
            <div className="flex items-center justify-between px-2 py-2">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                Rooms
              </span>
              <button
                onClick={() => setShowCreateRoom((v) => !v)}
                className="p-0.5 rounded transition-colors"
                style={{ color: 'var(--muted-foreground)' }}
                title="Create a new room"
                aria-label="Create new room"
              >
                <Plus size={13} />
              </button>
            </div>

            {showCreateRoom && (
              <div className="mx-2 mb-2 p-2 rounded-lg glass-panel-light space-y-2">
                <input
                  type="text"
                  placeholder="Room name…"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateRoom()}
                  maxLength={32}
                  className="input-base py-1.5 text-xs"
                  autoFocus
                />
                <div className="flex gap-1">
                  <button onClick={handleCreateRoom} className="btn-primary flex-1 py-1.5 text-xs">
                    Create
                  </button>
                  <button
                    onClick={() => { setShowCreateRoom(false); setNewRoomName(''); }}
                    className="btn-ghost flex-1 py-1.5 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-0.5" role="list" aria-label="Public rooms">
              {filteredRooms.map((room) => {
                const idx = navIndex++;
                return (
                  <button
                    key={room.id}
                    ref={(el) => registerNavItem(el, idx)}
                    role="listitem"
                    tabIndex={0}
                    onClick={() => onSelectRoom(room.id)}
                    aria-current={activeRoomId === room.id && !activeDMId ? 'page' : undefined}
                    className={`room-item w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-left transition-all focus:outline-none ${
                      activeRoomId === room.id && !activeDMId ? 'room-item-active' : ''
                    }`}
                    style={{ color: activeRoomId === room.id && !activeDMId ? 'var(--foreground)' : 'var(--muted-foreground)' }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium truncate">{room.name}</span>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          {room.unreadCount > 0 && (
                            <span className="unread-badge">{room.unreadCount > 99 ? '99+' : room.unreadCount}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
              {filteredRooms.length === 0 && searchQuery && (
                <p className="text-xs px-2 py-2" style={{ color: 'var(--muted-foreground)' }}>
                  No rooms match &ldquo;{searchQuery}&rdquo;
                </p>
              )}
            </div>
          </div>
        )}

        {/* PRIVATE tab: Direct Messages */}
        {activeTab === 'private' && (
          <div>
            <div className="px-2 py-2">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                Direct Chats
              </span>
            </div>

            <div className="space-y-0.5" role="list" aria-label="Direct messages">
              {filteredDMs.map((dm) => {
                const idx = navIndex++;
                return (
                  <button
                    key={dm.id}
                    ref={(el) => registerNavItem(el, idx)}
                    role="listitem"
                    tabIndex={0}
                    onClick={() => onSelectDM(dm.id)}
                    aria-current={activeDMId === dm.id ? 'page' : undefined}
                    className={`room-item w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-left transition-all focus:outline-none ${
                      activeDMId === dm.id ? 'room-item-active' : ''
                    }`}
                    style={{ color: activeDMId === dm.id ? 'var(--foreground)' : 'var(--muted-foreground)' }}
                  >
                    <UserAvatar initials={dm.withUser.avatar} online={dm.withUser.online} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium truncate" style={{ color: 'var(--foreground)' }}>{dm.withUser.displayName}</span>
                        <span className="text-xs tabular-nums flex-shrink-0 ml-1" style={{ color: 'var(--muted-foreground)' }}>
                          {formatTime(dm.lastMessageTime)}
                        </span>
                      </div>
                      <p className="text-xs truncate mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                        {dm.lastMessage}
                      </p>
                    </div>
                    {dm.unreadCount > 0 && (
                      <span className="unread-badge flex-shrink-0">{dm.unreadCount}</span>
                    )}
                  </button>
                );
              })}
              {filteredDMs.length === 0 && searchQuery && (
                <p className="text-xs px-2 py-2" style={{ color: 'var(--muted-foreground)' }}>
                  No conversations match
                </p>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* User footer */}
      <div className="px-3 py-3" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2.5">
          <div className="relative flex-shrink-0">
            <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-white">
              AD
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-card status-online" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: 'var(--foreground)' }}>alex_dev</p>
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Online</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => router.push('/account-settings-screen')}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--muted-foreground)' }}
              title="Account settings"
              aria-label="Account settings"
            >
              <Settings size={14} />
            </button>
            <button
              onClick={() => router.push('/sign-up-login-screen')}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--muted-foreground)' }}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
'use client';

import React from 'react';
import { Crown } from 'lucide-react';
import type { OnlineUser } from './types';

interface OnlineUsersPanelProps {
  users: OnlineUser[];
  roomName: string;
}

function statusLabel(status: OnlineUser['status']) {
  if (status === 'online') return 'Online';
  if (status === 'away') return 'Away';
  return 'Offline';
}

export default function OnlineUsersPanel({ users, roomName }: OnlineUsersPanelProps) {
  const online = users.filter((u) => u.status === 'online');
  const away = users.filter((u) => u.status === 'away');
  const offline = users.filter((u) => u.status === 'offline');

  const groups = [
    { label: 'Online', users: online, statusClass: 'status-online' },
    { label: 'Away', users: away, statusClass: 'status-away' },
    { label: 'Offline', users: offline, statusClass: 'status-offline' },
  ].filter((g) => g.users.length > 0);

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-border">
        <p className="text-xs font-600 text-muted-foreground uppercase tracking-wider">
          Members — {roomName}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
          {online.length} online · {users.length} total
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {groups.map((group) => (
          <div key={`group-${group.label}`}>
            <p className="text-2xs font-600 text-muted-foreground uppercase tracking-wider px-1 mb-2">
              {group.label} — {group.users.length}
            </p>
            <div className="space-y-0.5">
              {group.users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
                  title={`Start DM with ${user.displayName}`}
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-7 h-7 rounded-full gradient-primary flex items-center justify-center text-2xs font-700 text-white">
                      {user.avatar}
                    </div>
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border-2 border-card ${group.statusClass}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-500 text-foreground truncate">
                        {user.displayName}
                      </span>
                      {user.role === 'admin' && (
                        <Crown size={10} className="text-warning flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-2xs text-muted-foreground">{statusLabel(user.status)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
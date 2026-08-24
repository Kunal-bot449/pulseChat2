'use client';

import React, { useState, useCallback, useEffect } from 'react';
import RoomsSidebar from './RoomsSidebar';
import MessageThread from './MessageThread';
import OnlineUsersPanel from './OnlineUsersPanel';
import MobileHeader from './MobileHeader';
import { mockRooms, mockDMs, mockMessages, mockOnlineUsers } from './mockData';
import type { Room, DirectMessage, Message, OnlineUser } from './types';
import { bus, EVENTS } from './eventBus';

export default function ChatScreen() {
  const [activeRoomId, setActiveRoomId] = useState<string>('room-general');
  const [activeDMId, setActiveDMId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>(mockMessages['room-general'] || []);
  const [rooms, setRooms] = useState<Room[]>(mockRooms);
  const [dms, setDms] = useState<DirectMessage[]>(mockDMs);
  const [onlineUsers] = useState<OnlineUser[]>(mockOnlineUsers);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [usersPanelOpen, setUsersPanelOpen] = useState(true);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mobileTab, setMobileTab] = useState<'public' | 'private'>('public');

  const activeRoom = rooms.find((r) => r.id === activeRoomId);
  const activeDM = dms.find((d) => d.id === activeDMId);
  const activeTitle = activeDM ? activeDM.withUser.displayName : activeRoom?.name ?? 'General';
  const activeDescription = activeDM ? 'Private conversation' : activeRoom?.description ?? '';
  const isPublicRoom = !activeDMId && !!activeRoom && activeRoom.type === 'public';

  useEffect(() => {
    const unsubEdit = bus.subscribe<{ id: string; content: string }>(
      EVENTS.MESSAGE_EDITED,
      ({ id, content }) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === id ? { ...m, content, editedAt: new Date().toISOString() } : m
          )
        );
      }
    );
    const unsubDelete = bus.subscribe<{ id: string }>(EVENTS.MESSAGE_DELETED, ({ id }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, deleted: true, content: 'This message was deleted' } : m
        )
      );
    });
    return () => {
      unsubEdit();
      unsubDelete();
    };
  }, []);

  const switchToRoom = useCallback((roomId: string) => {
    setIsLoading(true);
    setActiveRoomId(roomId);
    setActiveDMId(null);
    setReplyTo(null);
    setSidebarOpen(false);
    setTimeout(() => {
      setMessages(mockMessages[roomId] || []);
      setIsLoading(false);
    }, 600);
  }, []);

  const switchToDM = useCallback((dmId: string) => {
    setIsLoading(true);
    setActiveDMId(dmId);
    setActiveRoomId('');
    setReplyTo(null);
    setSidebarOpen(false);
    setTimeout(() => {
      setMessages(mockMessages[dmId] || []);
      setIsLoading(false);
    }, 600);
  }, []);

  const sendMessage = useCallback(
    (text: string, file?: File) => {
      const newMsg: Message = {
        id: `msg-${Date.now()}`,
        senderId: 'user-self',
        senderName: 'alex_dev',
        senderAvatar: 'AD',
        content: text,
        timestamp: new Date().toISOString(),
        replyTo: replyTo ?? undefined,
        isOwn: true,
        status: 'sent',
        attachment: file
          ? { name: file.name, size: file.size, type: file.type, url: '#' }
          : undefined,
      };
      setMessages((prev) => [...prev, newMsg]);
      setReplyTo(null);
      bus.publish(EVENTS.NEW_MESSAGE, newMsg);
    },
    [replyTo]
  );

  const editMessage = useCallback((msgId: string, newContent: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId ? { ...m, content: newContent, editedAt: new Date().toISOString() } : m
      )
    );
  }, []);

  const deleteMessage = useCallback((msgId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId ? { ...m, deleted: true, content: 'This message was deleted' } : m
      )
    );
  }, []);

  const createRoom = useCallback(
    (name: string) => {
      const newRoom: Room = {
        id: `room-${name.toLowerCase().replace(/\s+/g, '-')}`,
        name,
        description: 'New community room',
        type: 'public',
        onlineCount: 1,
        unreadCount: 0,
      };
      setRooms((prev) => [...prev, newRoom]);
      switchToRoom(newRoom.id);
    },
    [switchToRoom]
  );

  const createPrivateRoom = useCallback(
    (userId: string, userName: string) => {
      // Check if DM already exists
      const existingDM = dms.find((d) => d.withUser.id === userId);
      if (existingDM) {
        switchToDM(existingDM.id);
        return;
      }
      // Create new DM
      const initials = userName
        .split(/[_\s]/)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('')
        .slice(0, 2);
      const newDM: DirectMessage = {
        id: `dm-${userId}-${Date.now()}`,
        withUser: {
          id: userId,
          displayName: userName,
          avatar: initials || userName.slice(0, 2).toUpperCase(),
          online: true,
        },
        lastMessage: '',
        lastMessageTime: new Date().toISOString(),
        unreadCount: 0,
      };
      setDms((prev) => [newDM, ...prev]);
      switchToDM(newDM.id);
    },
    [dms, switchToDM]
  );

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--background)' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left sidebar */}
      <aside
        className={`fixed lg:relative z-30 lg:z-auto h-full transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{
          width: '280px',
          background: 'var(--sidebar-bg)',
          borderRight: '1px solid var(--border)',
        }}
      >
        <RoomsSidebar
          rooms={rooms}
          dms={dms}
          activeRoomId={activeRoomId}
          activeDMId={activeDMId}
          onSelectRoom={switchToRoom}
          onSelectDM={switchToDM}
          onCreateRoom={createRoom}
          onClose={() => setSidebarOpen(false)}
        />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <MobileHeader
          title={activeTitle}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          onToggleUsers={() => setUsersPanelOpen((v) => !v)}
          usersPanelOpen={usersPanelOpen}
          activeTab={mobileTab}
          onTabChange={setMobileTab}
        />

        <div className="flex flex-1 min-h-0">
          <MessageThread
            messages={messages}
            roomName={activeTitle}
            roomDescription={activeDescription}
            isDM={!!activeDMId}
            isPublicRoom={isPublicRoom}
            replyTo={replyTo}
            onSetReplyTo={setReplyTo}
            onSendMessage={sendMessage}
            onEditMessage={editMessage}
            onDeleteMessage={deleteMessage}
            onCreatePrivateRoom={createPrivateRoom}
            isLoading={isLoading}
          />

          {/* Online users panel */}
          {usersPanelOpen && !activeDMId && (
            <aside
              className="hidden lg:flex flex-col"
              style={{
                width: '220px',
                background: 'var(--sidebar-bg)',
                borderLeft: '1px solid var(--border)',
              }}
            >
              <OnlineUsersPanel users={onlineUsers} roomName={activeTitle} />
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
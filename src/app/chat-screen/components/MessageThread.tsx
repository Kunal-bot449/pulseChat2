'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Reply,
  Edit2,
  Trash2,
  MoreHorizontal,
  Paperclip,
  Download,
  ChevronDown,
  Info,
  Check,
  CheckCheck,
  Clock,
  X,
  MessageSquarePlus,
} from 'lucide-react';
import type { Message } from './types';
import MessageComposer from './MessageComposer';
import { bus, EVENTS } from './eventBus';

// ─── Constants ────────────────────────────────────────────────────────────────
const GROUP_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes
const VIRTUAL_BUFFER = 8; // extra items rendered above/below viewport
const ITEM_HEIGHT_ESTIMATE = 72; // px — used for virtual scroll offset calculation

// ─── Props ────────────────────────────────────────────────────────────────────
interface MessageThreadProps {
  messages: Message[];
  roomName: string;
  roomDescription: string;
  isDM: boolean;
  isPublicRoom?: boolean;
  replyTo: Message | null;
  onSetReplyTo: (m: Message | null) => void;
  onSendMessage: (text: string, file?: File) => void;
  onEditMessage: (id: string, content: string) => void;
  onDeleteMessage: (id: string) => void;
  onCreatePrivateRoom?: (userId: string, userName: string) => void;
  isLoading?: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatTimestamp(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24)
    return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString())
    return `Yesterday ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })}`;
  return (
    d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) +
    ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
  );
}

// ─── Client-only Timestamp (prevents hydration mismatch) ─────────────────────
function ClientTimestamp({ iso }: { iso: string }) {
  const [label, setLabel] = useState('');
  useEffect(() => {
    setLabel(formatTimestamp(iso));
  }, [iso]);
  return <>{label}</>;
}

function getDateLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const msgDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());

  if (msgDay.getTime() === today.getTime()) return 'Today';
  if (msgDay.getTime() === yesterday.getTime()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function canEditOrDelete(timestamp: string) {
  const diff = Date.now() - new Date(timestamp).getTime();
  return diff < 15 * 60 * 1000;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

// ─── Status Icon ──────────────────────────────────────────────────────────────
function StatusIcon({ status }: { status?: 'sent' | 'delivered' | 'read' }) {
  if (!status) return null;
  if (status === 'sent') return <Clock size={11} className="text-muted-foreground" />;
  if (status === 'delivered') return <Check size={11} className="text-muted-foreground" />;
  return <CheckCheck size={11} className="text-accent" />;
}

// ─── Date Separator ───────────────────────────────────────────────────────────
function DateSeparator({ label }: { label: string }) {
  return (
    <div className="date-separator-wrapper sticky top-0 z-10 flex items-center justify-center py-2 pointer-events-none">
      <div className="date-separator-pill px-3 py-1 rounded-full text-xs font-600 text-muted-foreground bg-card border border-border shadow-sm backdrop-blur-sm">
        {label}
      </div>
    </div>
  );
}

// ─── Skeleton Loader ──────────────────────────────────────────────────────────
function MessageSkeleton({ isOwn = false }: { isOwn?: boolean }) {
  return (
    <div className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : 'flex-row'} px-4 py-2`}>
      {!isOwn && <div className="skeleton w-8 h-8 rounded-full flex-shrink-0 self-end" />}
      <div className={`flex flex-col gap-1.5 max-w-[60%] ${isOwn ? 'items-end' : 'items-start'}`}>
        {!isOwn && <div className="skeleton h-3 w-20 rounded" />}
        <div className="skeleton h-10 w-48 rounded-xl" />
        <div className="skeleton h-2.5 w-12 rounded" />
      </div>
    </div>
  );
}

export function MessageSkeletonList() {
  const pattern = [false, true, false, false, true, false, true, false];
  return (
    <div className="flex flex-col gap-1 py-4">
      {pattern.map((isOwn, i) => (
        <MessageSkeleton key={i} isOwn={isOwn} />
      ))}
    </div>
  );
}

// ─── Private Room Prompt Modal ────────────────────────────────────────────────
interface PrivateRoomPromptProps {
  userName: string;
  userId: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function PrivateRoomPrompt({ userName, onConfirm, onCancel }: PrivateRoomPromptProps) {
  return (
    <div className="private-room-modal">
      <div className="private-room-modal-backdrop" onClick={onCancel} />
      <div className="private-room-modal-content fade-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
            <MessageSquarePlus size={18} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-700 text-foreground">Start Private Conversation</p>
            <p className="text-xs text-muted-foreground">with {userName}</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
          Would you like to create a private room to chat with{' '}
          <span className="font-600 text-foreground">{userName}</span> directly?
        </p>
        <div className="flex gap-2">
          <button
            onClick={onConfirm}
            className="btn-primary flex-1 text-sm py-2"
          >
            <MessageSquarePlus size={14} />
            Create Private Room
          </button>
          <button
            onClick={onCancel}
            className="btn-ghost text-sm py-2 px-4"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Message Bubble ───────────────────────────────────────────────────────────
interface MessageBubbleProps {
  message: Message;
  showHeader: boolean;
  onReply: (m: Message) => void;
  onEdit: (m: Message, newContent: string) => void;
  onDelete: (id: string) => void;
  onUserClick?: (userId: string, userName: string) => void;
  isNew?: boolean;
  isPublicRoom?: boolean;
}

function MessageBubble({ message, showHeader, onReply, onEdit, onDelete, onUserClick, isNew, isPublicRoom }: MessageBubbleProps) {
  const [showActions, setShowActions] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const editRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing && editRef.current) {
      editRef.current.focus();
      editRef.current.setSelectionRange(editContent.length, editContent.length);
    }
  }, [editing, editContent.length]);

  const submitEdit = () => {
    if (editContent.trim() && editContent.trim() !== message.content) {
      onEdit(message, editContent.trim());
    }
    setEditing(false);
  };

  if (message.isSystem) {
    return (
      <div className="flex justify-center my-2">
        <span className="text-xs text-muted-foreground px-3 py-1 rounded-full message-bubble-system">
          {message.content}
        </span>
      </div>
    );
  }

  const canStartPrivate = isPublicRoom && !message.isOwn && onUserClick;

  return (
    <div
      className={`flex gap-3 group ${isNew ? 'message-enter' : ''} ${
        message.isOwn ? 'flex-row-reverse' : 'flex-row'
      } ${showHeader ? 'mt-3' : 'mt-0.5'}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Avatar — only shown for first message in a group */}
      {!message.isOwn && (
        <div className="flex-shrink-0 w-8 self-end">
          {showHeader ? (
            <button
              className={`w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-700 text-white ${canStartPrivate ? 'cursor-pointer hover:opacity-80 transition-opacity' : 'cursor-default'}`}
              onClick={() => canStartPrivate && onUserClick(message.senderId, message.senderName)}
              title={canStartPrivate ? `Start private chat with ${message.senderName}` : undefined}
              aria-label={canStartPrivate ? `Start private chat with ${message.senderName}` : undefined}
            >
              {message.senderAvatar}
            </button>
          ) : (
            <div className="w-8 h-8" />
          )}
        </div>
      )}

      <div className={`flex flex-col max-w-[70%] ${message.isOwn ? 'items-end' : 'items-start'}`}>
        {/* Sender + time — only for first in group */}
        {!message.isOwn && showHeader && (
          <div className="flex items-baseline gap-2 mb-1 px-1">
            <button
              className={`text-xs font-600 text-secondary-foreground ${canStartPrivate ? 'hover:text-foreground hover:underline cursor-pointer' : 'cursor-default'}`}
              onClick={() => canStartPrivate && onUserClick(message.senderId, message.senderName)}
              title={canStartPrivate ? `Start private chat with ${message.senderName}` : undefined}
            >
              {message.senderName}
            </button>
            <span className="text-2xs text-muted-foreground tabular-nums font-mono">
              <ClientTimestamp iso={message.timestamp} />
            </span>
          </div>
        )}

        {/* Reply preview */}
        {message.replyTo && !message.deleted && (
          <div
            className={`mb-1 px-3 py-1.5 rounded-lg border-l-2 border-primary/60 bg-muted/30 max-w-full ${
              message.isOwn ? 'mr-1' : 'ml-1'
            }`}
          >
            <p className="text-2xs font-600 text-secondary-foreground mb-0.5">
              ↩ {message.replyTo.senderName}
            </p>
            <p className="text-xs text-muted-foreground truncate">{message.replyTo.content}</p>
          </div>
        )}

        {/* Bubble */}
        <div
          className={`relative px-3.5 py-2.5 rounded-xl ${
            message.deleted
              ? 'opacity-50 italic'
              : message.isOwn
              ? 'message-bubble-own' :'message-bubble-other'
          }`}
        >
          {editing ? (
            <div className="space-y-2 min-w-[200px]">
              <textarea
                ref={editRef}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    submitEdit();
                  }
                  if (e.key === 'Escape') setEditing(false);
                }}
                rows={2}
                className="w-full bg-transparent text-sm text-foreground resize-none outline-none"
              />
              <div className="flex gap-1.5">
                <button onClick={submitEdit} className="btn-primary text-xs py-1 px-2">
                  Save
                </button>
                <button onClick={() => setEditing(false)} className="btn-ghost text-xs py-1 px-2">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <p
                className={`text-sm leading-relaxed whitespace-pre-wrap break-words ${
                  message.deleted ? 'text-muted-foreground' : 'text-foreground'
                }`}
              >
                {message.content}
              </p>

              {/* Attachment */}
              {message.attachment && !message.deleted && (
                <div className="mt-2 flex items-center gap-2 p-2 rounded-lg bg-muted/30 border border-border">
                  <Paperclip size={14} className="text-muted-foreground flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-500 text-foreground truncate">
                      {message.attachment.name}
                    </p>
                    <p className="text-2xs text-muted-foreground">
                      {formatFileSize(message.attachment.size)}
                    </p>
                  </div>
                  <a
                    href={message.attachment.url}
                    className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                    aria-label={`Download ${message.attachment.name}`}
                  >
                    <Download size={13} />
                  </a>
                </div>
              )}
            </>
          )}
        </div>

        {/* Timestamp + status (own messages) */}
        {message.isOwn && !editing && (
          <div className="flex items-center gap-1.5 mt-1 px-1">
            <span className="text-2xs text-muted-foreground tabular-nums font-mono">
              <ClientTimestamp iso={message.timestamp} />
            </span>
            {message.editedAt && (
              <span className="text-2xs text-muted-foreground">(edited)</span>
            )}
            <StatusIcon status={message.status} />
          </div>
        )}
        {!message.isOwn && message.editedAt && (
          <p className="text-2xs text-muted-foreground px-1 mt-0.5">(edited)</p>
        )}
      </div>

      {/* Hover actions — revealed via CSS transition */}
      {!message.deleted && !editing && (
        <div
          className={`flex items-center gap-0.5 self-center message-actions transition-opacity duration-150 ${
            showActions ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <button
            onClick={() => onReply(message)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Reply to this message"
            aria-label="Reply"
          >
            <Reply size={14} />
          </button>
          {/* Private room button — only in public rooms for other users' messages */}
          {canStartPrivate && (
            <button
              onClick={() => onUserClick(message.senderId, message.senderName)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title={`Start private chat with ${message.senderName}`}
              aria-label={`Start private chat with ${message.senderName}`}
            >
              <MessageSquarePlus size={14} />
            </button>
          )}
          {message.isOwn && canEditOrDelete(message.timestamp) && (
            <>
              <button
                onClick={() => setEditing(true)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                title="Edit message (within 15 minutes)"
                aria-label="Edit message"
              >
                <Edit2 size={14} />
              </button>
              <button
                onClick={() => onDelete(message.id)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors"
                title="Delete message — this cannot be undone"
                aria-label="Delete message"
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
          <button
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="More options"
            aria-label="More options"
          >
            <MoreHorizontal size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Typing Indicator ─────────────────────────────────────────────────────────
function TypingIndicator({ typingUsers }: { typingUsers: string[] }) {
  if (typingUsers.length === 0) return null;
  const label =
    typingUsers.length === 1
      ? `${typingUsers[0]} is typing…`
      : typingUsers.length === 2
      ? `${typingUsers[0]} and ${typingUsers[1]} are typing…`
      : 'Several people are typing…';

  return (
    <div className="flex items-center gap-3 px-4 py-2 message-enter">
      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-700 text-muted-foreground flex-shrink-0">
        PS
      </div>
      <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl message-bubble-other">
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground inline-block" />
        <span className="text-xs text-muted-foreground ml-1">{label}</span>
      </div>
    </div>
  );
}

// ─── Message grouping + date injection ───────────────────────────────────────
interface RenderItem {
  type: 'date' | 'message';
  key: string;
  label?: string;
  message?: Message;
  showHeader?: boolean;
  isNew?: boolean;
}

function buildRenderItems(messages: Message[], newMessageIds: Set<string>): RenderItem[] {
  const items: RenderItem[] = [];
  let lastDateLabel = '';
  let lastSenderId = '';
  let lastTimestamp = 0;

  for (const msg of messages) {
    if (msg.isSystem) {
      items.push({ type: 'message', key: msg.id, message: msg, showHeader: false });
      lastSenderId = '';
      lastTimestamp = 0;
      continue;
    }

    const dateLabel = getDateLabel(msg.timestamp);
    if (dateLabel !== lastDateLabel) {
      items.push({ type: 'date', key: `date-${msg.id}`, label: dateLabel });
      lastDateLabel = dateLabel;
      lastSenderId = '';
      lastTimestamp = 0;
    }

    const msgTime = new Date(msg.timestamp).getTime();
    const sameGroup =
      msg.senderId === lastSenderId && msgTime - lastTimestamp < GROUP_THRESHOLD_MS;

    items.push({
      type: 'message',
      key: msg.id,
      message: msg,
      showHeader: !sameGroup,
      isNew: newMessageIds.has(msg.id),
    });

    lastSenderId = msg.senderId;
    lastTimestamp = msgTime;
  }

  return items;
}

// ─── Virtual Scroll Hook ──────────────────────────────────────────────────────
function useVirtualScroll(
  items: RenderItem[],
  scrollRef: React.RefObject<HTMLDivElement | null>,
  itemHeightEstimate: number
) {
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 50 });

  const updateRange = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollTop = el.scrollTop;
    const clientHeight = el.clientHeight;
    const start = Math.max(0, Math.floor(scrollTop / itemHeightEstimate) - VIRTUAL_BUFFER);
    const end = Math.min(
      items.length,
      Math.ceil((scrollTop + clientHeight) / itemHeightEstimate) + VIRTUAL_BUFFER
    );
    setVisibleRange({ start, end });
  }, [items.length, itemHeightEstimate, scrollRef]);

  useEffect(() => {
    updateRange();
  }, [items.length, updateRange]);

  return { visibleRange, updateRange };
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function MessageThread({
  messages,
  roomName,
  roomDescription,
  isDM,
  isPublicRoom = false,
  replyTo,
  onSetReplyTo,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onCreatePrivateRoom,
  isLoading = false,
}: MessageThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [typingUsers] = useState<string[]>(['priya_s']);
  const [newMessageIds, setNewMessageIds] = useState<Set<string>>(new Set());
  const [privatePrompt, setPrivatePrompt] = useState<{ userId: string; userName: string } | null>(null);

  const prevLengthRef = useRef(messages.length);
  useEffect(() => {
    if (messages.length > prevLengthRef.current) {
      const added = messages.slice(prevLengthRef.current);
      setNewMessageIds(new Set(added.map((m) => m.id)));
      const timer = setTimeout(() => setNewMessageIds(new Set()), 600);
      prevLengthRef.current = messages.length;
      return () => clearTimeout(timer);
    }
    prevLengthRef.current = messages.length;
  }, [messages]);

  useEffect(() => {
    const unsub = bus.subscribe<Message>(EVENTS.NEW_MESSAGE, (msg) => {
      console.debug('[EventBus] NEW_MESSAGE received', msg?.id);
    });
    return unsub;
  }, []);

  const [renderItems, setRenderItems] = useState<RenderItem[]>([]);

  useEffect(() => {
    setRenderItems(buildRenderItems(messages, newMessageIds));
  }, [messages, newMessageIds]);

  const { visibleRange, updateRange } = useVirtualScroll(
    renderItems,
    scrollRef,
    ITEM_HEIGHT_ESTIMATE
  );

  const totalHeight = renderItems.length * ITEM_HEIGHT_ESTIMATE;
  const topPadding = visibleRange.start * ITEM_HEIGHT_ESTIMATE;
  const visibleItems = renderItems.slice(visibleRange.start, visibleRange.end);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distFromBottom < 300) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 200);
    updateRange();
  }, [updateRange]);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEdit = useCallback(
    (msg: Message, newContent: string) => {
      onEditMessage(msg.id, newContent);
      bus.publish(EVENTS.MESSAGE_EDITED, { id: msg.id, content: newContent });
    },
    [onEditMessage]
  );

  const handleDelete = useCallback(
    (id: string) => {
      onDeleteMessage(id);
      bus.publish(EVENTS.MESSAGE_DELETED, { id });
    },
    [onDeleteMessage]
  );

  const handleUserClick = useCallback((userId: string, userName: string) => {
    setPrivatePrompt({ userId, userName });
  }, []);

  const handleConfirmPrivate = useCallback(() => {
    if (privatePrompt && onCreatePrivateRoom) {
      onCreatePrivateRoom(privatePrompt.userId, privatePrompt.userName);
    }
    setPrivatePrompt(null);
  }, [privatePrompt, onCreatePrivateRoom]);

  return (
    <div className="flex-1 flex flex-col min-w-0 min-h-0">
      {/* Room header */}
      <div
        className="flex items-center gap-3 px-5 py-3.5 border-b border-border flex-shrink-0"
        style={{ background: 'var(--card)' }}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-base font-700 text-foreground truncate">
              {isDM ? '' : '#'}
              {roomName}
            </span>
            {!isDM && (
              <span className="text-xs text-muted-foreground hidden sm:block">·</span>
            )}
            {!isDM && (
              <span className="text-xs text-muted-foreground hidden sm:block truncate">
                {roomDescription}
              </span>
            )}
          </div>
        </div>
        <button
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          title="Room info"
          aria-label="Room info"
        >
          <Info size={16} />
        </button>
      </div>

      {/* Messages area */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto min-h-0 relative"
        style={{ overscrollBehavior: 'contain' }}
      >
        {isLoading ? (
          <MessageSkeletonList />
        ) : (
          <>
            {/* Virtual scroll: top spacer */}
            <div style={{ height: topPadding }} aria-hidden="true" />

            <div className="px-4 pb-4">
              {visibleItems.map((item) => {
                if (item.type === 'date') {
                  return <DateSeparator key={item.key} label={item.label!} />;
                }
                return (
                  <MessageBubble
                    key={item.key}
                    message={item.message!}
                    showHeader={item.showHeader!}
                    onReply={onSetReplyTo}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onUserClick={isPublicRoom ? handleUserClick : undefined}
                    isNew={item.isNew}
                    isPublicRoom={isPublicRoom}
                  />
                );
              })}
            </div>

            {/* Virtual scroll: bottom spacer */}
            <div
              style={{
                height: Math.max(
                  0,
                  totalHeight - topPadding - visibleItems.length * ITEM_HEIGHT_ESTIMATE
                ),
              }}
              aria-hidden="true"
            />

            <TypingIndicator typingUsers={typingUsers} />
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Scroll to bottom button */}
      {showScrollBtn && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-24 right-6 w-9 h-9 rounded-full gradient-primary flex items-center justify-center shadow-glow-primary text-white transition-all hover:scale-110 active:scale-95 z-10"
          aria-label="Scroll to bottom"
        >
          <ChevronDown size={18} />
        </button>
      )}

      {/* Reply preview */}
      {replyTo && (
        <div className="flex items-center gap-3 px-4 py-2.5 border-t border-primary/30 bg-primary/5 flex-shrink-0">
          <Reply size={14} className="text-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-600 text-secondary-foreground">{replyTo.senderName}</p>
            <p className="text-xs text-muted-foreground truncate">{replyTo.content}</p>
          </div>
          <button
            onClick={() => onSetReplyTo(null)}
            className="p-1 rounded text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Cancel reply"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Composer */}
      <MessageComposer onSend={onSendMessage} />

      {/* Private room prompt modal */}
      {privatePrompt && (
        <PrivateRoomPrompt
          userId={privatePrompt.userId}
          userName={privatePrompt.userName}
          onConfirm={handleConfirmPrivate}
          onCancel={() => setPrivatePrompt(null)}
        />
      )}
    </div>
  );
}
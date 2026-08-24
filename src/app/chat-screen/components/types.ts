export interface Room {
  id: string;
  name: string;
  description: string;
  type: 'public' | 'private';
  onlineCount: number;
  unreadCount: number;
}

export interface DirectMessage {
  id: string;
  withUser: {
    id: string;
    displayName: string;
    avatar: string;
    online: boolean;
  };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export interface MessageAttachment {
  name: string;
  size: number;
  type: string;
  url: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
  replyTo?: Message;
  isOwn: boolean;
  status?: 'sent' | 'delivered' | 'read';
  attachment?: MessageAttachment;
  editedAt?: string;
  deleted?: boolean;
  isSystem?: boolean;
}

export interface OnlineUser {
  id: string;
  displayName: string;
  avatar: string;
  status: 'online' | 'away' | 'offline';
  role?: 'admin' | 'member';
}
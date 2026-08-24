/**
 * Lightweight Pub/Sub Event Bus
 * Decouples Socket.IO listeners from direct DOM/state manipulation.
 * Socket events publish here; UI components subscribe and update themselves.
 */

type EventHandler<T = unknown> = (payload: T) => void;

class EventBus {
  private listeners: Map<string, Set<EventHandler<unknown>>> = new Map();

  subscribe<T = unknown>(event: string, handler: EventHandler<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler as EventHandler<unknown>);
    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(handler as EventHandler<unknown>);
    };
  }

  publish<T = unknown>(event: string, payload?: T): void {
    this.listeners.get(event)?.forEach((handler) => handler(payload as unknown));
  }

  clear(event?: string): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }
}

// Singleton instance shared across the app
export const bus = new EventBus();

// Typed event constants — mirrors Socket.IO event names from the backend
export const EVENTS = {
  NEW_MESSAGE: 'NEW_MESSAGE',
  MESSAGE_EDITED: 'MESSAGE_EDITED',
  MESSAGE_DELETED: 'MESSAGE_DELETED',
  TYPING_START: 'TYPING_START',
  TYPING_STOP: 'TYPING_STOP',
  USER_JOINED: 'USER_JOINED',
  USER_LEFT: 'USER_LEFT',
  ROOM_UPDATED: 'ROOM_UPDATED',
  UNREAD_COUNT: 'UNREAD_COUNT',
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

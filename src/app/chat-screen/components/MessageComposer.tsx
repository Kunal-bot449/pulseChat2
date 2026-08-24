'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Smile, Paperclip, Send, X } from 'lucide-react';

const EMOJI_CATEGORIES = [
  {
    label: 'Smileys',
    emojis: ['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚','😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🥸','🤩','🥳'],
  },
  {
    label: 'Emotions',
    emojis: ['😔','😟','😕','🙁','☹️','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬','🤯','😳','🥵','🥶','😱','😨','😰','😥','😓','🤗','🤔','🤭','🤫','🤥','😶','😐','😑','😬'],
  },
  {
    label: 'Gestures',
    emojis: ['👍','👎','👌','🤌','🤏','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','🖕','👇','☝️','👋','🤚','🖐️','✋','🖖','🤜','🤛','👊','✊','🙌','👐','🤲','🙏','💪','🦾'],
  },
  {
    label: 'Objects',
    emojis: ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','🔥','⚡','✨','🌟','💫','💥','🎉','🎊','🎈','🏆','🥇','🎯','💡','🔒','🛠️','📎','💾','🖥️','📡'],
  },
  {
    label: 'Nature',
    emojis: ['🌸','🌺','🌻','🌹','🌷','🍀','🌿','🍃','🌱','🌲','🌳','🌴','🍁','🍂','🍄','🌊','🌈','☀️','🌙','⭐','🌍','🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁'],
  },
  {
    label: 'Food',
    emojis: ['🍕','🍔','🌮','🌯','🥗','🍜','🍣','🍱','🍦','🎂','🍰','🧁','🍩','🍪','☕','🍵','🧋','🥤','🍺','🥂','🍾','🥃'],
  },
];

interface MessageComposerProps {
  onSend: (text: string, file?: File) => void;
}

export default function MessageComposer({ onSend }: MessageComposerProps) {
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed && !pendingFile) return;
    onSend(trimmed, pendingFile ?? undefined);
    setText('');
    setPendingFile(null);
    setShowEmoji(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [text, pendingFile, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
  };

  const handleEmojiPick = (emoji: string) => {
    setText((prev) => prev + emoji);
    textareaRef.current?.focus();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'application/pdf', 'text/plain'];
    if (!allowed.includes(file.type)) {
      alert('Only PNG, JPEG, GIF, WebP, PDF, and TXT files are allowed');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File must be 5 MB or smaller');
      return;
    }
    setPendingFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      const allowed = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'application/pdf', 'text/plain'];
      if (allowed.includes(file.type) && file.size <= 5 * 1024 * 1024) {
        setPendingFile(file);
      }
    }
  };

  function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }

  return (
    <div
      className={`flex-shrink-0 px-4 py-3 border-t border-border transition-colors ${
        isDragging ? 'bg-primary/5' : ''
      }`}
      style={{ background: 'var(--card)' }}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className="absolute inset-0 border-2 border-dashed border-primary rounded-lg flex items-center justify-center pointer-events-none z-10">
          <p className="text-sm font-600 text-primary">Drop file to attach</p>
        </div>
      )}

      {/* Pending file */}
      {pendingFile && (
        <div className="flex items-center gap-2 mb-2 px-3 py-2 rounded-lg bg-muted/30 border border-border">
          <Paperclip size={13} className="text-muted-foreground flex-shrink-0" />
          <span className="text-xs text-foreground flex-1 truncate">{pendingFile.name}</span>
          <span className="text-2xs text-muted-foreground">{formatFileSize(pendingFile.size)}</span>
          <button
            onClick={() => setPendingFile(null)}
            className="p-0.5 rounded text-muted-foreground hover:text-danger transition-colors"
            aria-label="Remove attachment"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Emoji picker */}
      {showEmoji && (
        <div className="mb-2 rounded-xl glass-panel border border-border shadow-card overflow-hidden">
          {/* Category tabs */}
          <div className="flex gap-0 border-b border-border overflow-x-auto no-scrollbar">
            {EMOJI_CATEGORIES.map((cat, idx) => (
              <button
                key={cat.label}
                onClick={() => setActiveCategory(idx)}
                className={`flex-shrink-0 px-3 py-2 text-xs font-600 transition-colors whitespace-nowrap ${
                  activeCategory === idx
                    ? 'text-foreground border-b-2 border-primary bg-muted/30'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/20'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          {/* Emoji grid */}
          <div className="p-2 max-h-36 overflow-y-auto">
            <div className="emoji-grid">
              {EMOJI_CATEGORIES[activeCategory].emojis.map((emoji) => (
                <button
                  key={`emoji-${emoji}`}
                  onClick={() => handleEmojiPick(emoji)}
                  className="text-lg p-1 rounded hover:bg-muted transition-colors text-center leading-tight"
                  aria-label={`Insert ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input row */}
      <div className="flex items-end gap-2">
        <button
          onClick={() => setShowEmoji((v) => !v)}
          className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
            showEmoji
              ? 'bg-primary/20 text-secondary-foreground'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          }`}
          aria-label="Emoji picker"
          title="Emoji picker"
        >
          <Smile size={18} />
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors flex-shrink-0"
          aria-label="Attach file"
          title="Attach file (PNG, JPEG, GIF, WebP, PDF, TXT — max 5 MB)"
        >
          <Paperclip size={18} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.gif,.webp,.pdf,.txt"
          className="hidden"
          onChange={handleFileChange}
          aria-label="File attachment"
        />

        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Message #general  —  Shift+Enter for new line"
            rows={1}
            className="input-base resize-none overflow-hidden pr-2 py-2.5 leading-relaxed"
            style={{ minHeight: '42px', maxHeight: '120px' }}
          />
        </div>

        <button
          onClick={handleSend}
          disabled={!text.trim() && !pendingFile}
          className={`p-2 rounded-lg flex-shrink-0 transition-all duration-150 ${
            text.trim() || pendingFile
              ? 'gradient-primary text-white shadow-glow-sm hover:opacity-90 active:scale-95'
              : 'bg-muted text-muted-foreground cursor-not-allowed'
          }`}
          aria-label="Send message"
          title="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
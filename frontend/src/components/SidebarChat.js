/**
 * SidebarChat.js
 * Manages the left 60% panel: top nav bar, scrollable conversation log,
 * message bubbles, markdown rendering, and loading indicator.
 */
import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import './SidebarChat.css';

/* ── Lotus SVG Icon ── */
const LotusIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="lotus-icon">
    <path d="M24 40C24 40 8 30 8 18C8 14 11 11 14 11C17 11 19 12.5 20 14C21 12.5 22.5 11 24 11C25.5 11 27 12.5 28 14C29 12.5 31 11 34 11C37 11 40 14 40 18C40 30 24 40 24 40Z" fill="var(--color-gold)" opacity="0.9"/>
    <path d="M24 40C24 40 14 32 12 22C14 24 17 25 19.5 24.5C20.5 27 22 30 24 40Z" fill="var(--color-gold-dark)" opacity="0.6"/>
    <path d="M24 40C24 40 34 32 36 22C34 24 31 25 28.5 24.5C27.5 27 26 30 24 40Z" fill="var(--color-gold-dark)" opacity="0.6"/>
    <circle cx="24" cy="20" r="4" fill="var(--color-obsidian)" opacity="0.4"/>
    <circle cx="24" cy="20" r="2.5" fill="var(--color-gold-light)"/>
  </svg>
);

/* ── User Avatar ── */
const UserAvatar = () => (
  <div className="avatar avatar-user" aria-label="User">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  </div>
);

/* ── Bot Avatar ── */
const BotAvatar = () => (
  <div className="avatar avatar-bot" aria-label="Gurmat Gyan">
    <LotusIcon />
  </div>
);

/* ── Typing Indicator ── */
const TypingIndicator = () => (
  <div className="message-row message-row--bot" role="status" aria-label="Gurmat Gyan is thinking">
    <BotAvatar />
    <div className="message-bubble message-bubble--bot typing-bubble">
      <span className="typing-dot" />
      <span className="typing-dot" />
      <span className="typing-dot" />
    </div>
  </div>
);

/* ── Time Formatter ── */
const formatTime = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

/* ── Single Message ── */
const MessageBubble = ({ message }) => {
  const isBot = message.role === 'assistant';
  return (
    <div className={`message-row ${isBot ? 'message-row--bot' : 'message-row--user'}`}>
      {isBot && <BotAvatar />}
      <div className={`message-content-wrap ${isBot ? '' : 'message-content-wrap--user'}`}>
        {isBot && <span className="message-sender">Gurmat Gyan</span>}
        <div className={`message-bubble ${isBot ? 'message-bubble--bot' : 'message-bubble--user'}`}>
          {isBot ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <p className="md-p">{children}</p>,
                strong: ({ children }) => <strong className="md-strong">{children}</strong>,
                ul: ({ children }) => <ul className="md-ul">{children}</ul>,
                ol: ({ children }) => <ol className="md-ol">{children}</ol>,
                li: ({ children }) => <li className="md-li">{children}</li>,
                h1: ({ children }) => <h1 className="md-h1">{children}</h1>,
                h2: ({ children }) => <h2 className="md-h2">{children}</h2>,
                h3: ({ children }) => <h3 className="md-h3">{children}</h3>,
                code: ({ inline, children }) =>
                  inline
                    ? <code className="md-code-inline">{children}</code>
                    : <pre className="md-code-block"><code>{children}</code></pre>,
                blockquote: ({ children }) => <blockquote className="md-blockquote">{children}</blockquote>,
                hr: () => <hr className="md-hr" />,
              }}
            >
              {message.content}
            </ReactMarkdown>
          ) : (
            <p className="user-text">{message.content}</p>
          )}
        </div>
        <span className="message-time">{formatTime(message.timestamp)}</span>
      </div>
      {!isBot && <UserAvatar />}
    </div>
  );
};

/* ── Error Banner ── */
const ErrorBanner = ({ message, onDismiss }) => (
  <div className="error-banner" role="alert">
    <span className="error-icon">⚠️</span>
    <span className="error-text">{message}</span>
    <button className="error-dismiss" onClick={onDismiss} aria-label="Dismiss error">✕</button>
  </div>
);

/* ══════════════════════════════════════════════
   SidebarChat Component
   ══════════════════════════════════════════════ */
const SidebarChat = ({ messages, isLoading, error, onDismissError }) => {
  const messagesEndRef = useRef(null);
  const scrollContainerRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  return (
    <>
      {/* ── Top Navigation Bar ── */}
      <header className="chat-topbar" role="banner">
        <button className="topbar-btn hamburger-btn" aria-label="Open menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6"  x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="topbar-brand">
          <LotusIcon />
          <div className="brand-text-group">
            <h1 className="brand-name">GURMAT GYAN</h1>
            <span className="brand-tagline">ਗੁਰਮਤ ਗਿਆਨ</span>
          </div>
        </div>

        <button className="topbar-btn info-btn" aria-label="About Gurmat Gyan">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8"  x2="12.01" y2="8" />
          </svg>
        </button>
      </header>

      {/* ── Error Banner ── */}
      {error && <ErrorBanner message={error} onDismiss={onDismissError} />}

      {/* ── Conversation Log ── */}
      <main
        className="messages-container"
        ref={scrollContainerRef}
        role="log"
        aria-label="Conversation history"
        aria-live="polite"
      >
        <div className="messages-inner">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {isLoading && <TypingIndicator />}

          <div ref={messagesEndRef} className="scroll-anchor" />
        </div>
      </main>
    </>
  );
};

export default SidebarChat;

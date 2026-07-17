/**
 * ChatInput.js
 * Right-panel input form: textarea, attachment button,
 * AI toggle, and the "ASK" submit button.
 */
import React, { useState, useRef, useCallback, useEffect } from 'react';
import './ChatInput.css';

const MAX_CHARS = 2000;

/* ── Attachment Icon ── */
const PaperclipIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
  </svg>
);

/* ── Send Icon ── */
const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

/* ── Spinner Icon ── */
const SpinnerIcon = () => (
  <svg className="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <circle cx="12" cy="12" r="10" strokeOpacity="0.3" />
    <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
  </svg>
);

/* ══════════════════════════════════════════════
   ChatInput Component
   ══════════════════════════════════════════════ */
const ChatInput = ({ onSend, isLoading }) => {
  const [text, setText] = useState('');
  const [aiMode, setAiMode] = useState(true);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef(null);

  const charCount = text.length;
  const isOverLimit = charCount > MAX_CHARS;
  const canSubmit = text.trim().length > 0 && !isLoading && !isOverLimit;

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = `${Math.min(ta.scrollHeight, 180)}px`;
    }
  }, [text]);

  const handleSubmit = useCallback((e) => {
    e?.preventDefault();
    if (!canSubmit) return;
    onSend(text);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [canSubmit, onSend, text]);

  const handleKeyDown = useCallback((e) => {
    // Submit on Enter (not Shift+Enter)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }, [handleSubmit]);

  const handleAttachment = () => {
    // Attachment placeholder – could be extended with file upload
    alert('File attachment coming soon! For now, please describe your document in the text box.');
  };

  return (
    <form
      className={`chat-input-section ${isFocused ? 'chat-input-section--focused' : ''}`}
      onSubmit={handleSubmit}
      aria-label="Chat input form"
    >
      {/* ── Divider ── */}
      <div className="input-divider" />

      {/* ── Input Header ── */}
      <div className="input-header">
        <span className="input-header-label">Ask Gurmat Gyan</span>
        <span className={`char-count ${isOverLimit ? 'char-count--over' : ''}`}>
          {charCount}/{MAX_CHARS}
        </span>
      </div>

      {/* ── Textarea ── */}
      <div className={`textarea-wrapper ${isFocused ? 'textarea-wrapper--focused' : ''}`}>
        <textarea
          ref={textareaRef}
          id="chat-textarea"
          className="chat-textarea"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Type your query or request for Gurmat Gyan..."
          rows={3}
          disabled={isLoading}
          maxLength={MAX_CHARS + 100}
          aria-label="Chat message input"
          aria-describedby="char-count-desc"
        />
      </div>

      {/* ── Action Row ── */}
      <div className="input-action-row">
        {/* Attachment Button */}
        <button
          type="button"
          className="utility-btn attachment-btn"
          onClick={handleAttachment}
          aria-label="Attach file"
          title="Attach file"
          disabled={isLoading}
        >
          <PaperclipIcon />
        </button>

        {/* AI Toggle */}
        <button
          type="button"
          className={`utility-btn ai-toggle-btn ${aiMode ? 'ai-toggle-btn--on' : ''}`}
          onClick={() => setAiMode(!aiMode)}
          aria-label={`AI mode ${aiMode ? 'enabled' : 'disabled'}`}
          aria-pressed={aiMode}
          title="Toggle AI enhanced mode"
        >
          <span className="ai-toggle-badge">AI</span>
          <span className="ai-toggle-status">{aiMode ? 'ON' : 'OFF'}</span>
        </button>

        {/* Spacer */}
        <div className="action-row-spacer" />

        {/* Hint Text */}
        <span className="submit-hint" aria-hidden="true">
          {isLoading ? 'Seeking wisdom...' : 'Enter ↵ to send'}
        </span>

        {/* ASK Button */}
        <button
          type="submit"
          className={`ask-btn ${canSubmit ? 'ask-btn--ready' : ''} ${isLoading ? 'ask-btn--loading' : ''}`}
          disabled={!canSubmit}
          aria-label={isLoading ? 'Waiting for response' : 'Send message'}
          id="ask-submit-button"
        >
          {isLoading ? (
            <>
              <SpinnerIcon />
              <span>Asking...</span>
            </>
          ) : (
            <>
              <SendIcon />
              <span>ASK</span>
            </>
          )}
        </button>
      </div>

      {/* ── Keyboard Shortcut Hint ── */}
      <p className="keyboard-hint" id="char-count-desc" aria-live="polite">
        {isOverLimit
          ? `⚠️ Message too long – please shorten by ${charCount - MAX_CHARS} characters`
          : 'Shift + Enter for new line • Waheguru Ji Ka Khalsa 🙏'}
      </p>
    </form>
  );
};

export default ChatInput;

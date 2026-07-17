/**
 * WisdomPanel.js
 * Right panel: Scholar avatar display, animated status indicator,
 * wave-style audio visualization, and contextual state management.
 */
import React, { useEffect, useState } from 'react';
import './WisdomPanel.css';

/* ── Wave Audio Visualizer ── */
const AudioWave = ({ active }) => (
  <div className={`audio-wave ${active ? 'audio-wave--active' : ''}`} aria-hidden="true">
    {[...Array(7)].map((_, i) => (
      <span key={i} className="wave-bar" style={{ animationDelay: `${i * 0.1}s` }} />
    ))}
  </div>
);

/* ── Status Dot ── */
const StatusDot = ({ status }) => {
  const colors = {
    idle: '#6B7280',
    listening: '#10B981',
    thinking: '#F59E0B',
  };
  return (
    <span
      className={`status-dot ${status !== 'idle' ? 'status-dot--pulse' : ''}`}
      style={{ '--dot-color': colors[status] || colors.idle }}
    />
  );
};

/* ── Status Labels ── */
const STATUS_LABELS = {
  idle: "Gurmat Gyan's Wisdom Ready",
  listening: "Gurmat Gyan's Wisdom Listening...",
  thinking: "Gurmat Gyan is Contemplating...",
};

const STATUS_SUBLABELS = {
  idle: "Ask a question to receive Gyan",
  listening: "Processing your sacred query",
  thinking: "Seeking wisdom from Gurmat...",
};

/* ══════════════════════════════════════════════
   WisdomPanel Component
   ══════════════════════════════════════════════ */
const WisdomPanel = ({ botStatus }) => {
  const [avatarLoaded, setAvatarLoaded] = useState(false);

  // Floating animation keyframe reset on status change
  useEffect(() => {}, [botStatus]);

  const isActive = botStatus !== 'idle';

  return (
    <div className="wisdom-panel">
      {/* ── Panel Header ── */}
      <div className="wisdom-header">
        <div className="wisdom-header-line" />
        <span className="wisdom-header-text">Wisdom Panel</span>
        <div className="wisdom-header-line" />
      </div>

      {/* ── Top Status Bar ── */}
      <div className={`status-bar ${isActive ? 'status-bar--active' : ''}`}>
        <StatusDot status={botStatus} />
        <AudioWave active={isActive} />
        <span className="status-label">{STATUS_LABELS[botStatus]}</span>
      </div>

      {/* ── Avatar Section ── */}
      <div className="avatar-section">
        {/* Decorative rings */}
        <div className={`avatar-ring avatar-ring--outer ${isActive ? 'avatar-ring--animated' : ''}`} />
        <div className={`avatar-ring avatar-ring--inner ${isActive ? 'avatar-ring--animated' : ''}`} />

        {/* Glow effect */}
        <div className={`avatar-glow ${isActive ? 'avatar-glow--active' : ''}`} />

        {/* Scholar Image */}
        <div className="avatar-frame">
          <img
            src="/scholar-avatar.png"
            alt="Gurmat Gyan – Wise Sikh Scholar"
            className={`scholar-image ${avatarLoaded ? 'scholar-image--loaded' : ''} ${isActive ? 'scholar-image--active' : ''}`}
            onLoad={() => setAvatarLoaded(true)}
            draggable={false}
          />
          {!avatarLoaded && (
            <div className="avatar-placeholder" aria-hidden="true">
              <div className="avatar-placeholder-icon">🙏</div>
            </div>
          )}
        </div>

        {/* Floating particles (decorative) */}
        <div className={`particles ${isActive ? 'particles--visible' : ''}`}>
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                '--particle-angle': `${i * 60}deg`,
                '--particle-delay': `${i * 0.3}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* ── Bottom Status Bar ── */}
      <div className={`status-bar status-bar--bottom ${isActive ? 'status-bar--active' : ''}`}>
        <span className="status-sublabel">{STATUS_SUBLABELS[botStatus]}</span>
      </div>

      {/* ── Decorative Quote ── */}
      <div className="wisdom-quote">
        <span className="quote-symbol">❝</span>
        <p className="quote-text">
          ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ
        </p>
        <p className="quote-translation">
          True is His Name, Creative His Personality and Immortal His Form
        </p>
      </div>

      {/* ── Decorative Bottom Border ── */}
      <div className="wisdom-panel-footer">
        <div className="footer-dots">
          {[...Array(3)].map((_, i) => (
            <span key={i} className="footer-dot" style={{ animationDelay: `${i * 0.5}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default WisdomPanel;

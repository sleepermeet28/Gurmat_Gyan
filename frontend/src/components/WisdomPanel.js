/**
 * WisdomPanel.js
 * Right panel: Scholar avatar display, animated status indicator,
 * wave-style audio visualization, and contextual state management.
 */
import React, { useEffect, useRef, useState } from 'react';
import * as PIXI from 'pixi.js';
import { Live2DModel } from 'pixi-live2d-display/cubism4';
import './WisdomPanel.css';

window.PIXI = PIXI;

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
  const canvasRef = useRef(null);
  const [avatarLoaded, setAvatarLoaded] = useState(false);

  const isActive = botStatus !== 'idle';

  useEffect(() => {
    let isMounted = true;
    let app;

    // Cubism 4 models require the native Core SDK as a global script,
    // loaded via a <script> tag in public/index.html — NOT via npm.
    // If this is missing, Live2DModel.from() will fail silently later.
    if (!window.Live2DCubismCore) {
      console.error(
        '[WisdomPanel] window.Live2DCubismCore is missing. Add ' +
        '<script src="https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js"></script> ' +
        'to public/index.html, above your bundled app script.'
      );
      return () => { isMounted = false; };
    }

    try {
      app = new PIXI.Application({
        view: canvasRef.current,
        transparent: true, // valid in pixi.js v6; would need backgroundAlpha: 0 in v7
        width: 500,
        height: 500,
      });
    } catch (err) {
      console.error('[WisdomPanel] Failed to create PIXI.Application:', err);
      return () => { isMounted = false; };
    }

    Live2DModel.from('/Avatar/Gemini_Generated_Avatar_For_GurmatAI_Live2d.model3.json')
      .then((model) => {
        if (!isMounted || !app.stage) {
          model.destroy();
          return;
        }

        app.stage.addChild(model);
        model.interactive = false;
        console.log('[WisdomPanel] Avatar loaded! Original size:', model.width, model.height);

        // Calculate scale to fit inside 500x500
        const scale = 500 / Math.max(model.width, model.height);
        model.scale.set(scale);

        // Center the model in the canvas
        model.x = 250 - (model.width / 2);
        model.y = 250 - (model.height / 2);

        setAvatarLoaded(true);
      })
      .catch((err) => {
        console.error('[WisdomPanel] Failed to load Live2D model:', err);
      });

    return () => {
      isMounted = false;
      if (!app) return;
      try {
        // IMPORTANT: first arg is `removeView`. Passing `true` here rips the
        // <canvas> DOM node out of the page — which is why it was vanishing
        // from the Elements tab. React owns that node's lifecycle, so we
        // pass `false` and only let Pixi clean up its own resources.
        app.destroy(false, { children: true, texture: true, baseTexture: true });
      } catch (error) {
        console.warn('[WisdomPanel] Error during PIXI cleanup:', error);
      }
    };
  }, []);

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
        {/* Live2D Avatar Canvas */}
        <div className="avatar-frame">
          <canvas
            ref={canvasRef}
            style={{ width: '400px', height: '400px' }}
          />
          {/* Decorative rings */}
          <div className={`avatar-ring avatar-ring--outer ${isActive ? 'avatar-ring--animated' : ''}`} />
          <div className={`avatar-ring avatar-ring--inner ${isActive ? 'avatar-ring--animated' : ''}`} />

          {/* Glow effect */}
          <div className={`avatar-glow ${isActive ? 'avatar-glow--active' : ''}`} />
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
/**
 * App.js – Main Layout Coordinator
 * Manages the 60/40 split-screen layout and global chat state
 */
import React, { useState, useCallback } from 'react';
import SidebarChat from './components/SidebarChat';
import WisdomPanel from './components/WisdomPanel';
import ChatInput from './components/ChatInput';
import './App.css';

function App() {
  // ── Conversation State (persisted across turns) ──
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: `**ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ, ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਿਹ!** 🙏

ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, ਪਿਆਰੇ ਜਗਿਆਸੂ। ਮੈਂ **ਗੁਰਮਤਿ ਗਿਆਨ** ਹਾਂ, ਸਿੱਖੀ ਦੀ ਅਥਾਹ ਬੁੱਧੀ ਵੱਲ ਤੁਹਾਡਾ ਮਾਰਗਦਰਸ਼ਕ।

ਤੁਸੀਂ ਮੈਨੂੰ ਇਹਨਾਂ ਵਿਸ਼ਿਆਂ ਬਾਰੇ ਪੁੱਛ ਸਕਦੇ ਹੋ:

* **ਦਸ ਸਿੱਖ ਗੁਰੂ ਸਾਹਿਬਾਨ** ਅਤੇ ਉਹਨਾਂ ਦੀਆਂ ਇਲਾਹੀ ਸਿੱਖਿਆਵਾਂ
* **ਗੁਰਬਾਣੀ** ਦੀਆਂ ਤੁਕਾਂ ਅਤੇ ਉਹਨਾਂ ਦੇ ਅਧਿਆਤਮਿਕ ਅਰਥ
* **ਸਿੱਖ ਇਤਿਹਾਸ** — ਜੰਗਾਂ, ਕੁਰਬਾਨੀਆਂ ਅਤੇ ਮੁੱਖ ਘਟਨਾਵਾਂ
* **ਗੁਰਮਤਿ ਫਲਸਫਾ** ਅਤੇ ਧਰਮੀ ਜੀਵਨ ਦਾ ਮਾਰਗ
* **ਸਿੱਖ ਰੀਤੀ-ਰਿਵਾਜ**, ਪਰੰਪਰਾਵਾਂ ਅਤੇ ਰਹਿਤ ਮਰਯਾਦਾ

ਅੱਜ ਤੁਸੀਂ ਕਿਹੜਾ ਗਿਆਨ ਪ੍ਰਾਪਤ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?`,
      timestamp: new Date(),
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [botStatus, setBotStatus] = useState('idle'); // 'idle' | 'thinking' | 'speaking'
  const [error, setError] = useState(null);
  const [currentAudio, setCurrentAudio] = useState(null);

  /**
   * Sends a message to the backend and appends the response
   */
  const sendMessage = useCallback(async (userText) => {
    if (!userText.trim() || isLoading) return;

    setError(null);
    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userText.trim(),
      timestamp: new Date(),
    };

    // Append user message immediately
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    setBotStatus('thinking');

    try {
      // Build the payload (only role + content for the API)
      const apiMessages = updatedMessages.map(({ role, content }) => ({ role, content }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Server error: ${response.status}`);
      }

      const assistantMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Handle Audio Playback and Lip Sync
      if (data.audio) {
        setBotStatus('speaking');
        const audio = new Audio(`data:audio/mpeg;base64,${data.audio}`);
        
        setCurrentAudio(audio);

        audio.play().catch(err => {
          console.error('Audio playback error:', err);
          setBotStatus('idle');
          setCurrentAudio(null);
        });

        audio.onended = () => {
          setBotStatus('idle');
          setCurrentAudio(null);
        };
      } else {
        setBotStatus('idle');
      }

    } catch (err) {
      console.error('Chat error:', err);
      setError(err.message || 'Failed to get a response. Please try again.');
      setBotStatus('idle');
    } finally {
      setIsLoading(false);
    }
  }, [messages, isLoading]);

  return (
    <div className="app-container">
      {/* ── Left Panel: Chat Area (60%) ── */}
      <div className="panel panel-chat">
        <SidebarChat
          messages={messages}
          isLoading={isLoading}
          error={error}
          onDismissError={() => setError(null)}
        />
      </div>

      {/* ── Right Panel: Wisdom Panel (40%) ── */}
      <div className="panel panel-wisdom">
        <WisdomPanel botStatus={botStatus} currentAudio={currentAudio} />
        <ChatInput
          onSend={sendMessage}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}

export default App;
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
  // ── Conversation State (persisted across turns for Claude's memory) ──
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: `**Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh!** 🙏\n\nSat Sri Akal, dear seeker. I am **Gurmat Gyan**, your guide to the profound wisdom of Sikhi.\n\nYou may ask me about:\n- **The ten Sikh Gurus** and their divine teachings\n- **Gurbani** verses and their spiritual meanings\n- **Sikh history** — battles, sacrifices, and key events\n- **Gurmat philosophy** and the path of righteous living\n- **Sikh ceremonies**, traditions, and the Rehat Maryada\n\nWhat wisdom do you seek today?`,
      timestamp: new Date(),
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [botStatus, setBotStatus] = useState('idle'); // 'idle' | 'listening' | 'thinking'
  const [error, setError] = useState(null);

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

      if (data.audio) {
        const audio = new Audio(`data:audio/mpeg;base64,${data.audio}`);
        audio.play();
      }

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
    } catch (err) {
      console.error('Chat error:', err);
      setError(err.message || 'Failed to get a response. Please try again.');
      // Remove the optimistically added user message on failure? No – keep it so user sees what they sent
    } finally {
      setIsLoading(false);
      setBotStatus('idle');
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
        <WisdomPanel botStatus={botStatus} />
        <ChatInput
          onSend={sendMessage}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}

export default App;

/**
 * AgentForge Chat Widget - Embeddable Script
 * 
 * Usage: Add this script to your website:
 * <script src="https://your-domain.com/widget.js" data-bot-id="your-bot-id"></script>
 */
(function() {
  'use strict';

  // Configuration
  const WIDGET_ID = 'agentforge-chat-widget';
  const API_BASE_URL = 'https://spmxctqgsgrjntbjeaxa.supabase.co/functions/v1';
  
  // Get bot ID from script tag
  const currentScript = document.currentScript || (function() {
    const scripts = document.getElementsByTagName('script');
    return scripts[scripts.length - 1];
  })();
  
  const botId = currentScript.dataset.botId;
  
  if (!botId) {
    console.error('[AgentForge] Missing data-bot-id attribute on script tag');
    return;
  }

  // Prevent duplicate initialization
  if (document.getElementById(WIDGET_ID)) {
    console.warn('[AgentForge] Widget already initialized');
    return;
  }

  // State
  let isOpen = false;
  let messages = [];
  let conversationId = null;
  let isTyping = false;
  let botConfig = {
    name: 'AI Assistant',
    welcomeMessage: 'Hello! How can I help you today?',
    primaryColor: '#2563eb'
  };

  // Styles
  const styles = `
    #${WIDGET_ID} {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 999999;
    }

    #${WIDGET_ID} * {
      box-sizing: border-box;
    }

    .af-toggle-btn {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      border: none;
      background: var(--af-primary, #2563eb);
      color: white;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .af-toggle-btn:hover {
      transform: scale(1.05);
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
    }

    .af-toggle-btn svg {
      width: 24px;
      height: 24px;
    }

    .af-chat-window {
      display: none;
      width: 380px;
      height: 600px;
      max-height: calc(100vh - 100px);
      background: #ffffff;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
      flex-direction: column;
      overflow: hidden;
      animation: af-slide-up 0.3s ease-out;
    }

    .af-chat-window.open {
      display: flex;
    }

    @keyframes af-slide-up {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .af-header {
      background: var(--af-primary, #2563eb);
      color: white;
      padding: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .af-header-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .af-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .af-header-text h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }

    .af-header-text span {
      font-size: 12px;
      opacity: 0.8;
    }

    .af-close-btn {
      background: none;
      border: none;
      color: white;
      cursor: pointer;
      padding: 8px;
      opacity: 0.8;
      transition: opacity 0.2s;
    }

    .af-close-btn:hover {
      opacity: 1;
    }

    .af-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      background: #f8fafc;
    }

    .af-message {
      margin-bottom: 12px;
      display: flex;
      flex-direction: column;
    }

    .af-message.user {
      align-items: flex-end;
    }

    .af-message.assistant {
      align-items: flex-start;
    }

    .af-message-bubble {
      max-width: 85%;
      padding: 12px 16px;
      border-radius: 16px;
      font-size: 14px;
      line-height: 1.5;
      word-wrap: break-word;
    }

    .af-message.user .af-message-bubble {
      background: var(--af-primary, #2563eb);
      color: white;
      border-bottom-right-radius: 4px;
    }

    .af-message.assistant .af-message-bubble {
      background: white;
      color: #1f2937;
      border: 1px solid #e5e7eb;
      border-bottom-left-radius: 4px;
    }

    .af-message-time {
      font-size: 11px;
      color: #9ca3af;
      margin-top: 4px;
    }

    .af-typing {
      display: flex;
      gap: 4px;
      padding: 12px 16px;
      background: white;
      border-radius: 16px;
      border: 1px solid #e5e7eb;
      width: fit-content;
    }

    .af-typing-dot {
      width: 8px;
      height: 8px;
      background: #9ca3af;
      border-radius: 50%;
      animation: af-bounce 1.4s infinite ease-in-out;
    }

    .af-typing-dot:nth-child(1) { animation-delay: -0.32s; }
    .af-typing-dot:nth-child(2) { animation-delay: -0.16s; }

    @keyframes af-bounce {
      0%, 80%, 100% { transform: scale(0.8); }
      40% { transform: scale(1.2); }
    }

    .af-input-area {
      padding: 16px;
      background: white;
      border-top: 1px solid #e5e7eb;
      display: flex;
      gap: 8px;
    }

    .af-input {
      flex: 1;
      border: 1px solid #e5e7eb;
      border-radius: 24px;
      padding: 12px 16px;
      font-size: 14px;
      outline: none;
      transition: border-color 0.2s;
    }

    .af-input:focus {
      border-color: var(--af-primary, #2563eb);
    }

    .af-input::placeholder {
      color: #9ca3af;
    }

    .af-send-btn {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: none;
      background: var(--af-primary, #2563eb);
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }

    .af-send-btn:hover:not(:disabled) {
      filter: brightness(1.1);
    }

    .af-send-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (max-width: 420px) {
      .af-chat-window {
        width: 100vw;
        height: 100vh;
        max-height: 100vh;
        border-radius: 0;
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
      }
    }
  `;

  // Icons
  const icons = {
    message: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>',
    close: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>',
    send: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>',
    bot: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24" height="24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>'
  };

  // Create widget HTML
  function createWidget() {
    // Add styles
    const styleEl = document.createElement('style');
    styleEl.textContent = styles;
    document.head.appendChild(styleEl);

    // Create container
    const container = document.createElement('div');
    container.id = WIDGET_ID;
    container.style.setProperty('--af-primary', botConfig.primaryColor);

    container.innerHTML = `
      <div class="af-chat-window" id="af-chat-window">
        <div class="af-header">
          <div class="af-header-info">
            <div class="af-avatar">${icons.bot}</div>
            <div class="af-header-text">
              <h3 id="af-bot-name">${botConfig.name}</h3>
              <span>Online</span>
            </div>
          </div>
          <button class="af-close-btn" id="af-close-btn">${icons.close}</button>
        </div>
        <div class="af-messages" id="af-messages"></div>
        <div class="af-input-area">
          <input type="text" class="af-input" id="af-input" placeholder="Type a message..." />
          <button class="af-send-btn" id="af-send-btn">${icons.send}</button>
        </div>
      </div>
      <button class="af-toggle-btn" id="af-toggle-btn">${icons.message}</button>
    `;

    document.body.appendChild(container);

    // Event listeners
    document.getElementById('af-toggle-btn').addEventListener('click', toggleChat);
    document.getElementById('af-close-btn').addEventListener('click', toggleChat);
    document.getElementById('af-send-btn').addEventListener('click', sendMessage);
    document.getElementById('af-input').addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
  }

  // Toggle chat open/close
  function toggleChat() {
    isOpen = !isOpen;
    const chatWindow = document.getElementById('af-chat-window');
    const toggleBtn = document.getElementById('af-toggle-btn');

    if (isOpen) {
      chatWindow.classList.add('open');
      toggleBtn.style.display = 'none';
      
      // Add welcome message on first open
      if (messages.length === 0) {
        addMessage('assistant', botConfig.welcomeMessage);
      }
      
      // Focus input
      setTimeout(() => {
        document.getElementById('af-input').focus();
      }, 100);
    } else {
      chatWindow.classList.remove('open');
      toggleBtn.style.display = 'flex';
    }
  }

  // Add message to UI
  function addMessage(role, content) {
    const message = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date().toISOString()
    };
    messages.push(message);
    renderMessages();
    scrollToBottom();
  }

  // Render all messages
  function renderMessages() {
    const container = document.getElementById('af-messages');
    container.innerHTML = messages.map(msg => `
      <div class="af-message ${msg.role}">
        <div class="af-message-bubble">${escapeHtml(msg.content)}</div>
        <span class="af-message-time">${formatTime(msg.timestamp)}</span>
      </div>
    `).join('') + (isTyping ? `
      <div class="af-message assistant">
        <div class="af-typing">
          <div class="af-typing-dot"></div>
          <div class="af-typing-dot"></div>
          <div class="af-typing-dot"></div>
        </div>
      </div>
    ` : '');
  }

  // Send message
  async function sendMessage() {
    const input = document.getElementById('af-input');
    const content = input.value.trim();
    
    if (!content || isTyping) return;

    // Clear input and add user message
    input.value = '';
    addMessage('user', content);

    // Show typing indicator
    isTyping = true;
    renderMessages();
    scrollToBottom();

    try {
      const response = await fetch(`${API_BASE_URL}/chat-response`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bot_id: botId,
          query: content,
          conversation_id: conversationId
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      
      // Update conversation ID for context
      if (data.conversation_id) {
        conversationId = data.conversation_id;
      }

      isTyping = false;
      addMessage('assistant', data.answer || 'Sorry, I encountered an error.');
    } catch (error) {
      console.error('[AgentForge] Error:', error);
      isTyping = false;
      addMessage('assistant', 'Sorry, I\'m having trouble connecting. Please try again.');
    }
  }

  // Utility functions
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function formatTime(timestamp) {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  function scrollToBottom() {
    const container = document.getElementById('af-messages');
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }

  // Fetch bot config (optional - gracefully degrades)
  async function fetchBotConfig() {
    try {
      // For now, use defaults. In production, fetch from an endpoint
      // const response = await fetch(`${API_BASE_URL}/get-bot-config?bot_id=${botId}`);
      // const data = await response.json();
      // botConfig = { ...botConfig, ...data };
    } catch (error) {
      console.warn('[AgentForge] Could not fetch bot config, using defaults');
    }
  }

  // Initialize
  async function init() {
    await fetchBotConfig();
    createWidget();
    console.log('[AgentForge] Widget initialized for bot:', botId);
  }

  // Wait for DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// Kevin AI Assistant - Popup Script

const API_CONFIG = {
  endpoint: 'https://api.minimax.chat/v1/text/chatcompletion_pro',
  model: 'abab6.5s-chat',
  apiKey: '' 
};

const prompts = {
  summarize: '请用简洁的语言总结以下内容，不超过100字：\n\n',
  rewrite: '请用不同的表达方式改写以下内容，保持原意：\n\n',
  translate: '请翻译成英文：\n\n',
  improve: '请优化以下内容的表达，使其更专业、流畅：\n\n'
};

// Chat history
let chatHistory = [];

// DOM Elements
let toolOutputArea = document.getElementById('outputText');
let toolLoading = document.getElementById('loading');
let toolInputText = document.getElementById('inputText');
let chatMessages = document.getElementById('chatMessages');
let chatInput = document.getElementById('chatInput');
let chatLoading = document.getElementById('chatLoading');
let emptyChat = document.getElementById('emptyChat');

// Load API Key
chrome.storage.sync.get(['aiApiKey'], function(result) {
  if (result.aiApiKey) {
    API_CONFIG.apiKey = result.aiApiKey;
  }
});

// Mode Switch
function switchMode(mode) {
  document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
  
  if (mode === 'tool') {
    document.querySelector('.mode-btn:first-child').classList.add('active');
    document.getElementById('toolMode').classList.add('active');
  } else {
    document.querySelector('.mode-btn:last-child').classList.add('active');
    document.getElementById('chatMode').classList.add('active');
  }
}

// Tool Mode Functions
async function processText(action) {
  const text = toolInputText.value.trim();
  
  if (!text) {
    toolOutputArea.textContent = '请先输入需要处理的文本';
    return;
  }
  
  if (!API_CONFIG.apiKey) {
    toolOutputArea.textContent = '请先配置 API Key（在 popup.js 中设置）';
    return;
  }
  
  toolLoading.classList.add('active');
  toolOutputArea.textContent = '';
  
  try {
    const prompt = prompts[action] + text;
    const response = await fetch(API_CONFIG.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_CONFIG.apiKey}`
      },
      body: JSON.stringify({
        model: API_CONFIG.model,
        messages: [
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });
    
    const data = await response.json();
    
    if (data.choices && data.choices[0]) {
      toolOutputArea.textContent = data.choices[0].message.content;
    } else if (data.error) {
      toolOutputArea.textContent = '错误: ' + data.error.message;
    } else {
      toolOutputArea.textContent = '处理完成';
    }
  } catch (error) {
    toolOutputArea.textContent = '网络错误: ' + error.message;
  } finally {
    toolLoading.classList.remove('active');
  }
}

// Chat Mode Functions
function handleChatKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

function sendQuickPrompt(prompt) {
  chatInput.value = prompt;
  sendMessage();
}

async function sendMessage() {
  const message = chatInput.value.trim();
  if (!message) return;
  
  if (!API_CONFIG.apiKey) {
    addMessage('error', '请先配置 API Key（在 popup.js 中设置）');
    return;
  }
  
  // Add user message
  addMessage('user', message);
  chatInput.value = '';
  
  // Show loading
  chatLoading.classList.add('active');
  emptyChat.style.display = 'none';
  
  // Add to history
  chatHistory.push({ role: 'user', content: message });
  
  try {
    const response = await fetch(API_CONFIG.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_CONFIG.apiKey}`
      },
      body: JSON.stringify({
        model: API_CONFIG.model,
        messages: chatHistory,
        temperature: 0.7,
        max_tokens: 2000
      })
    });
    
    const data = await response.json();
    
    chatLoading.classList.remove('active');
    
    if (data.choices && data.choices[0]) {
      const aiMessage = data.choices[0].message.content;
      addMessage('ai', aiMessage);
      chatHistory.push({ role: 'assistant', content: aiMessage });
    } else if (data.error) {
      addMessage('error', '错误: ' + data.error.message);
    } else {
      addMessage('error', '抱歉，发生了未知错误');
    }
  } catch (error) {
    chatLoading.classList.remove('active');
    addMessage('error', '网络错误: ' + error.message);
  }
}

function addMessage(type, content) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;
  messageDiv.textContent = content;
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Initialize
toolInputText.focus();

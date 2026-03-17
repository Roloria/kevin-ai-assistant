// Kevin AI Assistant - Popup Script

const API_CONFIG = {
  // 可以配置自己的 AI API
  endpoint: 'https://api.minimax.chat/v1/text/chatcompletion_pro',
  model: 'abab6.5s-chat',
  apiKey: '' // 用户需要配置自己的 API Key
};

const prompts = {
  summarize: '请用简洁的语言总结以下内容，不超过100字：\n\n',
  rewrite: '请用不同的表达方式改写以下内容，保持原意：\n\n',
  translate: '请翻译成英文：\n\n',
  improve: '请优化以下内容的表达，使其更专业、流畅：\n\n'
};

let outputArea = document.getElementById('outputText');
let loading = document.getElementById('loading');
let inputText = document.getElementById('inputText');

// 从存储中加载 API Key
chrome.storage.sync.get(['aiApiKey'], function(result) {
  if (result.aiApiKey) {
    API_CONFIG.apiKey = result.aiApiKey;
  }
});

async function processText(action) {
  const text = inputText.value.trim();
  
  if (!text) {
    outputArea.textContent = '请先输入需要处理的文本';
    return;
  }
  
  if (!API_CONFIG.apiKey) {
    outputArea.textContent = '请先配置 API Key（点击插件图标 > 设置）';
    return;
  }
  
  // 显示加载状态
  loading.classList.add('active');
  outputArea.textContent = '';
  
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
      outputArea.textContent = data.choices[0].message.content;
    } else if (data.error) {
      outputArea.textContent = '错误: ' + data.error.message;
    } else {
      outputArea.textContent = '处理完成';
    }
  } catch (error) {
    outputArea.textContent = '网络错误: ' + error.message;
  } finally {
    loading.classList.remove('active');
  }
}

// 快捷键处理
document.addEventListener('keydown', function(e) {
  if (e.ctrlKey || e.metaKey) {
    switch(e.key) {
      case 'Enter':
        processText('summarize');
        break;
    }
  }
});

// 页面加载完成后聚焦输入框
inputText.focus();

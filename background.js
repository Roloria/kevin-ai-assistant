// Kevin AI Assistant - Background Service Worker

// 监听插件安装事件
chrome.runtime.onInstalled.addListener(function(details) {
  if (details.reason === 'install') {
    console.log('Kevin AI Assistant installed!');
    
    // 设置默认配置
    chrome.storage.sync.set({
      firstRun: true,
      apiKey: ''
    });
  }
});

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'getSettings') {
    chrome.storage.sync.get(['aiApiKey'], function(result) {
      sendResponse({ apiKey: result.aiApiKey || '' });
    });
    return true;
  }
  
  if (request.action === 'saveSettings') {
    chrome.storage.sync.set({ aiApiKey: request.apiKey }, function() {
      sendResponse({ success: true });
    });
    return true;
  }
});

console.log('Kevin AI Assistant background service worker loaded');

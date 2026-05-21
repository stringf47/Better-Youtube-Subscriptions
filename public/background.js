// Background service worker for Better Youtube Subscriptions
// Opens the side panel when the extension icon is clicked

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

chrome.runtime.onInstalled.addListener(() => {
  console.log('Better Youtube Subscriptions installed');
});

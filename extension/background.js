browser.action.onClicked.addListener(async tab => {
  if (!tab.url || !/^https:\/\/([a-z0-9-]+\.)?ieduca\.com\//i.test(tab.url)) return;
  await browser.scripting.executeScript({target:{tabId:tab.id},files:['content.js']});
});

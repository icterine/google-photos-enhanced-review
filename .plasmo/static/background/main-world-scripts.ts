import staticContentsOverlay from "url:../../static/contents/overlay"
chrome.scripting.registerContentScripts([
  {"id":"staticContentsOverlay","js":[staticContentsOverlay.split("/").pop().split("?")[0]],"matches":["https://photos.google.com/*"],"world":"MAIN"}
]).catch(_ => {})

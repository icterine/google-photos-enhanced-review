import type { PlasmoCSConfig } from "plasmo"

export const config: PlasmoCSConfig = {
  matches: ["https://photos.google.com/*"]
}

// Inject the toolkit into the MAIN world
const script = document.createElement("script")
script.src = chrome.runtime.getURL("assets/google_photos_toolkit.user.js")
document.documentElement.appendChild(script)

// Listen for background messages and forward to MAIN world
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "toggle_overlay") {
    window.postMessage({ type: "TOGGLE_OVERLAY" }, "*")
  }
})

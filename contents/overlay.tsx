import type { PlasmoCSConfig } from "plasmo"
import { useEffect, useState } from "react"
import { PhotoViewer } from "~components/PhotoViewer"
import "./overlay.css"

export const config: PlasmoCSConfig = {
  matches: ["https://photos.google.com/*"],
  world: "MAIN"
}

export const getRootContainer = () => {
  return new Promise((resolve) => {
    const checkInterval = setInterval(() => {
      const rootContainer = document.querySelector("body")
      if (rootContainer) {
        clearInterval(checkInterval)
        resolve(rootContainer)
      }
    }, 137)
  })
}

const Overlay = () => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const messageListener = (e: MessageEvent) => {
      if (e.data?.type === "TOGGLE_OVERLAY") {
        setIsVisible((prev) => !prev)
      }
    }
    
    window.addEventListener("message", messageListener)
    
    return () => {
      window.removeEventListener("message", messageListener)
    }
  }, [])

  if (!isVisible) return null

  return (
    <div className="plasmo-overlay-container">
      <div className="plasmo-overlay-header">
        <h2>Multi-Preview</h2>
        <button onClick={() => setIsVisible(false)} className="plasmo-close-btn">
          Close
        </button>
      </div>
      <PhotoViewer />
    </div>
  )
}

export default Overlay

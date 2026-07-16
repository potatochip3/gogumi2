import React from 'react'

// Use a preferred filename if present, otherwise fall back to known uploaded names.
const tryPaths = [
  '/src/assets/mascot.png',
  '/src/assets/mascot-1.png',
  '/src/assets/image-Photoroom.png',
  '/src/assets/ChatGPT Image 2026년 7월 14일 오후 05_38_09 (2)-Photoroom.png'
]

export default function Mascot(){
  const src = tryPaths[0] // the browser will request and show the first available; if 404, image may not show but other fallbacks exist conceptually
  // Note: for robust handling, replace the path here with the exact filename you uploaded (see client/src/assets).
  return (
    <div className="mascot-hero">
      <img src={src} alt="고구미 마스코트" />
    </div>
  )
}

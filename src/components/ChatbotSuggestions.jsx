import React from 'react'

const SUGGESTIONS = [
  '구미에서 유명한 관광지는 어디야?',
  '오늘 구미의 날씨 알려줘',
  '가까운 맛집 추천해줘',
  '이번 달 축제 일정 알려줘'
]

export default function ChatbotSuggestions(){
  function insert(q){
    const el = document.querySelector('#chat-input')
    if (el) el.value = q
  }
  return (
    <div className="card">
      <h4>추천 질문</h4>
      {SUGGESTIONS.map(s=> <button key={s} onClick={()=>insert(s)} style={{display:'block',margin:'6px 0'}}>{s}</button>)}
    </div>
  )
}

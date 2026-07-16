import React from 'react'
import MapView from './components/MapView'
import Board from './components/Board'
import Festivals from './components/Festivals'
import WeatherWidget from './components/WeatherWidget'
import ChatbotSuggestions from './components/ChatbotSuggestions'
import Mascot from './components/Mascot'
import { useTranslation } from 'react-i18next'

export default function App(){
  const { t, i18n } = useTranslation()
  return (
    <div className="app">
      <header className="app-header">
        <div className="branding">
          <div className="branding-left">
            <img src="/src/assets/image-Photoroom.png" alt="마스코트" className="header-mascot" />
            <div>
              <h1>{t('title')}</h1>
              <div className="tagline">구미를 더 맛있고 즐겁게</div>
            </div>
          </div>
        </div>
        <div className="lang">
          <button onClick={() => i18n.changeLanguage('ko')}>KO</button>
          <button onClick={() => i18n.changeLanguage('en')}>EN</button>
        </div>
      </header>

      <div className="hero">
        <div className="hero-inner">
          <Mascot />
          <div className="hero-text">
            <h2>발견하고, 기록하고, 나누는 여행 플랫폼</h2>
            <p>내 주변 관광지·맛집을 한눈에 보고, 축제 일정을 확인하세요.</p>
          </div>
        </div>
      </div>

      <main className="grid">
        <section className="map-section">
          <MapView />
        </section>
        <aside className="side">
          <WeatherWidget />
          <ChatbotSuggestions />
          <Board />
          <Festivals />
        </aside>
      </main>
    </div>
  )
}

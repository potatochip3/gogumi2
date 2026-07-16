import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  ko: {
    translation: {
      "title": "고구미",
      "map": "지도",
      "board": "게시판",
      "festivals": "축제",
      "weather": "날씨",
      "search": "검색",
      "ask_examples": "추천 질문"
    }
  },
  en: {
    translation: {
      "title": "Gogumi",
      "map": "Map",
      "board": "Board",
      "festivals": "Festivals",
      "weather": "Weather",
      "search": "Search",
      "ask_examples": "Suggested questions"
    }
  }
}

i18n.use(initReactI18next).init({
  resources,
  lng: 'ko',
  fallbackLng: 'ko',
  interpolation: { escapeValue: false }
})

export default i18n

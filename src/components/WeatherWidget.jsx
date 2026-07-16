import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function WeatherWidget(){
  const [weather, setWeather] = useState(null)

  useEffect(()=>{
    // default center (구미)
    const lat = 36.12, lon = 128.35
    axios.get(`/api/weather?lat=${lat}&lon=${lon}`).then(r=> setWeather(r.data)).catch(()=>{})
  },[])

  if (!weather) return <div className="card">날씨 불러오는 중...</div>

  return (
    <div className="card">
      <h4>현재 날씨</h4>
      <div>{weather.name}</div>
      <div>{weather.weather && weather.weather[0].description}</div>
      <div>{weather.main && `${weather.main.temp}°C`}</div>
    </div>
  )
}

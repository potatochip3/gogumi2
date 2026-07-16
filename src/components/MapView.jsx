import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import axios from 'axios'

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png'
});

export default function MapView(){
  const [places, setPlaces] = useState([])

  useEffect(()=>{
    axios.get('/api/places').then(r=> setPlaces(r.data.items || []))
  },[])

  const center = [36.12, 128.35]
  return (
    <div className="card">
      <MapContainer center={center} zoom={11} className="leaflet-container">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {places.map((p, idx)=>{
          const lat = parseFloat(p.mapy || p.mapY || 0)
          const lon = parseFloat(p.mapx || p.mapX || 0)
          if (!lat || !lon) return null
          return (
            <Marker key={p.contentid || idx} position={[lat, lon]}>
              <Popup>
                <strong>{p.title}</strong><br/>{p.addr1}<br/>
                <a href={`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`} target="_blank" rel="noreferrer">길찾기</a>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}

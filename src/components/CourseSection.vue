<template>
  <section class="section" id="course">
    <div class="shell card">
      <div class="detail-grid">
        <div class="detail-panel">
          <p class="eyebrow2">{{ categoryData.subtitle }}</p>
          <h3>{{ categoryData.title }}</h3>
          <p>{{ categoryData.description }}</p>
          <ul class="highlights">
            <li v-for="(highlight, idx) in categoryData.highlights" :key="idx">
              {{ highlight }}
            </li>
          </ul>
        </div>

        <div class="map-card">
          <div class="map-header">
            <h4>추천 위치</h4>
            <p>{{ categoryData.title }} 지도</p>
          </div>
          <div id="map" ref="mapRef"></div>
        </div>
      </div>

      <!-- 장소 목록 (3x2 그리드 + 스크롤) -->
      <div class="place-container">
        <h4 style="margin: 20px 0 12px; font-size: 16px;">카테고리 장소</h4>
        <div class="place-list">
          <div 
            v-for="item in items" 
            :key="item.contentid || item.title" 
            class="place-item"
            @click="selectPlace(item)">
            <img 
              :src="item.firstimage || 'images/image-Photoroom.png'" 
              :alt="item.title"
              class="place-image" />
            <div class="place-info">
              <strong class="place-title">{{ item.title }}</strong>
              <span class="place-addr">📍 {{ item.addr1 }}</span>
              <span v-if="item.tel" class="place-tel">📞 {{ item.tel }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { onMounted, ref, watch } from 'vue'
import L from 'leaflet'

// Fix leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png'
})

export default {
  props: {
    categoryData: {
      type: Object,
      required: true
    },
    items: {
      type: Array,
      default: () => []
    },
    mapRef: {
      type: Object,
      default: null
    }
  },

  setup(props) {
    const mapRef = ref(null)
    let mapInstance = null
    let markerLayer = null

    const initMap = () => {
      if (mapInstance) return

      mapInstance = L.map(mapRef.value).setView([36.12, 128.35], 12)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap'
      }).addTo(mapInstance)

      markerLayer = L.layerGroup().addTo(mapInstance)
    }

    const selectPlace = (item) => {
      const lat = parseFloat(item.mapy)
      const lng = parseFloat(item.mapx)

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return

      // 지도 이동 (해당 장소로 줌인)
      if (mapInstance) {
        mapInstance.setView([lat, lng], 14)
      }

      // 모든 마커 업데이트
      if (markerLayer) {
        markerLayer.clearLayers()
        
        props.items.forEach((place) => {
          const placeLat = parseFloat(place.mapy)
          const placeLng = parseFloat(place.mapx)

          if (!Number.isFinite(placeLat) || !Number.isFinite(placeLng)) return

          const marker = L.marker([placeLat, placeLng])
            .bindPopup(`<strong>${place.title}</strong><br>${place.addr1 || ''}`)
            .addTo(markerLayer)

          // 선택된 장소 팝업 열기
          if (place.contentid === item.contentid || place.title === item.title) {
            marker.openPopup()
          }
        })
      }
    }

    const renderMap = () => {
      if (!mapInstance) initMap()
      if (!markerLayer) return

      markerLayer.clearLayers()

      const validPoints = props.items.filter((item) => {
        const lat = parseFloat(item.mapy)
        const lng = parseFloat(item.mapx)
        return Number.isFinite(lat) && Number.isFinite(lng)
      })

      validPoints.forEach((item) => {
        const lat = parseFloat(item.mapy)
        const lng = parseFloat(item.mapx)

        L.marker([lat, lng])
          .bindPopup(`<strong>${item.title}</strong><br>${item.addr1 || ''}`)
          .addTo(markerLayer)
      })

      if (validPoints.length) {
        const first = validPoints[0]
        const lat = parseFloat(first.mapy)
        const lng = parseFloat(first.mapx)
        mapInstance.setView([lat, lng], 12)
      }
    }

    onMounted(() => {
      initMap()
      renderMap()
    })

    watch(() => props.items, () => {
      renderMap()
    }, { deep: true })

    return {
      mapRef,
      selectPlace
    }
  }
}
</script>

<style scoped>
.place-container {
  margin-top: 20px;
}

.place-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  max-height: 500px;
  overflow-y: auto;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: #fafafa;
}

.place-item {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
}

.place-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(149, 47, 89, 0.15);
  border-color: #d89aae;
}

.place-image {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-bottom: 1px solid var(--line);
}

.place-info {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.place-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.place-addr {
  font-size: 11px;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.place-tel {
  font-size: 10px;
  color: #999;
}

/* 스크롤바 스타일 */
.place-list::-webkit-scrollbar {
  width: 6px;
}

.place-list::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.place-list::-webkit-scrollbar-thumb {
  background: var(--line);
  border-radius: 10px;
}

.place-list::-webkit-scrollbar-thumb:hover {
  background: var(--muted);
}

@media (max-width: 960px) {
  .place-list {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .place-list {
    grid-template-columns: 1fr;
  }
}
</style>
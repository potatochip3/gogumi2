<template>
  <section class="hero">
    <div class="shell hero-card">
      <div class="slide" v-for="(src, idx) in slides" :key="idx"
           :style="{
             backgroundImage: `url('${src}')`,
             opacity: idx === currentIndex ? 1 : 0
           }">
      </div>

      <div class="hero-controls">
        <button type="button" class="hero-nav-btn" @click="prev">‹</button>
        <div class="hero-dots">
          <button
            v-for="(_, idx) in slides"
            :key="idx"
            type="button"
            class="hero-dot"
            :class="{ active: idx === currentIndex }"
            @click="goToSlide(idx)">
          </button>
        </div>
        <button type="button" class="hero-nav-btn" @click="next">›</button>
      </div>
    </div>
  </section>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'

export default {
  props: {
    slides: {
      type: Array,
      required: true
    }
  },

  setup(props) {
    const currentIndex = ref(0)
    let timer = null

    const goToSlide = (idx) => {
      currentIndex.value = idx
      startAuto()
    }

    const prev = () => {
      currentIndex.value = (currentIndex.value - 1 + props.slides.length) % props.slides.length
      startAuto()
    }

    const next = () => {
      currentIndex.value = (currentIndex.value + 1) % props.slides.length
      startAuto()
    }

    const startAuto = () => {
      clearInterval(timer)
      timer = setInterval(() => {
        currentIndex.value = (currentIndex.value + 1) % props.slides.length
      }, 4000)
    }

    onMounted(() => {
      startAuto()
    })

    onUnmounted(() => {
      clearInterval(timer)
    })

    return {
      currentIndex,
      goToSlide,
      prev,
      next
    }
  }
}
</script>

<style scoped>
</style>

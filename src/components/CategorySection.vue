<template>
  <section class="section" id="categories">
    <div class="shell">
      <div class="section-head">
        <div>
          <h2>여행 카테고리</h2>
          <p>카테고리 버튼을 누르면 해당 정보와 장소들을 확인할 수 있어요.</p>
        </div>
      </div>
      <div class="categories">
        <button
          v-for="category in categories"
          :key="category.id"
          class="category-chip"
          :class="{ active: currentCategoryId === category.id }"
          @click="$emit('select', category.id)">
          <img :src="category.image" :alt="category.title" />
          <b>{{ category.title }}</b>
        </button>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  props: {
    categories: {
      type: Array,
      required: true
    },
    currentCategoryId: {
      type: String,
      required: true
    }
  },

  emits: ['select']
}
</script>

<style scoped>
</style>

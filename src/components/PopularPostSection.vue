<template>
  <section class="section popular-section">
    <div class="shell">
      <div class="section-head">
        <div>
          <h2>인기 게시글</h2>
          <p>조회수 기준으로 많이 본 게시글을 한눈에 확인해보세요.</p>
        </div>
      </div>

      <div v-if="posts.length" class="popular-list">
        <button
          v-for="post in posts"
          :key="post.id"
          type="button"
          class="popular-card"
          @click="$emit('open-post', post)"
        >
          <div class="popular-meta">
            <span class="popular-tag">{{ post.category || '자유' }}</span>
            <span class="popular-views">조회수 {{ post.views || 0 }}</span>
          </div>
          <h3>{{ post.title }}</h3>
          <p>{{ post.content }}</p>
          <div class="popular-footer">
            <span>{{ post.nickname || '익명' }}</span>
            <span>{{ formatDate(post.createdAt) }}</span>
          </div>
        </button>
      </div>

      <div v-else class="empty-state">아직 인기 게시글이 없습니다.</div>
    </div>
  </section>
</template>

<script>
export default {
  props: {
    posts: {
      type: Array,
      default: () => []
    }
  },
  emits: ['open-post'],
  methods: {
    formatDate(value) {
      if (!value) return '-'
      return new Date(value).toLocaleDateString('ko-KR')
    }
  }
}
</script>

<style scoped>
.popular-section {
  padding-top: 0;
}

.popular-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.popular-card {
  background: #fff;
  border: 1px solid #f0e4e8;
  border-radius: 20px;
  padding: 18px;
  box-shadow: 0 10px 24px rgba(87, 42, 57, 0.06);
  text-align: left;
  cursor: pointer;
  width: 100%;
}

.popular-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.popular-tag {
  display: inline-block;
  background: #fff3f6;
  color: #952f59;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 999px;
}

.popular-views {
  font-size: 13px;
  color: #796970;
}

.popular-card h3 {
  font-size: 18px;
  margin: 6px 0 8px;
  color: #382b2f;
}

.popular-card p {
  color: #6e5c64;
  line-height: 1.6;
  margin: 0 0 12px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.popular-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #796970;
  font-size: 13px;
}

.empty-state {
  text-align: center;
  color: #796970;
  padding: 24px 0;
}

@media (max-width: 900px) {
  .popular-list {
    grid-template-columns: 1fr;
  }
}
</style>
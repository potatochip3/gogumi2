<template>
  <section class="section" id="community">
    <div class="shell">
      <div class="section-head">
        <div>
          <h2>구미 사람들의 이야기</h2>
          <p>여행 후기를 남기고, 카테고리별로 게시글을 확인할 수 있어요.</p>
        </div>
        <button class="btn btn-primary" @click="$emit('add-post')">글쓰기</button>
      </div>

      <div class="community">
        <div class="board-card">
          <div class="board-toolbar">
            <div class="filter-tabs">
              <button
                v-for="filter in filters"
                :key="filter"
                class="filter-chip"
                :class="{ active: activeFilter === filter }"
                @click="changeFilter(filter)"
              >
                {{ filter }}
              </button>
            </div>
          </div>

          <div v-if="activeFilter === '전체' && pinnedPosts.length" class="pinned-wrap">
            <div class="pinned-header">
              <span class="pinned-badge">📌 인기글 공지</span>
              <span class="pinned-text">조회수 높은 게시글을 먼저 확인해보세요.</span>
            </div>

            <div class="pinned-list">
              <button
                v-for="post in pinnedPosts"
                :key="post.id"
                type="button"
                class="pinned-card"
                @click="openPost(post)"
              >
                <strong>{{ post.title }}</strong>
                <span>조회수 {{ post.views || 0 }} · {{ post.nickname || '익명' }}</span>
              </button>
            </div>
          </div>

          <div class="board-table-wrap">
            <table class="board-table">
              <thead>
                <tr>
                  <th>번호</th>
                  <th>닉네임</th>
                  <th>제목</th>
                  <th>작성일</th>
                  <th>조회수</th>
                  <th>좋아요</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(post, index) in pagedPosts" :key="post.id">
                  <td>{{ startIndex + index + 1 }}</td>
                  <td>{{ post.nickname || '익명' }}</td>
                  <td>
                    <button class="title-btn" @click="openPost(post)">
                      <span class="post-category">{{ post.category || '자유' }}</span>
                      <strong>{{ post.title }}</strong>
                    </button>
                  </td>
                  <td>{{ formatDate(post.createdAt) }}</td>
                  <td>{{ post.views || 0 }}</td>
                  <td>
                    <button class="like-pill" @click.stop="toggleLike(post)">
                      ❤️ {{ post.likes || 0 }}
                    </button>
                  </td>
                </tr>

                <tr v-if="!filteredPosts.length">
                  <td colspan="6" class="empty-row">게시글이 없습니다.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="pagination" v-if="totalPages > 1">
            <button class="page-btn" :disabled="currentPage === 1" @click="currentPage--">이전</button>

            <button
              v-for="page in pageList"
              :key="page"
              class="page-btn"
              :class="{ active: currentPage === page }"
              @click="currentPage = page"
            >
              {{ page }}
            </button>

            <button class="page-btn" :disabled="currentPage === totalPages" @click="currentPage++">다음</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="selectedPost" class="detail-overlay" @click.self="closeDetail">
      <div class="detail-card">
        <div class="detail-header">
          <div>
            <div class="detail-badges">
              <span class="post-category">{{ selectedPost.category || '자유' }}</span>
              <span class="detail-nickname">{{ selectedPost.nickname || '익명' }}</span>
            </div>
            <h3>{{ selectedPost.title }}</h3>
            <p>{{ formatDate(selectedPost.createdAt) }}</p>
          </div>

          <div class="detail-actions">
            <span class="detail-stat">조회수 {{ selectedPost.views || 0 }}</span>
            <button class="like-btn" @click="toggleLike(selectedPost)">
              {{ selectedPost.likedByMe ? '좋아요 취소' : '좋아요' }} {{ selectedPost.likes || 0 }}
            </button>
            <button class="ghost-btn" @click="handleEditPost">수정</button>
            <button class="ghost-btn danger-btn" @click="handleDeletePost">삭제</button>
            <button class="ghost-btn" @click="closeDetail">닫기</button>
          </div>
        </div>

        <div class="detail-body">
          {{ selectedPost.content }}
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { computed, ref } from 'vue'

export default {
  props: {
    posts: {
      type: Array,
      default: () => []
    },
    chatMessages: {
      type: Array,
      default: () => []
    }
  },

  emits: ['add-post', 'update-post', 'edit-post', 'delete-post'],

  setup(props, { emit }) {
    const filters = ['전체', '질문', '후기', '장소추천', '생활정보', '자유']
    const activeFilter = ref('전체')
    const currentPage = ref(1)
    const pageSize = 10
    const selectedPost = ref(null)

    const sortedPosts = computed(() => {
      return [...props.posts].sort((a, b) => {
        const aTime = new Date(a.createdAt || 0).getTime()
        const bTime = new Date(b.createdAt || 0).getTime()
        return bTime - aTime
      })
    })

    const pinnedPosts = computed(() => {
      return [...props.posts]
        .sort((a, b) => (b.views || 0) - (a.views || 0))
        .slice(0, 3)
    })

    const filteredPosts = computed(() => {
      if (activeFilter.value === '전체') return sortedPosts.value
      return sortedPosts.value.filter(post => (post.category || '자유') === activeFilter.value)
    })

    const totalPages = computed(() => {
      return Math.max(1, Math.ceil(filteredPosts.value.length / pageSize))
    })

    const pagedPosts = computed(() => {
      const start = (currentPage.value - 1) * pageSize
      return filteredPosts.value.slice(start, start + pageSize)
    })

    const startIndex = computed(() => (currentPage.value - 1) * pageSize)

    const pageList = computed(() => {
      const pages = []
      const maxVisible = 5
      let start = Math.max(1, currentPage.value - 2)
      let end = Math.min(totalPages.value, start + maxVisible - 1)
      start = Math.max(1, end - maxVisible + 1)

      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
      return pages
    })

    const changeFilter = (filter) => {
      activeFilter.value = filter
      currentPage.value = 1
    }

    const formatDate = (value) => {
      if (!value) return '-'
      return new Date(value).toLocaleDateString('ko-KR')
    }

    const openPost = (post) => {
      const updatedPost = {
        ...post,
        views: (post.views || 0) + 1
      }

      emit('update-post', post.id, updatedPost)
      selectedPost.value = updatedPost
    }

    const toggleLike = (post) => {
      const nextLiked = !post.likedByMe
      const nextLikes = nextLiked
        ? (post.likes || 0) + 1
        : Math.max(0, (post.likes || 0) - 1)

      const updatedPost = {
        ...post,
        likedByMe: nextLiked,
        likes: nextLikes
      }

      emit('update-post', post.id, updatedPost)

      if (selectedPost.value && selectedPost.value.id === post.id) {
        selectedPost.value = updatedPost
      }
    }

    const closeDetail = () => {
      selectedPost.value = null
    }

    const handleEditPost = () => {
      if (!selectedPost.value) return

      const password = window.prompt('비밀번호를 입력하세요')
      if (!password || password !== selectedPost.value.password) {
        window.alert('비밀번호가 일치하지 않습니다.')
        return
      }

      emit('edit-post', selectedPost.value)
      closeDetail()
    }

    const handleDeletePost = () => {
      if (!selectedPost.value) return

      const password = window.prompt('비밀번호를 입력하세요')
      if (!password || password !== selectedPost.value.password) {
        window.alert('비밀번호가 일치하지 않습니다.')
        return
      }

      emit('delete-post', selectedPost.value, password)
      closeDetail()
    }

    return {
      filters,
      activeFilter,
      currentPage,
      filteredPosts,
      pagedPosts,
      startIndex,
      totalPages,
      pageList,
      selectedPost,
      pinnedPosts,
      changeFilter,
      formatDate,
      openPost,
      toggleLike,
      closeDetail,
      handleEditPost,
      handleDeletePost
    }
  }
}
</script>

<style scoped>
.community {
  display: block;
}

.board-card {
  width: 100%;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 24px;
  padding: 18px;
  box-shadow: 0 10px 30px rgba(87, 42, 57, 0.07);
}

.board-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-chip {
  border: 1px solid #eadbd5;
  background: #fff;
  color: #796970;
  border-radius: 999px;
  padding: 8px 12px;
  cursor: pointer;
}

.filter-chip.active {
  background: #952f59;
  color: #fff;
  border-color: #952f59;
}

.pinned-wrap {
  margin-bottom: 14px;
  border: 1px solid #f4e3e8;
  background: linear-gradient(135deg, #fff8fb 0%, #fff 100%);
  border-radius: 16px;
  padding: 12px;
}

.pinned-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 13px;
  color: #796970;
}

.pinned-badge {
  display: inline-block;
  background: #952f59;
  color: #fff;
  border-radius: 999px;
  padding: 4px 8px;
  font-size: 12px;
}

.pinned-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.pinned-card {
  border: 1px solid #f1dce3;
  background: #fff;
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
  cursor: pointer;
}

.pinned-card strong {
  color: #382b2f;
}

.pinned-card span {
  font-size: 12px;
  color: #796970;
}

.board-table-wrap {
  overflow-x: auto;
}

.board-table {
  width: 100%;
  border-collapse: collapse;
}

.board-table th,
.board-table td {
  padding: 12px 10px;
  border-bottom: 1px solid #f2e8e4;
  text-align: left;
}

.board-table th {
  color: #796970;
  font-size: 13px;
}

.board-card {
  width: 100%;
  min-height: 720px;
  display: flex;
  flex-direction: column;
}

.board-table-wrap {
  overflow-x: auto;
  overflow-y: auto;
  max-height: 1000px;
  flex: 1;
}

.title-btn {
  border: 0;
  background: transparent;
  padding: 0;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.post-category {
  display: inline-block;
  font-size: 12px;
  color: #952f59;
  background: #fff3f6;
  padding: 4px 8px;
  border-radius: 999px;
}

.like-pill,
.like-btn,
.ghost-btn {
  border: 0;
  border-radius: 999px;
  padding: 7px 10px;
  cursor: pointer;
}

.like-pill {
  background: #fff3f6;
  color: #952f59;
}

.empty-row {
  text-align: center;
  color: #796970;
  padding: 24px 0;
}

.pagination {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
}

.page-btn {
  border: 1px solid #eadbd5;
  background: #fff;
  color: #382b2f;
  border-radius: 999px;
  padding: 8px 12px;
  cursor: pointer;
}

.page-btn.active {
  background: #952f59;
  color: #fff;
  border-color: #952f59;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.detail-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: grid;
  place-items: center;
  z-index: 90;
  padding: 20px;
}

.detail-card {
  width: min(760px, 100%);
  background: #fff;
  border-radius: 24px;
  padding: 20px;
  box-shadow: 0 20px 45px rgba(0,0,0,0.18);
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.detail-badges {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.detail-nickname {
  color: #796970;
  font-size: 13px;
}

.detail-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-stat {
  color: #796970;
  font-size: 14px;
}

.like-btn {
  background: #952f59;
  color: #fff;
}

.ghost-btn {
  background: #f5ecee;
  color: #382b2f;
}

.detail-body {
  margin-top: 16px;
  line-height: 1.8;
  color: #382b2f;
  white-space: pre-wrap;
}

.danger-btn {
  background: #ffe8eb;
  color: #b42318;
}

@media (max-width: 900px) {
  .pinned-list {
    grid-template-columns: 1fr;
  }
}
</style>
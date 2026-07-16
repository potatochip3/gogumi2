<template>
  <div id="app">
    <header>
      <div class="shell nav">
        <a class="logo" href="#home"><span class="logo-dot">🍠</span>고구미</a>
        <nav class="menu">
          <a href="#categories">카테고리</a>
          <a href="#course">추천 코스</a>
          <a href="#community">구미 이야기</a>
        </nav>
      </div>
    </header>

    <main id="home">
      <HeroSlider :slides="heroSlides" />

      <PopularPostsSection :posts="popularPosts" @open-post="openPopularPost" />

      <CategorySection
        :categories="categories"
        :currentCategoryId="currentCategoryId"
        @select="selectCategory"
      />

      <CourseSection
        :categoryData="currentCategory"
        :items="currentItems"
        :mapRef="mapRef"
      />

      <CommunitySection
        ref="communitySectionRef"
        :posts="posts"
        @add-post="addPost"
        @edit-post="editPost"
        @delete-post="deletePost"
        @submit-chat="submitChat"
        :chatMessages="chatMessages"
        @update-post="updatePostState"
      />
    </main>

    <footer class="footer">
      <div class="shell footer-inner">
        <div>
          <b style="font-size:21px;color:#fff">🍠 고구미</b>
          <p>구미의 장소와 사람을 연결하는 여행 추천 플랫폼</p>
        </div>
        <div>JSON 기반 추천 · 지도 · 리뷰 게시판 · 챗봇 지원<br>© 2026 8팀8팅</div>
      </div>
    </footer>

    <ChatbotWidget
      :messages="chatMessages"
      @submit="submitChat"
      @clear-chat="clearChatMessages"
    />

    <PostModal
      v-if="showPostModal"
      :editingPost="editingPost"
      @submit="submitPost"
      @close="showPostModal = false"
    />

    <div class="toast" :class="{ show: toastMessage }" v-if="toastMessage">
      {{ toastMessage }}
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, nextTick } from 'vue'
import HeroSlider from './components/HeroSlider.vue'
import CategorySection from './components/CategorySection.vue'
import CourseSection from './components/CourseSection.vue'
import CommunitySection from './components/CommunitySection.vue'
import ChatbotWidget from './components/ChatbotWidget.vue'
import PostModal from './components/PostModal.vue'
import { loadJSON, loadPosts, savePosts } from './utils/storage'
import PopularPostsSection from './components/PopularPostSection.vue'
import { getChatReply as fetchChatReply } from './utils/chatbot'

export default {
  components: {
    HeroSlider,
    CategorySection,
    CourseSection,
    CommunitySection,
    ChatbotWidget,
    PostModal,
    PopularPostsSection
  },

  setup() {
    const heroSlides = [
      'images/배너test1.png',
      'images/배너test2.png',
      'images/배너test3.png',
      'images/배너test4.png'
    ]

    const categories = [
      {
        id: '관광지',
        title: '관광지',
        file: '/data/구미_경북권_관광지.json',
        image: 'images/관광_고구미.png',
        subtitle: '구미의 자연과 명소',
        description: '구미의 산책코스, 생태공원, 자연 명소를 만나보세요.',
        highlights: ['생태공원 산책', '자연 풍경 감상', '도심에서 여유 찾기']
      },
      {
        id: '음식점',
        title: '음식점',
        file: '/data/구미_경북권_음식점.json',
        image: 'images/음식_고구미.png',
        subtitle: '구미 맛집 추천',
        description: '특색 있는 맛집과 지역 대표 메뉴를 소개합니다.',
        highlights: ['로컬 맛집', '분위기 좋은 식당', '가성비 좋은 메뉴']
      },
      {
        id: '문화시설',
        title: '문화시설',
        file: '/data/구미_경북권_문화시설.json',
        image: 'images/문화_고구미.png',
        subtitle: '문화와 전시',
        description: '전시, 공연, 민속, 도서 공간 등 문화 경험을 즐겨보세요.',
        highlights: ['전시 체험', '공연 관람', '지역 문화 탐방']
      },
      {
        id: '레포츠',
        title: '레포츠',
        file: '/data/구미_경북권_레포츠.json',
        image: 'images/레포츠_고구미.png',
        subtitle: '액티브한 여행',
        description: '야외 활동과 체험형 여행을 즐기고 싶다면 이곳을 추천합니다.',
        highlights: ['승마', '야영', '공원 체험']
      },
      {
        id: '쇼핑',
        title: '쇼핑',
        file: '/data/구미_경북권_쇼핑.json',
        image: 'images/쇼핑_고구미.png',
        subtitle: '쇼핑과 시장',
        description: '지역 시장과 쇼핑 공간에서 구미의 분위기를 느껴보세요.',
        highlights: ['시장 탐방', '로컬 쇼핑', '특색 있는 상점']
      },
      {
        id: '숙박',
        title: '숙박',
        file: '/data/구미_경북권_숙박.json',
        image: 'images/숙박_고구미.png',
        subtitle: '여행의 쉼표',
        description: '하루를 편안하게 보내기 좋은 숙소 정보를 확인하세요.',
        highlights: ['호텔', '리조트', '편안한 휴식']
      },
      {
        id: '축제공연행사',
        title: '축제공연행사',
        file: '/data/구미_경북권_축제공연행사.json',
        image: 'images/축제_고구미.png',
        subtitle: '축제와 행사',
        description: '계절별 축제와 공연, 이벤트를 한눈에 볼 수 있어요.',
        highlights: ['축제 참여', '공연 관람', '이벤트 즐기기']
      }
    ]

    const currentCategoryId = ref('관광지')
    const currentItems = ref([])
    const posts = ref([])
    const chatMessages = ref([])
    // 챗봇 지식베이스: 전체 카테고리 JSON을 한 번 로드해 보관
    const knowledgeBase = ref([])
    const chatLoading = ref(false)
    const toastMessage = ref('')
    const showPostModal = ref(false)
    const editingPost = ref(null)
    const mapRef = ref(null)
    const communitySectionRef = ref(null)

    const currentCategory = computed(() => {
      return categories.find(cat => cat.id === currentCategoryId.value) || categories[0]
    })

    const showToast = (message) => {
      toastMessage.value = message
      setTimeout(() => {
        toastMessage.value = ''
      }, 1800)
    }

    const loadCategoryData = async (categoryId) => {
      const category = categories.find(cat => cat.id === categoryId)
      if (!category) return

      try {
        const data = await loadJSON(category.file)
        currentItems.value = data.items || []
      } catch (e) {
        console.error('Failed to load category data:', e)
        currentItems.value = []
      }
    }

    const selectCategory = async (categoryId) => {
      currentCategoryId.value = categoryId
      await loadCategoryData(categoryId)
    }

    const submitPost = (postData) => {
      const basePost = {
        ...postData,
        category: postData.category || '자유',
        nickname: postData.nickname || '익명',
        createdAt: editingPost.value ? editingPost.value.createdAt : new Date().toISOString(),
        likes: editingPost.value?.likes || 0,
        views: editingPost.value?.views || 0,
        likedByMe: editingPost.value?.likedByMe || false
      }

      if (editingPost.value) {
        const index = posts.value.findIndex(p => p.id === editingPost.value.id)
        if (index !== -1) {
          posts.value[index] = {
            ...posts.value[index],
            ...basePost,
            id: editingPost.value.id
          }
        }
        showToast('게시글이 수정되었습니다.')
      } else {
        posts.value.unshift({
          ...basePost,
          id: Date.now()
        })
        showToast('게시글이 등록되었습니다.')
      }

      savePosts(posts.value)
      showPostModal.value = false
      editingPost.value = null
    }

    const updatePostState = (postId, updates) => {
      posts.value = posts.value.map(post =>
        post.id === postId ? { ...post, ...updates } : post
      )
      savePosts(posts.value)
    }

    const addPost = () => {
      editingPost.value = null
      showPostModal.value = true
    }

    const editPost = (post) => {
      editingPost.value = post
      showPostModal.value = true
    }

    const deletePost = (post, passwordFromDetail = null) => {
      const password = passwordFromDetail ?? window.prompt('비밀번호를 입력하세요')
      if (!password || password !== post.password) {
        showToast('비밀번호가 일치하지 않습니다.')
        return
      }

      posts.value = posts.value.filter(p => p.id !== post.id)
      savePosts(posts.value)
      showToast('게시글이 삭제되었습니다.')
    }

    const openPopularPost = (post) => {
      document.getElementById('community')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })

      setTimeout(() => {
        communitySectionRef.value?.openPost(post)
      }, 250)
    }

    const submitChat = async (message) => {
      if (!message.trim() || chatLoading.value) return

      // 이전 대화 히스토리(직전까지)를 먼저 캡처한 뒤 현재 질문을 추가
      const history = [...chatMessages.value]
      chatMessages.value.push({ role: 'user', content: message })
      chatLoading.value = true

      try {
        const reply = await getChatReply(message, history)
        chatMessages.value.push({ role: 'bot', content: reply })
      } finally {
        chatLoading.value = false
      }

      nextTick(() => {
        // 스크롤 처리는 컴포넌트에서
      })
    }

    const clearChatMessages = () => {
      chatMessages.value = []
    }

    // 제공 JSON(전체 카테고리) + 커뮤니티 게시글을 컨텍스트로 주입해 OpenAI에 질의
    const getChatReply = async (message, history = []) => {
      return await fetchChatReply({
        query: message,
        places: knowledgeBase.value,
        posts: posts.value,
        history,
        apiKey: import.meta.env.VITE_OPENAI_API_KEY,
        model: import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini'
      })
    }

    // 전체 카테고리 JSON을 한 번에 로드해 챗봇 지식베이스 구성
    const loadKnowledgeBase = async () => {
      const all = []
      for (const cat of categories) {
        try {
          const data = await loadJSON(cat.file)
          for (const item of (data.items || [])) {
            all.push({ category: cat.id, raw: item })
          }
        } catch (e) {
          console.warn('KB 로드 실패:', cat.id, e)
        }
      }
      knowledgeBase.value = all
    }

    const popularPosts = computed(() => {
      return [...posts.value]
        .sort((a, b) => (b.views || 0) - (a.views || 0))
        .slice(0, 3)
    })

    onMounted(async () => {
      posts.value = loadPosts()
      await loadCategoryData('관광지')
      // 챗봇용 전체 카테고리 데이터는 백그라운드로 로드(초기 렌더 차단 방지)
      loadKnowledgeBase()
    })

    return {
      heroSlides,
      categories,
      currentCategoryId,
      currentCategory,
      currentItems,
      posts,
      popularPosts,
      chatMessages,
      toastMessage,
      showPostModal,
      editingPost,
      mapRef,
      communitySectionRef,
      chatLoading,
      selectCategory,
      submitPost,
      addPost,
      editPost,
      deletePost,
      openPopularPost,
      submitChat,
      clearChatMessages,
      updatePostState
    }
  }
}
</script>

<style scoped>
</style>
<template>
  <div class="chat-widget-shell">
    <button
      class="chat-fab"
      :class="{ open: isChatOpen }"
      @click="toggleChat"
    >
      <span>{{ isChatOpen ? "✕" : "💬" }}</span>
      <small>{{ isChatOpen ? "닫기" : "챗봇" }}</small>
    </button>

    <div class="chat-widget" :class="{ open: isChatOpen, mobile: isMobile, desktop: !isMobile }">
      <div class="chat-widget-header">
        <div>
          <strong>고구미 챗봇</strong>
          <p>대화 히스토리가 저장됩니다</p>
        </div>

        <div class="chat-widget-actions">
          <button type="button" class="ghost-btn" @click="clearChat">초기화</button>
          <button type="button" class="ghost-btn" @click="closeChat">닫기</button>
        </div>
      </div>

      <div class="chat-messages" ref="messagesWrap">
        <div
          v-for="(msg, index) in chatMessages"
          :key="index"
          :class="['chat-bubble', msg.role === 'user' ? 'user' : 'bot']"
        >
          {{ msg.content }}
        </div>
      </div>

      <div class="chat-input-row">
        <input
          v-model="chatInput"
          placeholder="예: 구미에서 요즘 핫한 카페 알려줘"
          @keyup.enter="askBot"
        />
        <button @click="askBot" :disabled="isLoading">
          {{ isLoading ? "응답 중..." : "전송" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, nextTick, watch, onMounted, onBeforeUnmount } from 'vue'

export default {
  props: {
    messages: {
      type: Array,
      default: () => []
    }
  },

  emits: ['submit', 'clear-chat'],

  setup(props, { emit }) {
    const isChatOpen = ref(false)
    const isMobile = ref(false)
    const chatInput = ref('')
    const isLoading = ref(false)
    const chatMessages = ref([])
    const messagesWrap = ref(null)

    const updateViewport = () => {
      isMobile.value = window.innerWidth < 900
    }

    const toggleChat = () => {
      isChatOpen.value = !isChatOpen.value
    }

    const closeChat = () => {
      isChatOpen.value = false
    }

    const clearChat = () => {
      chatMessages.value = []
      emit('clear-chat')
    }

    const askBot = async () => {
      if (!chatInput.value.trim()) return

      emit('submit', chatInput.value)
      chatInput.value = ''

      nextTick(() => {
        if (messagesWrap.value) {
          messagesWrap.value.scrollTop = messagesWrap.value.scrollHeight
        }
      })
    }

    watch(
      () => props.messages,
      (value) => {
        chatMessages.value = value
        nextTick(() => {
          if (messagesWrap.value) {
            messagesWrap.value.scrollTop = messagesWrap.value.scrollHeight
          }
        })
      },
      { immediate: true, deep: true }
    )

    onMounted(() => {
      updateViewport()
      window.addEventListener('resize', updateViewport)
    })

    onBeforeUnmount(() => {
      window.removeEventListener('resize', updateViewport)
    })

    return {
      isChatOpen,
      isMobile,
      chatInput,
      isLoading,
      chatMessages,
      messagesWrap,
      toggleChat,
      closeChat,
      clearChat,
      askBot
    }
  }
}
</script>

<style scoped>
.chat-widget-shell {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 80;
}

.chat-fab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 72px;
  height: 72px;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, #952f59, #c7557b);
  color: #fff;
  box-shadow: 0 14px 26px rgba(149, 47, 89, 0.25);
  cursor: pointer;
}

.chat-fab.open {
  background: linear-gradient(135deg, #6b213d, #952f59);
}

.chat-widget {
  position: fixed;
  right: 24px;
  bottom: 110px;
  width: 360px;
  height: 500px;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.16);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
  transform: translateY(10px);
  transition: 0.25s ease;
}

.chat-widget.open {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}

.chat-widget.mobile {
  width: calc(100vw - 32px);
  left: 16px;
  right: 16px;
  bottom: 100px;
}

.chat-widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  background: #fff7f9;
  border-bottom: 1px solid #f0e5e0;
}

.chat-widget-actions {
  display: flex;
  gap: 8px;
}

.ghost-btn {
  border: 0;
  background: #fff;
  color: #952f59;
  padding: 6px 10px;
  border-radius: 999px;
  cursor: pointer;
}

.chat-messages {
  flex: 1;
  padding: 14px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.chat-bubble {
  max-width: 80%;
  padding: 10px 12px;
  border-radius: 12px;
  line-height: 1.5;
  font-size: 14px;
}

.chat-bubble.user {
  align-self: flex-end;
  background: #952f59;
  color: #fff;
}

.chat-bubble.bot {
  align-self: flex-start;
  background: #f7eef1;
  color: #382b2f;
}

.chat-input-row {
  display: flex;
  gap: 8px;
  padding: 12px;
  border-top: 1px solid #f0e5e0;
}

.chat-input-row input {
  flex: 1;
  border: 1px solid #eadbd5;
  border-radius: 999px;
  padding: 10px 12px;
  outline: 0;
}

.chat-input-row button {
  border: 0;
  border-radius: 999px;
  background: #952f59;
  color: #fff;
  padding: 10px 14px;
  cursor: pointer;
}
</style>

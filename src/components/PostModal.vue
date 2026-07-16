<template>
  <div class="modal open">
    <div class="modal-box">
      <div class="modal-top">
        <div>
          <h2 style="margin:0">구미 이야기 {{ editingPost ? '수정' : '쓰기' }}</h2>
          <p style="color:var(--muted);margin:6px 0 0">
            {{ editingPost ? '게시글을 수정하세요.' : '새 게시글을 작성해 주세요.' }}
          </p>
        </div>
        <button class="close" @click="$emit('close')">×</button>
      </div>

      <form class="form-grid" @submit.prevent="handleSubmit">
        <select v-model="formData.category" required>
          <option value="">카테고리 선택</option>
          <option value="질문">질문</option>
          <option value="후기">후기</option>
          <option value="장소추천">장소추천</option>
          <option value="생활정보">생활정보</option>
          <option value="자유">자유</option>
        </select>

        <input v-model="formData.title" type="text" placeholder="제목" required />

        <input v-model="formData.nickname" type="text" placeholder="닉네임" required />

        <textarea v-model="formData.content" placeholder="내용을 입력하세요" required />

        <input v-model="formData.password" type="password" placeholder="비밀번호 4자 이상" required />

        <div style="display:flex;gap:8px">
          <button type="submit" class="btn btn-primary">
            {{ editingPost ? '수정하기' : '게시하기' }}
          </button>
          <button
            type="button"
            class="btn btn-soft"
            @click="$emit('close')"
            style="background:#fff;color:var(--ink)"
          >
            취소
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, watch } from 'vue'

export default {
  props: {
    editingPost: {
      type: Object,
      default: null
    }
  },

  emits: ['submit', 'close'],

  setup(props, { emit }) {
    const formData = ref({
      category: '',
      title: '',
      nickname: '',
      content: '',
      password: ''
    })

    watch(
      () => props.editingPost,
      (newVal) => {
        if (newVal) {
          formData.value = {
            category: newVal.category || '',
            title: newVal.title,
            nickname: newVal.nickname || '',
            content: newVal.content,
            password: newVal.password
          }
        } else {
          formData.value = {
            category: '',
            title: '',
            nickname: '',
            content: '',
            password: ''
          }
        }
      },
      { immediate: true }
    )

    const handleSubmit = () => {
      const { category, title, nickname, content, password } = formData.value

      if (!category || !title.trim() || !nickname.trim() || !content.trim() || password.length < 4) {
        alert('카테고리, 제목, 닉네임, 내용, 비밀번호를 모두 입력해주세요.')
        return
      }

      emit('submit', formData.value)
    }

    return {
      formData,
      handleSubmit
    }
  }
}
</script>

<style scoped>
.form-grid {
  display: grid;
  gap: 12px;
}
.form-grid input,
.form-grid textarea,
.form-grid select {
  border: 1px solid #eadbd5;
  border-radius: 14px;
  padding: 12px;
  outline: 0;
}
.form-grid textarea {
  min-height: 120px;
  resize: vertical;
}
</style>
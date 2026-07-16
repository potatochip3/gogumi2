/**
 * JSON 데이터를 fetch로 로드
 */
export const loadJSON = async (path) => {
  try {
    const response = await fetch(path)
    if (!response.ok) {
      throw new Error(`Failed to load ${path}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Error loading JSON:', error)
    return { items: [] }
  }
}

/**
 * localStorage에서 게시글 로드
 */
export const loadPosts = () => {
  try {
    const stored = localStorage.getItem('gogumi-posts')
    return stored ? JSON.parse(stored) : []
  } catch (e) {
    console.error('Error loading posts:', e)
    return []
  }
}

/**
 * localStorage에 게시글 저장
 */
export const savePosts = (posts) => {
  try {
    localStorage.setItem('gogumi-posts', JSON.stringify(posts))
  } catch (e) {
    console.error('Error saving posts:', e)
  }
}

/**
 * localStorage에서 게시글 삭제
 */
export const deletePost = (postId) => {
  const posts = loadPosts()
  const filtered = posts.filter(p => p.id !== postId)
  savePosts(filtered)
}

/**
 * localStorage에서 게시글 업데이트
 */
export const updatePost = (postId, updates) => {
  const posts = loadPosts()
  const index = posts.findIndex(p => p.id === postId)
  if (index !== -1) {
    posts[index] = { ...posts[index], ...updates }
    savePosts(posts)
  }
}

// src/utils/chatbot.js
// 고구미 챗봇
// 제공 JSON 전체 카테고리 + 커뮤니티 게시글 기반 자연어 지역 정보 QA
//
// ⚠️ 보안 주의
// VITE_ 접두사 환경변수는 브라우저에서 확인할 수 있습니다.
// 개발·시연용으로만 사용하고 API 사용량 및 결제 한도를 낮게 설정하세요.

// ---------------------------------------------------------------------------
// 1. JSON 필드 추출 도우미
// ---------------------------------------------------------------------------

const pick = (obj, keys) => {
  if (!obj) return ''

  for (const key of keys) {
    const value = obj[key]

    if (
      value !== null &&
      value !== undefined &&
      String(value).trim() !== ''
    ) {
      return String(value).trim()
    }
  }

  return ''
}

// 장소명
export const nameOf = (item) =>
  pick(item, [
    'name',
    'title',
    '이름',
    '장소명',
    '명칭',
    '상호',
    'fcltyNm',
    'MAIN_TITLE',
  ])

// 주소
// 제공 JSON의 addr1, addr2까지 인식하도록 구성
export const addrOf = (item) => {
  if (!item) return ''

  const mainAddress = pick(item, [
    'addr1',
    'address',
    'addr',
    '주소',
    '소재지',
    '도로명주소',
    '지번주소',
    'ADDR',
  ])

  const detailAddress = pick(item, [
    'addr2',
    'address2',
    '상세주소',
  ])

  return [mainAddress, detailAddress]
    .filter(Boolean)
    .join(' ')
    .trim()
}

// 전화번호
export const telOf = (item) =>
  pick(item, [
    'tel',
    'tel1',
    'phone',
    '전화',
    '전화번호',
    '연락처',
    'CNTCT_TEL',
  ])

// 장소 설명
export const descOf = (item) =>
  pick(item, [
    'description',
    'desc',
    '설명',
    '내용',
    '개요',
    '소개',
    'overview',
    'ITEMCNTNTS',
  ])

// 축제·행사 일정
export const dateOf = (item) => {
  const period = pick(item, [
    'date',
    '기간',
    '일정',
    '축제기간',
    '행사기간',
    'period',
    'EVENT_PERIOD',
  ])

  const startDate = pick(item, [
    'startDate',
    'eventstartdate',
    '시작일',
  ])

  const endDate = pick(item, [
    'endDate',
    'eventenddate',
    '종료일',
  ])

  if (period) {
    return period
  }

  return [startDate, endDate]
    .filter(Boolean)
    .join(' ~ ')
}

// 검색에 사용하는 통합 텍스트
const searchText = (place) => {
  const item = place?.raw || {}

  return [
    place?.category,
    nameOf(item),
    addrOf(item),
    descOf(item),
    dateOf(item),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

// ---------------------------------------------------------------------------
// 2. 사용자 질문에서 카테고리 의도 감지
// ---------------------------------------------------------------------------

const CATEGORY_KEYWORDS = {
  음식점: [
    '음식',
    '맛집',
    '먹',
    '식당',
    '밥',
    '메뉴',
    '카페',
    '디저트',
    '빵',
    '모범음식점',
  ],

  관광지: [
    '관광',
    '명소',
    '구경',
    '볼거리',
    '산책',
    '자연',
    '풍경',
    '여행지',
    '가볼',
    '나들이',
    '데이트',
    '여름',
    '봄',
    '가을',
    '겨울',
  ],

  문화시설: [
    '문화',
    '전시',
    '공연장',
    '박물관',
    '미술',
    '도서',
    '민속',
    '체험관',
    '서원',
  ],

  레포츠: [
    '레포츠',
    '액티비티',
    '체험',
    '승마',
    '야영',
    '캠핑',
    '운동',
    '스포츠',
    '케이블카',
  ],

  쇼핑: [
    '쇼핑',
    '시장',
    '상점',
    '구매',
    '기념품',
    '아울렛',
  ],

  숙박: [
    '숙박',
    '호텔',
    '숙소',
    '펜션',
    '리조트',
    '민박',
    '잘 곳',
    '묵을',
  ],

  축제공연행사: [
    '축제',
    '행사',
    '공연',
    '이벤트',
    '페스티벌',
    '일정',
    '기간',
    '언제',
  ],
}

const detectCategories = (query) => {
  const normalizedQuery = String(query || '').toLowerCase()
  const categories = []

  for (const [category, keywords] of Object.entries(
    CATEGORY_KEYWORDS
  )) {
    const matched = keywords.some((keyword) =>
      normalizedQuery.includes(keyword)
    )

    if (matched) {
      categories.push(category)
    }
  }

  return categories
}

const tokenize = (query) =>
  String(query || '')
    .toLowerCase()
    .replace(/[^가-힣a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2)

// ---------------------------------------------------------------------------
// 3. 질문과 관련된 장소 검색
// ---------------------------------------------------------------------------

export function retrievePlaces(
  query,
  places,
  maxItems = 20
) {
  if (!Array.isArray(places) || places.length === 0) {
    return []
  }

  const tokens = tokenize(query)
  const requestedCategories = detectCategories(query)

  const scoredPlaces = places.map((place) => {
    const item = place?.raw || {}
    const text = searchText(place)
    const name = nameOf(item).toLowerCase()
    const address = addrOf(item)

    let score = 0

    // 질문 단어가 장소 정보에 포함되면 점수 추가
    for (const token of tokens) {
      if (text.includes(token)) {
        score += 2
      }

      // 장소 이름에 직접 포함되면 추가 점수
      if (name.includes(token)) {
        score += 3
      }
    }

    // 질문에서 감지된 카테고리와 일치
    if (requestedCategories.includes(place.category)) {
      score += 5
    }

    // 주소가 있는 장소 우선
    if (address) {
      score += 1
    }

    return {
      place,
      score,
    }
  })

  let ranked = scoredPlaces
    .filter(({ score }) => score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score
      }

      // 같은 점수면 주소가 있는 장소 우선
      const addressA = addrOf(a.place?.raw || {})
      const addressB = addrOf(b.place?.raw || {})

      return Number(Boolean(addressB)) -
        Number(Boolean(addressA))
    })

  // 질문의 카테고리는 파악됐지만 검색 결과가 적은 경우
  if (
    ranked.length < 6 &&
    requestedCategories.length > 0
  ) {
    const categoryPlaces = places
      .filter((place) =>
        requestedCategories.includes(place.category)
      )
      .map((place) => ({
        place,
        score: addrOf(place?.raw || {}) ? 2 : 1,
      }))

    ranked = [...ranked, ...categoryPlaces]
  }

  // 아무것도 찾지 못했다면 카테고리별 대표 장소 선택
  if (ranked.length === 0) {
    const selectedPerCategory = {}
    const samples = []

    for (const place of places) {
      const category = place.category || '기타'

      selectedPerCategory[category] =
        (selectedPerCategory[category] || 0) + 1

      if (selectedPerCategory[category] <= 2) {
        samples.push({
          place,
          score: addrOf(place?.raw || {}) ? 1 : 0,
        })
      }
    }

    ranked = samples
  }

  // 중복 제거
  const seen = new Set()
  const result = []

  for (const { place } of ranked) {
    const item = place?.raw || {}
    const key = `${place?.category}|${nameOf(item)}|${addrOf(item)}`

    if (seen.has(key)) {
      continue
    }

    seen.add(key)
    result.push(place)

    if (result.length >= maxItems) {
      break
    }
  }

  return result
}

// ---------------------------------------------------------------------------
// 4. 커뮤니티 게시글 검색
// ---------------------------------------------------------------------------

export function retrievePosts(
  query,
  posts,
  maxItems = 4
) {
  if (!Array.isArray(posts) || posts.length === 0) {
    return []
  }

  const tokens = tokenize(query)

  const wantsPosts =
    /후기|리뷰|게시글|커뮤니티|글|이야기|추천\s*글/.test(
      query
    )

  const scoredPosts = posts.map((post) => {
    const text = [
      post.title || '',
      post.content || '',
      post.category || '',
      post.nickname || '',
    ]
      .join(' ')
      .toLowerCase()

    let score = 0

    for (const token of tokens) {
      if (text.includes(token)) {
        score += 2
      }
    }

    if (wantsPosts) {
      score += 1
    }

    return {
      post,
      score,
    }
  })

  return scoredPosts
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxItems)
    .map(({ post }) => post)
}

// ---------------------------------------------------------------------------
// 5. OpenAI에 전달할 장소 데이터 문자열 생성
// ---------------------------------------------------------------------------

function placesToText(places) {
  if (!Array.isArray(places) || places.length === 0) {
    return '(관련 장소 데이터 없음)'
  }

  return places
    .map((place, index) => {
      const item = place?.raw || {}

      const name = nameOf(item) || '이름 미상'
      const address = addrOf(item)
      const date = dateOf(item)
      const telephone = telOf(item)
      const description = descOf(item)

      const parts = [
        `${index + 1}. [${place.category}] ${name}`,
      ]

      if (address) {
        parts.push(`주소: ${address}`)
      }

      if (date) {
        parts.push(`일정: ${date}`)
      }

      if (telephone) {
        parts.push(`전화: ${telephone}`)
      }

      if (description) {
        parts.push(
          `설명: ${description.slice(0, 180)}`
        )
      }

      return parts.join(' | ')
    })
    .join('\n')
}

function postsToText(posts) {
  if (!Array.isArray(posts) || posts.length === 0) {
    return ''
  }

  const text = posts
    .map((post, index) => {
      const title = post.title || '제목 없음'
      const content = String(
        post.content || ''
      ).slice(0, 100)
      const nickname = post.nickname || '익명'

      return `${index + 1}. "${title}" — ${content} (작성자: ${nickname})`
    })
    .join('\n')

  return `\n\n[커뮤니티 게시글]\n${text}`
}

// ---------------------------------------------------------------------------
// 6. 챗봇 답변 규칙
// ---------------------------------------------------------------------------

const SYSTEM_RULES = `
너는 경상북도 구미 지역 여행 챗봇 "고구미"야.
항상 친근하고 자연스러운 한국어로 답해야 해.

[가장 중요한 원칙]
1. 반드시 아래에 제공되는 [장소 데이터]와 [커뮤니티 게시글]만 근거로 답한다.
2. 데이터에 없는 장소명, 주소, 전화번호, 일정은 절대 만들어내지 않는다.
3. 장소 추천 질문에는 주소가 존재하는 장소를 우선 추천한다.
4. 추천하는 모든 장소에 "장소명", "주소", "추천 이유"를 반드시 포함한다.
5. 주소 데이터가 있는데 주소를 생략해서는 안 된다.
6. 추천 장소는 최대 4곳으로 제한한다.
7. 추천 이유는 제공된 장소 설명을 바탕으로 한 문장으로 작성한다.
8. 축제나 행사를 안내할 때 일정 데이터가 있으면 반드시 함께 적는다.
9. 주소가 없는 장소는 주소가 있는 추천 후보가 전혀 없을 때만 안내한다.
10. 정보가 없을 때는 "제공된 정보에서 찾지 못했어요"라고 솔직하게 말한다.
11. 구미 외 지역 또는 여행과 관계없는 질문에는 고구미가 구미 지역만 안내한다고 설명한다.

[장소 추천 답변 형식]
첫 문장에는 사용자의 질문에 맞는 짧은 안내 문장을 작성한다.

그다음 장소마다 반드시 아래 형식으로 줄을 나눠 작성한다.

• 장소명
  주소: 실제 주소
  추천 이유를 한 문장으로 작성

장소와 장소 사이에는 빈 줄을 한 줄 넣는다.

[답변 예시 형식]
여름에 가기 좋은 구미 여행지를 추천해 드릴게요!

• 장소명
  주소: 경상북도 구미시 실제 주소
  자연 풍경과 산책을 즐기기 좋아요.

• 장소명
  주소: 경상북도 구미시 실제 주소
  가족과 함께 체험 활동을 즐기기 좋아요.

예시에 나온 문장을 그대로 반복하지 말고, 제공된 실제 장소 데이터에 맞게 작성한다.
`.trim()

// ---------------------------------------------------------------------------
// 7. OpenAI 메시지 구성
// ---------------------------------------------------------------------------

export function buildMessages({
  query,
  places,
  posts,
  history,
}) {
  const searchedPlaces = retrievePlaces(
    query,
    places,
    24
  )

  // 주소가 존재하는 장소를 우선 선택
  const placesWithAddress = searchedPlaces.filter(
    (place) => Boolean(addrOf(place?.raw || {}))
  )

  let relevantPlaces

  if (placesWithAddress.length >= 4) {
    relevantPlaces = placesWithAddress.slice(0, 12)
  } else {
    // 주소가 있는 장소를 먼저 배치하고 나머지를 뒤에 추가
    const addressKeys = new Set(
      placesWithAddress.map((place) => {
        const item = place?.raw || {}

        return `${place.category}|${nameOf(item)}|${addrOf(item)}`
      })
    )

    const withoutAddress = searchedPlaces.filter(
      (place) => {
        const item = place?.raw || {}
        const key = `${place.category}|${nameOf(item)}|${addrOf(item)}`

        return !addressKeys.has(key)
      }
    )

    relevantPlaces = [
      ...placesWithAddress,
      ...withoutAddress,
    ].slice(0, 12)
  }

  const relevantPosts = retrievePosts(
    query,
    posts
  )

  const context = [
    '[장소 데이터]',
    '아래 정보는 제공된 구미 지역 JSON에서 검색한 결과입니다.',
    placesToText(relevantPlaces),
    postsToText(relevantPosts),
  ]
    .filter(Boolean)
    .join('\n')

  const systemMessage =
    `${SYSTEM_RULES}\n\n` +
    `===== 반드시 참고할 실제 데이터 =====\n${context}`

  const historyMessages = (history || [])
    .slice(-6)
    .filter(
      (message) =>
        message &&
        typeof message.content === 'string' &&
        message.content.trim()
    )
    .map((message) => ({
      role:
        message.role === 'bot' ||
        message.role === 'assistant'
          ? 'assistant'
          : 'user',

      content: message.content.trim(),
    }))

  return [
    {
      role: 'system',
      content: systemMessage,
    },

    ...historyMessages,

    {
      role: 'user',
      content: query,
    },
  ]
}

// ---------------------------------------------------------------------------
// 8. OpenAI API 호출
// ---------------------------------------------------------------------------

export async function askOpenAI({
  messages,
  apiKey,
  model = 'gpt-5-mini',
}) {
  const response = await fetch(
    'https://api.openai.com/v1/chat/completions',
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },

      body: JSON.stringify({
        model,
        messages,

        // 간단한 지역 정보 답변이므로 낮은 추론 수준 사용
        reasoning_effort: 'low',

        // 내부 추론 토큰과 화면에 표시되는 답변 토큰을 포함
        max_completion_tokens: 2000,
      }),
    }
  )

  if (!response.ok) {
    let detail = ''

    try {
      const errorBody = await response.json()

      detail =
        errorBody?.error?.message ||
        errorBody?.error?.code ||
        ''
    } catch (_) {
      // 오류 응답이 JSON 형식이 아닐 수 있음
    }

    const error = new Error(
      detail || `HTTP_${response.status}`
    )

    error.status = response.status
    error.detail = detail

    throw error
  }

  const data = await response.json()

  console.log('OpenAI 전체 응답:', data)

  const choice = data.choices?.[0]
  const content =
    choice?.message?.content?.trim()

  const refusal = choice?.message?.refusal
  const finishReason = choice?.finish_reason

  if (content) {
    return content
  }

  if (refusal) {
    return `⚠️ 해당 요청에 답변할 수 없어요: ${refusal}`
  }

  if (finishReason === 'length') {
    return '⚠️ 답변 생성 중 출력 한도에 도달했어요. 질문을 조금 간단하게 작성해 주세요.'
  }

  console.error('답변 내용이 없는 API 응답:', {
    finishReason,
    usage: data.usage,
    choice,
  })

  return '⚠️ AI 응답 내용이 비어 있어요. F12 콘솔에서 응답 내용을 확인해 주세요.'
}

// ---------------------------------------------------------------------------
// 9. App.vue에서 사용하는 최종 함수
// ---------------------------------------------------------------------------

export async function getChatReply({
  query,
  places,
  posts,
  history,
  apiKey,
  model,
}) {
  if (!query || !query.trim()) {
    return '무엇이 궁금하신가요? 예: "여름에 가기 좋은 관광지를 추천해줘"'
  }

  // API 키가 없을 때 JSON 검색 결과만 표시
  if (
    !apiKey ||
    apiKey === 'your-api-key-here'
  ) {
    const relevantPlaces = retrievePlaces(
      query,
      places,
      5
    )

    if (relevantPlaces.length > 0) {
      const list = relevantPlaces
        .map((place) => {
          const item = place?.raw || {}
          const name = nameOf(item)
          const address = addrOf(item)

          return [
            `• ${name}`,
            address
              ? `  주소: ${address}`
              : '  주소: 제공된 정보에서 찾지 못했어요.',
          ].join('\n')
        })
        .join('\n\n')

      return (
        'AI 키가 설정되지 않아 기본 검색 결과를 보여드려요.\n\n' +
        list +
        '\n\n.env에 VITE_OPENAI_API_KEY를 설정하면 AI 추천이 활성화됩니다.'
      )
    }

    return '제공된 정보에서 관련 장소를 찾지 못했어요.'
  }

  try {
    const messages = buildMessages({
      query,
      places,
      posts,
      history,
    })

    return await askOpenAI({
      messages,
      apiKey,
      model: model || 'gpt-5-mini',
    })
  } catch (error) {
    console.error(
      'OpenAI API Error:',
      error
    )

    const status = error.status
    const detail = error.detail || ''

    if (status === 400) {
      return `⚠️ OpenAI 요청 형식 오류가 발생했어요.${detail ? ` ${detail}` : ''}`
    }

    if (status === 401) {
      return '⚠️ API 키가 올바르지 않아요. .env의 VITE_OPENAI_API_KEY를 확인하고 개발 서버를 다시 실행해 주세요.'
    }

    if (
      status === 429 &&
      /quota|billing|insufficient/i.test(detail)
    ) {
      return '⚠️ OpenAI API 크레딧 또는 사용 한도가 부족해요. 결제 및 사용 한도를 확인해 주세요.'
    }

    if (status === 429) {
      return '⚠️ 요청이 너무 많아요. 잠시 후 다시 시도해 주세요.'
    }

    if (status === 403) {
      return `⚠️ OpenAI 접근이 거부됐어요.${detail ? ` ${detail}` : ''}`
    }

    if (status === 404) {
      return `⚠️ 모델을 찾을 수 없어요(${model || 'gpt-5-mini'}). .env의 VITE_OPENAI_MODEL을 확인해 주세요.`
    }

    if (status) {
      return `⚠️ OpenAI 오류 (HTTP ${status})${detail ? `: ${detail}` : ''}`
    }

    return '⚠️ OpenAI 서버에 연결하지 못했어요. 인터넷 연결이나 네트워크의 api.openai.com 차단 여부를 확인해 주세요.'
  }
}
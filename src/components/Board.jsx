import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Board(){
  const [posts, setPosts] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  function load(){
    axios.get('/api/board').then(r=> setPosts(r.data))
  }
  useEffect(()=>{ load() },[])

  function create(){
    axios.post('/api/board', { title, content }).then(()=>{ setTitle(''); setContent(''); load() })
  }

  function like(id){
    axios.post(`/api/board/${id}/like`).then(()=> load())
  }

  return (
    <div className="card">
      <h3>게시판</h3>
      <input placeholder="제목" value={title} onChange={e=>setTitle(e.target.value)} />
      <textarea placeholder="내용" value={content} onChange={e=>setContent(e.target.value)} />
      <button onClick={create}>등록</button>
      <ul>
        {posts.map(p=> (
          <li key={p.id}>
            <strong>{p.title}</strong> <small>views:{p.views} likes:{p.likes}</small>
            <p>{p.content}</p>
            <button onClick={()=> like(p.id)}>좋아요</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

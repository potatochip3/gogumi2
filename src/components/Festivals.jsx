import React, { useEffect, useState } from 'react'
import axios from 'axios'
import dayjs from 'dayjs'

export default function Festivals(){
  const [items, setItems] = useState([])
  useEffect(()=>{
    axios.get('/api/festivals').then(r=> setItems(r.data.items || []))
  },[])

  return (
    <div className="card">
      <h3>축제 캘린더</h3>
      <ul>
        {items.slice(0,10).map(it=> (
          <li key={it.contentid}>
            <strong>{it.title}</strong>
            <div>{it.addr1}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}

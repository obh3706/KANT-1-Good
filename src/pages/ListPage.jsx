import { useRef, useState } from 'react'
import ClosetBar from '../components/ClosetBar.jsx'
import { ProductGrid } from '../components/ProductGrid.jsx'
import { items } from '../data/items.js'

export default function ListPage() {
  const [remaining, setRemaining] = useState(items)
  const [query, setQuery] = useState('')
  const [showPrice, setShowPrice] = useState(false)
  const [locked, setLocked] = useState([])            // 추가
  const barRef = useRef(null)

  const excluded = items.filter(item => !remaining.includes(item))
  const matches = item => item.name.includes(query.trim())

  function removeItem(id) {
    setRemaining(prev => prev.filter(item => item.id !== id))
  }
  function toggleLock(id) {
    setLocked(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }
  // 복원해도 원래 상품 순서를 유지합니다.
  function restoreItem(target) {
    setRemaining(prev => items.filter(item => item === target || prev.includes(item)))
  }

  // 상단 바의 "제외한 옷" 목록을 펼칩니다.
  function openDrawer() {
    const drawer = barRef.current?.querySelector('details')
    if (drawer) drawer.open = true
  }

  // ProductGrid가 사용하는 값들을 하나로 묶습니다.
  const closet = {
    visible: remaining.filter(matches),
    query,
    hasMatches: items.some(matches),
    narrowed: query !== '',
    showPrice,
    setShowPrice,
    remove: removeItem,     // 원래 있는 줄
    locked,                 // 추가
    toggleLock,             // 추가
  }
  

  return (
    <div>
      <div ref={barRef}>
        <ClosetBar
          remaining={remaining.length}
          excluded={excluded}
          onRestore={restoreItem}
        />
      </div>

      <ProductGrid closet={closet} search={setQuery} openDrawer={openDrawer} />
    </div>
  )
}

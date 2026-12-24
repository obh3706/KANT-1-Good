import { useEffect, useRef, useState } from 'react'
import ClosetBar from '../components/ClosetBar.jsx'
import { ProductGrid } from '../components/ProductGrid.jsx'
import { items } from '../data/items.js'

import { Link } from 'react-router-dom'
import DetailPage from './DetailPage.jsx'

export default function ListPage({ initialQuery = '', fromSearch = false, onDetailChange }) {
  const [remaining, setRemaining] = useState(items)
  const [detailId, setDetailId] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [query, setQuery] = useState(initialQuery)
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
    isProtected: id => locked.includes(id),
    toggleProtect: toggleLock,
    hold: () => {},
    select: id => setSelectedId(prev => prev === id ? null : id),
    selectedId,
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
  

  const detailItem = remaining.find(item => item.id === detailId)
  useEffect(() => {
    onDetailChange?.(Boolean(detailItem))
  }, [detailItem, onDetailChange])
  if (detailItem) return <DetailPage item={detailItem} list={remaining} closet={closet} onOpen={setDetailId} onBack={() => setDetailId(null)} />

  return (
    <div>
      {fromSearch && <Link to="/" style={{ display: "inline-block", margin: "16px 32px", color: "#fff" }}>홈으로</Link>}
      <div ref={barRef}>
        <ClosetBar
          remaining={remaining.length}
          excluded={excluded}
          onRestore={restoreItem}
        />
      </div>

      <ProductGrid closet={closet} search={setQuery} openDrawer={openDrawer} onOpen={setDetailId} />
    </div>
  )
}

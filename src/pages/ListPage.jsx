import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { RestoreList } from '../components/RestoreList.jsx' // 수정됨: 복원 팝업
import { ProductGrid } from '../components/ProductGrid.jsx'
import { items } from '../data/items.js'

import DetailPage from './DetailPage.jsx'
import { readProductPosition } from '../utils/productMotion.js'
import '../styles/ProductTransition.css'

export default function ListPage({ initialQuery = '', onDetailChange, onListMenuChange }) {
  const [remaining, setRemaining] = useState(items)
  const [detailId, setDetailId] = useState(null)
  const [origin, setOrigin] = useState(null)
  const returnScroll = useRef(0)
  const [selectedId, setSelectedId] = useState(null)
  const [query, setQuery] = useState(initialQuery)
  const [showPrice, setShowPrice] = useState(false)
  const [locked, setLocked] = useState([])            // 추가
  const [restoreOpen, setRestoreOpen] = useState(false) // 수정됨: 복원 팝업이 열렸는지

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

  // 수정됨: "제외한 옷" 팝업을 엽니다.
  function openDrawer() {
    setRestoreOpen(true)
  }

  function openDetail(id, button) {
    returnScroll.current = window.scrollY
    setOrigin(readProductPosition(button))
    setDetailId(id)
  }

  function backToList() {
    setOrigin(null)
    setDetailId(null)
  }

  // 상세 화면에서 돌아오면 옷을 골랐던 위치를 복원합니다.
  useLayoutEffect(() => {
    if (!detailId) window.scrollTo(0, returnScroll.current)
  }, [detailId])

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
  const isDetail = Boolean(detailItem)
  useEffect(() => {
    onDetailChange?.(isDetail)
  }, [isDetail, onDetailChange])

  // 본문이 바뀌는 프레임에 맞춰 공통 헤더의 목록 버튼과 옷 개수도 갱신합니다.
  useLayoutEffect(() => {
    onListMenuChange?.({
      count: excluded.length,
      remainingCount: remaining.length,
      open: openDrawer,
      onBack: isDetail ? backToList : undefined,
    })
    return () => onListMenuChange?.(null)
  }, [excluded.length, remaining.length, isDetail, onListMenuChange])

  return (
    <>
      <ProductGrid closet={closet} search={setQuery} openDrawer={openDrawer} onOpen={openDetail}
        leaving={origin} activeId={detailId} />
      {detailItem && (
        <DetailPage key={detailId} item={detailItem} list={closet.visible} closet={closet}
          origin={origin} setOrigin={setOrigin} onBack={backToList} onOpen={setDetailId} />
      )}
      {/* 목록과 상세 화면에서 같은 복원 팝업을 사용합니다. */}
      {restoreOpen && (
        <RestoreList
          closet={{ removed: excluded }}
          close={() => setRestoreOpen(false)}
          restore={id => restoreItem(items.find(item => item.id === id))}
        />
      )}
    </>
  )
}

import { useEffect, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { RestoreList } from '../components/RestoreList.jsx' // 수정됨: 복원 팝업
import { ProductGrid } from '../components/ProductGrid.jsx'
import { items } from '../data/items.js'

import DetailPage from './DetailPage.jsx'
import '../styles/ProductTransition.css'

export default function ListPage({ initialQuery = '', onDetailChange, onListMenuChange }) {
  const [remaining, setRemaining] = useState(items)
  const [detailId, setDetailId] = useState(null)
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

  async function openDetail(id, button) {
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDetailId(id)
      return
    }

    const root = document.documentElement
    if (root.classList.contains('opening-product')) return
    root.classList.add('opening-product')
    button.dataset.opening = ''
    try {
      const transition = document.startViewTransition(() => {
        // 새 화면을 캡처하기 전에 선택한 옷과 케어라벨을 렌더링합니다.
        flushSync(() => setDetailId(id))
      })
      await transition.finished
    } finally {
      root.classList.remove('opening-product')
      delete button.dataset.opening
    }
  }

  function backToList() {
    setDetailId(null)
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
      {detailItem ? (
        <DetailPage item={detailItem} list={remaining} closet={closet} onOpen={setDetailId} onBack={backToList} />
      ) : (
        <ProductGrid closet={closet} search={setQuery} openDrawer={openDrawer} onOpen={openDetail} />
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

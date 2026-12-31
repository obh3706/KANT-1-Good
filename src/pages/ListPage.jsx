import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { RestoreList } from '../components/RestoreList.jsx' // 수정됨: 복원 팝업
import { ProductGrid } from '../components/ProductGrid.jsx'
import { items } from '../data/items.js'

import DetailPage from './DetailPage.jsx'
import { readProductPosition, unfoldProduct } from '../utils/productMotion.js'
import { oceanOffset } from '../utils/oceanMotion.js'
import '../styles/ProductTransition.css'

export default function ListPage({ initialQuery = '', onDetailChange, onListMenuChange,
  remaining, setRemaining, locked, setLocked }) { // 수정됨: 제외·보호 기록은 App 에서 받아요
  const [detail, setDetail] = useState(null)
  const detailId = detail?.id
  const returning = detail?.returning
  const offset = oceanOffset(detail?.steps ?? 0)
  const page = useRef(null)
  const photoRequest = useRef(0)
  const [origin, setOrigin] = useState(null)
  const returnScroll = useRef(0)
  const [query] = useState(initialQuery)
  const [showPrice, setShowPrice] = useState(false)
  const [restoreOpen, setRestoreOpen] = useState(false) // 수정됨: 복원 팝업이 열렸는지
  const [removedId, setRemovedId] = useState(null)

  const excluded = items.filter(item => !remaining.includes(item))
  const matches = item => item.name.includes(query.trim())

  function removeItem(id) {
    if (locked.includes(id) || !remaining.some(item => item.id === id)) return
    setRemaining(prev => prev.filter(item => item.id !== id))
    setRemovedId(id)
    if (id === detailId) setDetail(null)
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
    setRemovedId(null)
    setRestoreOpen(true)
  }

  function openDetail(id, button) {
    setRemovedId(null)
    returnScroll.current = window.scrollY
    setOrigin(readProductPosition(button))
    setDetail({ id, steps: 0 })
  }

  async function changeDetail(id, direction) {
    // 숨겨진 목록의 사진이 준비되면 옷과 가격 택을 함께 바꿉니다.
    const view = page.current
    const photo = view.previousElementSibling.querySelector(`.product[data-id="${id}"] img`)
    const request = ++photoRequest.current
    await photo?.decode().catch(() => {}) // 실패해도 대체 텍스트로 상품을 볼 수 있습니다.

    // 기다리는 중 다른 옷을 선택하거나 목록으로 돌아간 경우에는 무시합니다.
    if (photoRequest.current !== request || page.current !== view || view.inert) return
    setDetail(current => current && !current.returning
      ? { id, steps: current.steps + direction }
      : current)
  }

  function backToList() {
    const view = page.current
    if (!view || view.hasAttribute('data-returning')) return
    if (!view.animate || view.inert || view.querySelector('[aria-busy="true"]') ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOrigin(null)
      setDetail(null)
      return
    }
    // 상세 화면을 지금 위치에 고정한 채, 뒤에서 실제 목록을 다시 배치합니다.
    const { top, left, height } = view.getBoundingClientRect()
    const box = { top, left, height, width: view.clientWidth }
    setDetail(current => current && {
      ...current,
      returning: { box, duration: Math.round(1020 + 340 * Math.abs(oceanOffset(current.steps))) },
    })
  }

  // 마지막에 본 옷이 화면 밖이면 그 카드가 보이는 만큼만 목록을 옮깁니다.
  useLayoutEffect(() => {
    if (detailId && !returning) return
    window.scrollTo(0, returnScroll.current)
    if (!returning) return

    const view = page.current
    const button = view.previousElementSibling.querySelector('.product[data-leaving] .product-open')
    const bounds = button.getBoundingClientRect()
    const top = returning.box.top + 8
    const bottom = returning.box.top + returning.box.height - 12
    if (bounds.top < top) window.scrollBy(0, bounds.top - top)
    else if (bounds.bottom > bottom) window.scrollBy(0, bounds.bottom - bottom)
    returnScroll.current = window.scrollY

    const finish = () => setDetail(null)
    const stop = unfoldProduct(view, readProductPosition(button), finish, {
      returning: true, duration: returning.duration,
    })
    window.addEventListener('resize', finish)
    return () => {
      window.removeEventListener('resize', finish)
      stop()
    }
  }, [detailId, returning])

  // ProductGrid가 사용하는 값들을 하나로 묶습니다.
  const closet = {
    isProtected: id => locked.includes(id),
    toggleProtect: toggleLock,
    hold: () => {},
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
  const visibleCount = closet.visible.length // 12.28 수정됨: 검색 결과까지 반영한 개수
  const detailItem = remaining.find(item => item.id === detailId)
  const isDetail = Boolean(detailItem)
  useEffect(() => {
    onDetailChange?.(isDetail)
  }, [isDetail, onDetailChange])

  // 본문이 바뀌는 프레임에 맞춰 공통 헤더의 목록 버튼과 옷 개수도 갱신합니다.
  useLayoutEffect(() => {
    onListMenuChange?.({
      count: excluded.length,
      remainingCount: visibleCount, // 수정됨: 화면에 보이는 옷 개수
      open: openDrawer,
      removedId,
      dismissNotice: () => setRemovedId(null),
      onBack: isDetail ? backToList : undefined,
      oceanOffset: offset,
      returnDuration: returning?.duration,
    })
    return () => onListMenuChange?.(null)
  }, [excluded.length, visibleCount, removedId, isDetail, offset, returning, onListMenuChange])

  return (
    <>
      <ProductGrid closet={closet} openDrawer={openDrawer} onOpen={openDetail}
        leaving={origin} returning={returning} activeId={detailId} />
      {detailItem && (
        <DetailPage key={detailId} item={detailItem} list={closet.visible} closet={closet}
          page={page} origin={origin} setOrigin={setOrigin} returning={returning} onBack={backToList}
          onOpen={changeDetail} />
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

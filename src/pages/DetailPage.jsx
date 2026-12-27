// 선택한 옷과 케어라벨을 나란히 보여주는 상세 화면 (담당: 최재선)
import { useLayoutEffect, useRef, useState } from 'react'
import ProductViewer from './ProductViewer.jsx'
import CareLabel from '../components/CareLabel.jsx'
import { unfoldProduct } from '../utils/productMotion.js'
import '../styles/DetailPage.css'

export default function DetailPage({ item, list, closet, mode, origin, setOrigin, onBack, onOpen }) {
  const page = useRef(null)
  const index = list.findIndex(entry => entry.id === item.id)
  const [folded, setFolded] = useState(mode === 'a')

  useLayoutEffect(() => {
    if (!origin) return
    const detail = page.current
    let cancelled = false
    let stop
    // 처음 들어올 때도 옷과 끈이 모두 준비된 프레임에서 전환을 시작합니다.
    const images = [...detail.querySelectorAll('.viewer img, .string.show, .string-phone')]
    detail.dataset.loading = ''
    Promise.allSettled(images.filter(img => img.offsetWidth).map(img => img.decode())).then(() => {
      if (cancelled) return
      delete detail.dataset.loading
      stop = unfoldProduct(detail, origin, mode, () => setOrigin(null))
    })
    return () => {
      cancelled = true
      stop?.()
    }
  }, [origin, mode, setOrigin])

  return (
    <div ref={page} className="page detail-page" inert={Boolean(origin)}>
      <div className="sea dim" aria-hidden="true" />
      <main className="detail">
        <div className="photo-side">
          <ProductViewer
            item={item}
            index={index}
            total={list.length}
            onPrev={() => onOpen(list[index - 1].id)}
            onNext={() => onOpen(list[index + 1].id)}
          />
        </div>
        <CareLabel item={item} closet={closet} folded={folded} setFolded={setFolded}
          entering={Boolean(origin)} onBack={onBack} />
      </main>
    </div>
  )
}

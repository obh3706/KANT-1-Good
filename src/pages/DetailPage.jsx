// 선택한 옷과 케어라벨을 나란히 보여주는 상세 화면 (담당: 최재선)
import { useLayoutEffect } from 'react'
import ProductViewer from './ProductViewer.jsx'
import TagCord from '../components/TagCord.jsx'
import CareLabel from '../components/CareLabel.jsx'
import { unfoldProduct } from '../utils/productMotion.js'
import '../styles/DetailPage.css'

export default function DetailPage({ item, list, closet, page, origin, setOrigin, returning, onBack, onOpen }) {
  const moving = Boolean(origin || returning)
  const index = list.findIndex(entry => entry.id === item.id)

  useLayoutEffect(() => {
    if (!origin) return
    const detail = page.current
    let cancelled = false
    let stop
    // 끈은 인라인 SVG라서 옷 사진만 준비되면 전환할 수 있습니다.
    const photo = detail.querySelector('.viewer img')
    detail.setAttribute('data-loading', '')
    photo.decode().catch(() => {}).then(() => {
      if (cancelled) return
      detail.removeAttribute('data-loading')
      stop = unfoldProduct(detail, origin, () => setOrigin(null))
    })
    return () => {
      cancelled = true
      stop?.()
    }
  }, [origin, setOrigin, page])

  return (
    <div ref={page} className="page detail-page" inert={moving}
      data-returning={returning ? '' : undefined} style={returning?.box}>
      <main className="detail">
        <div className="photo-side">
          <ProductViewer
            item={item}
            index={index}
            total={list.length}
            onPrev={() => onOpen(list[index - 1].id, -1)}
            onNext={() => onOpen(list[index + 1].id, 1)}
          />
        </div>
        <CareLabel item={item} closet={closet} entering={moving} onBack={onBack} />
        <TagCord moving={moving} />
      </main>
    </div>
  )
}

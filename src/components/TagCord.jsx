import { useId, useLayoutEffect, useRef } from 'react'
import { cardLoop, cordPath, createCordRenderer } from '../utils/tagCord.js'

// 목록의 작은 고리와 전환이 시작되는 모양은 같은 좌표를 씁니다.
export function CardCord() {
  return (
    <svg className="tag-cord" viewBox="0 0 64 58" fill="none" aria-hidden="true">
      <path d={cordPath(cardLoop)} />
      <path d="M58 52L55 56M61 54L59 57" />
    </svg>
  )
}

export default function TagCord({ moving }) {
  const ref = useRef(null)
  const id = useId()

  useLayoutEffect(() => {
    // 전환 중에는 productMotion이 이 SVG를 그립니다. 상품 넘기기와
    // 동작 줄이기 모드에서는 애니메이션 없이 바로 완성된 곡선을 그립니다.
    if (moving) return
    const svg = ref.current
    const detail = svg.closest('.detail')
    const draw = createCordRenderer(detail)
    const refresh = () => draw()
    refresh()
    const observer = new ResizeObserver(refresh)
    for (const node of detail.querySelectorAll('.viewer img, .care-label, .photo-side')) {
      observer.observe(node)
    }
    observer.observe(detail)
    window.addEventListener('resize', refresh)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', refresh)
    }
  }, [moving])

  return (
    <svg ref={ref} className="detail-cord" aria-hidden="true" fill="none" strokeLinecap="round">
      <defs><path id={id} /></defs>
      <use href={'#' + id} stroke="#a88c66" strokeWidth="1em" />
      <use href={'#' + id} stroke="#efdeb9" strokeWidth=".72em" />
      <use href={'#' + id} stroke="#fff5d9" strokeWidth=".36em" strokeDasharray=".25em .85em" />
    </svg>
  )
}

import { useId, useLayoutEffect, useRef } from 'react'
import { createCordRenderer } from '../utils/tagCord.js'
import '../styles/TagCord.css'

export default function TagCord({ card = false, moving = false }) {
  const ref = useRef(null)
  const id = useId()

  useLayoutEffect(() => {
    // 전환 중에는 productMotion이 같은 경로를 매 프레임 갱신합니다.
    if (moving) return
    const container = ref.current.parentElement
    const draw = createCordRenderer(container, card)
    const refresh = () => draw(card ? 0 : 1)
    const observer = new ResizeObserver(refresh)
    observer.observe(container)
    for (const node of container.querySelectorAll(card ? 'img, .hang-tag' : '.viewer img, .care-label, .photo-side')) {
      observer.observe(node)
    }
    refresh()
    window.addEventListener('resize', refresh)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', refresh)
    }
  }, [card, moving])

  // 한 경로를 옷 뒤에 두고, 종이에 가려지는 구간만 구멍 위에 다시 표시합니다.
  // 짜임 간격은 고정하고 항상 첫 점(구멍)부터 그립니다.
  return (
    <>
      <svg ref={ref} className={card ? 'tag-cord' : 'detail-cord'} aria-hidden="true">
        <defs>
          <path id={id} fill="none" />
        </defs>
        <g id={id + '-thread'} strokeLinecap="round">
          <use href={'#' + id} stroke="#a88c66" strokeWidth="1em" />
          <use href={'#' + id} stroke="#efdeb9" strokeWidth=".72em" />
          <use href={'#' + id} stroke="#fff5d9" strokeWidth=".36em" strokeDasharray="1 4" />
        </g>
      </svg>
      <svg className="cord-tip" aria-hidden="true">
        <use href={'#' + id + '-thread'} />
      </svg>
    </>
  )
}

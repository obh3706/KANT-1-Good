import { useLayoutEffect, useRef } from 'react'
import { createOceanMotion, moveOceanView } from '../utils/oceanMotion.js'
import '../styles/OceanBackground.css'

export default function OceanBackground({ isMain, isDetail, offset = 0, returnDuration }) {
  const scene = useRef(null)
  const light = useRef(null)
  const near = useRef(null)
  const far = useRef(null)
  const side = useRef(null)
  const draw = useRef(null)
  const elapsed = useRef(0)
  const camera = useRef({ offset: 0, speed: 0 })
  // 반전된 바다에서도 상세 화면의 이전·다음 옷 이동 방향은 그대로 유지합니다.
  const target = isDetail ? -offset : null

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    return moveOceanView(scene.current, camera.current, target)
  }, [target])

  useLayoutEffect(() => {
    draw.current ??= createOceanMotion(light.current, near.current, far.current, side.current)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const style = getComputedStyle(scene.current)
    let frame
    let last
    let showFish = true
    let portrait

    let settledAt
    function paint(now, delta = 0) {
      // CSS에서 움직이는 물고기와 같은 진행률로 햇살이 비치는 각도를 돌립니다.
      const pan = Number(style.getPropertyValue('--ocean-pan'))
      // 라벨이 다 펴질 때 물결과 헤엄도 잦아들고, 그 자리에서 서서히 이어집니다.
      let speed = 1
      if (isDetail) {
        if (pan === 1) settledAt ??= now
        const t = settledAt == null ? (1 - pan) / 0.06 : (now - settledAt) / 520
        if (t < 1) speed = t * t * (3 - 2 * t)
      }
      elapsed.current += delta * speed
      // 옷을 제외해서 곧바로 목록으로 나갈 때도 시선이 정면에 닿은 뒤 초기화합니다.
      if (!isDetail && pan === 0 && camera.current.offset) {
        camera.current.offset = camera.current.speed = 0
        scene.current.style.removeProperty('--ocean-offset')
      }
      const slide = reducedMotion.matches ? 0 : pan * camera.current.offset
      // 경로가 먼저 바뀌어도 실제 수심이 목적지에 도달한 뒤에만 그릴 범위를 줄입니다.
      const depth = parseFloat(style.getPropertyValue('--ocean-depth'))
      const settled = depth === (isMain ? 0 : 1)
      draw.current(elapsed.current, showFish, pan, portrait, slide, settled ? depth : undefined)
    }

    function tick(now) {
      // 빛과 물고기만 초당 약 30회 그리고 화면 이동은 CSS에 맡깁니다.
      if (now - last >= 31) {
        paint(now, Math.min((now - last) / 1000, 0.1))
        last = now
      }
      frame = requestAnimationFrame(tick)
    }

    function sync() {
      cancelAnimationFrame(frame)
      if (document.hidden) return
      portrait = Math.max(0, Math.min(1, (window.innerHeight / window.innerWidth - 0.87) * 0.69))
      last = performance.now()
      paint(last)
      if (!reducedMotion.matches) frame = requestAnimationFrame(tick)
    }

    // 수면에 머물 때는 화면 아래에 있는 물고기를 그리지 않습니다.
    const observer = new IntersectionObserver(([entry]) => {
      showFish = entry.isIntersecting
    })
    observer.observe(near.current)
    window.addEventListener('resize', sync)
    document.addEventListener('visibilitychange', sync)
    reducedMotion.addEventListener('change', sync)
    sync()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', sync)
      document.removeEventListener('visibilitychange', sync)
      reducedMotion.removeEventListener('change', sync)
    }
  }, [isDetail, isMain])

  return (
    <div className="ocean" aria-hidden="true">
      <div ref={scene} className={isMain ? 'ocean-scene' : 'ocean-scene deep'}
        data-side={isDetail || undefined}
        style={returnDuration ? { '--return-duration': returnDuration + 'ms' } : undefined}>
        <div className="ocean-light">
          <canvas ref={light} />
        </div>
        <div className="ocean-fish">
          <canvas className="school-near" ref={near} />
          <canvas className="school-far" ref={far} />
          <canvas className="school-side" ref={side} />
        </div>
        <div className="ocean-particles" />
      </div>
    </div>
  )
}

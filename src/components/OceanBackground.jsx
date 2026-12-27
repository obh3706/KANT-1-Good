import { useLayoutEffect, useRef } from 'react'
import { createOceanMotion } from '../utils/oceanMotion.js'
import '../styles/OceanBackground.css'

export default function OceanBackground({ isMain, isDetail }) {
  const scene = useRef(null)
  const light = useRef(null)
  const near = useRef(null)
  const far = useRef(null)
  const side = useRef(null)
  const draw = useRef(null)
  const elapsed = useRef(0)

  useLayoutEffect(() => {
    draw.current ??= createOceanMotion(light.current, near.current, far.current, side.current)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const style = getComputedStyle(scene.current)
    let frame
    let last
    let showFish = true
    let portrait

    function paint() {
      // CSS에서 움직이는 물고기와 같은 진행률로 햇살이 비치는 각도를 돌립니다.
      const pan = Number(style.getPropertyValue('--ocean-pan'))
      draw.current(elapsed.current, showFish, pan, portrait)
    }

    function tick(now) {
      // 빛과 물고기만 초당 약 30회 그리고 화면 이동은 CSS에 맡깁니다.
      if (now - last >= 31) {
        elapsed.current += Math.min((now - last) / 1000, 0.1)
        last = now
        paint()
      }
      frame = requestAnimationFrame(tick)
    }

    function sync() {
      cancelAnimationFrame(frame)
      if (document.hidden) return
      portrait = Math.max(0, Math.min(1, (window.innerHeight / window.innerWidth - 0.87) * 0.69))
      paint()
      last = performance.now()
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
  }, [isDetail])

  return (
    <div className="ocean" aria-hidden="true">
      <div ref={scene} className={isMain ? 'ocean-scene' : 'ocean-scene deep'} data-side={isDetail || undefined}>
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

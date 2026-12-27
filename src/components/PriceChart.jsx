// 7월부터 12월까지 가격을 선으로 그려요. mini는 목록용 작은 그래프예요.
// 담당: 이다빈 (금액 표시: 최재선)
import { useId, useState } from 'react'
import { MONTHS } from '../data/items.js'
import '../styles/LabelInsights.css'

export default function PriceChart({ history, mini = false, hover, onShow, onLeave }) {
  const gradientId = useId()
  const [chosen, setChosen] = useState(history.length - 1)
  const active = hover >= 0 ? hover : chosen
  const max = Math.max(...history)
  const range = max - Math.min(...history) || 1
  const levels = history.map(price => (max - price) / range)
  const x = i => i / (history.length - 1)
  const priceLabel = i => `${MONTHS[i]} ${history[i].toLocaleString('ko-KR')}원`

  if (mini) {
    const points = levels.map((value, i) => [24 + x(i) * 252, 6 + value * 28])
    return (
      <svg className="chart mini" viewBox="0 0 300 40" role="img" aria-label={MONTHS.map((_, i) => priceLabel(i)).join(', ')}>
        <polyline points={points.join(' ')} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        {points.map(([cx, cy], i) => <circle key={MONTHS[i]} cx={cx} cy={cy} r="3" fill="currentColor" />)}
      </svg>
    )
  }

  // 위아래에 12%씩 두고, 선과 버튼의 점에 같은 높이 비율을 써요.
  const heights = levels.map(level => .12 + .76 * level)
  const points = heights.map((height, i) => `${x(i) * 100},${height * 100}`).join(' ')

  return (
    <>
      <h3 className="chart-head">6개월 가격 추이 <output>{priceLabel(active)}</output></h3>
      <div className="chart">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3e9e8a" stopOpacity=".17" />
              <stop offset="100%" stopColor="#3e9e8a" stopOpacity=".01" />
            </linearGradient>
          </defs>
          <polygon points={`0,100 ${points} 100,100`} fill={`url(#${gradientId})`} />
          <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {heights.map((height, i) => (
          <button
            key={MONTHS[i]}
            type="button"
            aria-label={priceLabel(i)}
            aria-pressed={active === i}
            style={{ '--point-height': height }}
            onMouseEnter={() => onShow(i)}
            onMouseLeave={onLeave}
            onFocus={() => onShow(i)}
            onBlur={onLeave}
            onClick={() => setChosen(i)}
          >
            {MONTHS[i]}
          </button>
        ))}
      </div>
    </>
  )
}

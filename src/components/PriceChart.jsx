export default function PriceChart({ history = [], hover, onShow, onLeave }) {
  if (!history.length) return <p>가격 기록이 없습니다.</p>
  const min = Math.min(...history)
  const max = Math.max(...history)
  const range = max - min || 1
  const points = history.map((value, i) => [20 + i * 240 / Math.max(history.length - 1, 1), 100 - (value - min) * 80 / range])
  return (
    <div className="chart">
      <svg viewBox="0 0 280 120" role="img" aria-label="7월부터 12월까지 가격 변화" style={{ width: '100%' }}>
        <polyline fill="none" stroke="currentColor" strokeWidth="2" points={points.map(p => p.join(',')).join(' ')} />
        {points.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill="currentColor" onMouseEnter={() => onShow(i)} onMouseLeave={onLeave}><title>{history[i].toLocaleString()}원</title></circle>)}
      </svg>
      <div>{history.map((value, i) => <span key={i} style={{ display: 'inline-block', width: `${100 / history.length}%`, textAlign: 'center' }}>{i + 7}월</span>)}</div>
      {hover >= 0 && <p>{history[hover]?.toLocaleString()}원</p>}
    </div>
  )
}

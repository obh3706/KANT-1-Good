// ---------------------------------------------------------
// [파일 설명] PriceChart.jsx
// 무엇   : 7월부터 12월까지 가격을 선으로 그린 그래프
// 어디에 : 상세 라벨 안(큰 그래프), 목록 카드 아래(mini 작은 그래프)
// 쓰는 법: history 에 6개월 가격 배열을 넘기면 그 값으로 그려요
//          큰 그래프는 마지막 달의 가격을 항상 보여 주고, 마우스가 있는 달의 가격도 보여 줘요
// 담당   : 이다빈 (팀 일정표 기준). 마우스를 올리면 금액이 나타나는 기능은 최재선이 추가
// ---------------------------------------------------------
import { MONTHS } from '../data/items.js'

// 6개월 가격 흐름 그래프 (mini: 카드 안 작은 그래프)
// history: 6개월 가격 배열 / mini: true 면 카드용 작은 그래프
// hover: 마우스가 있는 달의 인덱스 / onShow: 달을 선택 / onLeave: 그래프에서 벗어나면 선택 해제
export default function PriceChart({ history, mini = false, hover, onShow, onLeave }) {
  // 그림 크기와 위아래 여백. 큰 그래프는 달 이름과 가격 글자가 들어갈 자리를 더 남겨요
  const W = 300
  const H = mini ? 40 : 130
  const top = mini ? 6 : 30
  const bottom = mini ? 6 : 30
  // 가장 비싼 값과 싼 값, 그 차이. 값이 모두 같으면 차이가 0 이라 나눌 수 없으니 1 을 써요
  const max = Math.max(...history)
  const min = Math.min(...history)
  const range = max - min || 1
  // 가격을 그림 위 위치로 바꾸는 함수
  // x: 몇 번째 달인지 → 가로 위치 / y: 가격 → 세로 위치(비쌀수록 위쪽)
  const x = (i) => 24 + (i * (W - 48)) / (history.length - 1)
  const y = (v) => top + ((max - v) / range) * (H - top - bottom)
  // 이웃한 두 점의 중간에서 달을 나누고 양 끝은 그래프 가장자리까지 포함해요.
  function boundary(i) {
    if (i === 0) return 0
    if (i === history.length) return W
    return (x(i - 1) + x(i)) / 2
  }
  // 점들을 "x,y x,y" 글자로 이어서 선을 그릴 때 써요
  const points = history.map((v, i) => `${x(i)},${y(v)}`).join(' ')
  // 읽기 프로그램용 설명 글: "7월 99,000원, 8월 ..."
  const label = MONTHS.map((m, i) => `${m} ${history[i].toLocaleString()}원`).join(', ')

  return (
    <svg className={mini ? 'chart mini' : 'chart'} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {/* 점들을 잇는 선 */}
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth={mini ? 2.5 : 1.6} strokeLinejoin="round" />
      {/* 달마다 동그란 점 하나. 큰 그래프면 위에 달 이름, 아래에 금액도 적어요. */}
      {history.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r={mini ? 3 : 2.6} fill="currentColor" />
          {!mini && <text x={x(i)} y={13} textAnchor="middle" className="m">{MONTHS[i]}</text>}
          {!mini && <text x={x(i)} y={H - 4} textAnchor="middle" className={(i === history.length - 1 || i === hover) ? 'v show' : 'v'}>{v.toLocaleString()}</text>}
        </g>
      ))}
      {/* 월 이름부터 가격까지 덮는 투명한 영역을 선과 글자 위에 놓아요. */}
      {!mini && (
        <g fill="transparent" aria-hidden="true" onMouseLeave={onLeave}>
          {history.map((_, i) => (
            <rect key={i} x={boundary(i)} width={boundary(i + 1) - boundary(i)}
              height={H} onMouseEnter={() => onShow(i)} />
          ))}
        </g>
      )}
    </svg>
  )
}

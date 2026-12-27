// ---------------------------------------------------------
// [파일 설명] PriceChart.jsx
// 무엇   : 7월부터 12월까지 가격을 선으로 그린 그래프
// 어디에 : 상세 라벨 안(큰 그래프), 목록 카드 아래(mini 작은 그래프)
// 쓰는 법: history 에 6개월 가격 배열을 넘기면 그 값으로 그려요
//          큰 그래프는 처음에 달과 선만 보이고, 점에 마우스를 올리면 그 달의 금액이 나타나요
// 담당   : 이다빈 (팀 일정표 기준). 마우스를 올리면 금액이 나타나는 기능은 최재선이 추가
// ---------------------------------------------------------
import { MONTHS } from '../data/items.js'

// 6개월 가격 흐름 그래프 (mini: 카드 안 작은 그래프)
// history: 6개월 가격 배열 / mini: true 면 카드용 작은 그래프
// shown: 달마다 금액이 나타났는지 (true / false 6개) / onShow: 점에 마우스를 올리면 실행할 함수. 둘 다 큰 그래프에서만 써요
  export default function PriceChart({ history, mini = false, hover, onShow, onLeave }) {  // 그림 크기와 위아래 여백. 큰 그래프는 달 이름과 가격 글자가 들어갈 자리를 더 남겨요
  const W = 300
  const H = mini ? 40 : 104
  const top = mini ? 6 : 32
  const bottom = mini ? 6 : 30
  // 가장 비싼 값과 싼 값, 그 차이. 값이 모두 같으면 차이가 0 이라 나눌 수 없으니 1 을 써요
  const max = Math.max(...history)
  const min = Math.min(...history)
  const range = max - min || 1
  // 가격을 그림 위 위치로 바꾸는 함수
  // x: 몇 번째 달인지 → 가로 위치 / y: 가격 → 세로 위치(비쌀수록 위쪽)
  const x = (i) => 24 + (i * (W - 48)) / (history.length - 1)
  const y = (v) => top + ((max - v) / range) * (H - top - bottom)
  // 점들을 "x,y x,y" 글자로 이어서 선을 그릴 때 써요
  const points = history.map((v, i) => `${x(i)},${y(v)}`).join(' ')
  // 읽기 프로그램용 설명 글: "7월 99,000원, 8월 ..."
  const label = MONTHS.map((m, i) => `${m} ${history[i].toLocaleString()}원`).join(', ')

  return (
    <svg className={mini ? 'chart mini' : 'chart'} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      {/* 점들을 잇는 선 */}
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth={mini ? 2.5 : 1.6} strokeLinejoin="round" />
      {/* 달마다 동그란 점 하나. 큰 그래프면 위에 달 이름, 아래에 금액도 적어요.
          shown[i] 가 true 인 달만 show 클래스가 붙어서 금액이 보여요 (움직임은 DetailPage.css 의 [5]) */}
      {history.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r={mini ? 3 : 2.6} fill="currentColor" />
          {!mini && <text x={x(i)} y={13} textAnchor="middle" className="m">{MONTHS[i]}</text>}
          {!mini && <text x={x(i)} y={H - 4} textAnchor="middle" className={(i === history.length - 1 || i === hover) ? 'v show' : 'v'}>{v.toLocaleString()}</text>}
          {/* 점이 작아서 마우스를 올리기 쉽게, 투명한 큰 동그라미를 점 위에 겹쳤어요
              ⚠️ 노트 4 onMouseEnter : 마우스가 들어오는 순간 함수를 실행해요. 누르지 않아도 돼요 */}
          {!mini && <circle cx={x(i)} cy={y(v)} r={14} fill="transparent" onMouseEnter={() => onShow(i)} onMouseLeave={onLeave} />}
        </g>
      ))}
    </svg>
  )
}

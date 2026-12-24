// ---------------------------------------------------------
// [파일 설명] CareLabel.jsx
// 무엇   : 옷의 케어라벨처럼 생긴 정보 카드. 이름, 가격, 가격 그래프, 리뷰, 버튼
// 어디에 : 상세 화면 오른쪽. DetailPage.jsx 가 불러요
// 쓰는 법: "라벨 접기"를 누르면 이름과 가격만 남고, "라벨 꺼내기"를 누르면 다시 펼쳐져요
// 담당   : 최재선 (팀 일정표 기준)
// ---------------------------------------------------------
// React 기능 불러오기. useState 는 값을 기억하는 기능이에요
import { useState } from 'react'
// 라벨 안에 넣을 조각들 불러오기
import ProtectButton from './ProtectButton.jsx' // 팀원 파트 (임재은)
import PriceChart from './PriceChart.jsx'       // 처음 만든 사람: 이다빈
import ReviewList from './ReviewList.jsx'       // 처음 만든 사람: 이다빈
import DetailActions from './DetailActions.jsx'
// 끈 사진 불러오기. 팀 프로젝트는 사진을 src/assets 에 두고 import 해서 써요
import stringFold from '../assets/images/string-fold.png'
import stringChart from '../assets/images/string-chart.png'
import stringPhone from '../assets/images/string-phone.png'

// =========================================================
// CareLabel : 케어라벨 펼치기 (담당: 최재선)
// 받는 props
//   item        : 지금 보는 옷
//   closet      : 옷장 상태와 함수들 (isProtected, toggleProtect, hold, select, remove, selectedId)
//   folded      : 라벨이 접혔는지 (true / false)
//   setFolded   : 접힘 상태를 바꾸는 함수 (DetailPage 의 useState)
//   onBack      : 목록으로 돌아가는 함수
// =========================================================

// [1] 컴포넌트 본체. DetailPage 가 넘겨준 값을 props 로 받아요
function CareLabel(props) {
  // 자주 쓰는 값은 짧은 이름으로 꺼내 둬요
  const item = props.item
  const closet = props.closet
  const folded = props.folded

  // 그래프에서 금액이 나타난 달을 기억하는 값. 7월부터 12월까지 6칸이고, 처음에는 모두 false 라 금액이 안 보여요
  // 그래프가 아니라 여기 둔 이유: 라벨을 접었다 꺼내도 나타난 금액이 그대로 남게 하기 위해서예요
  const [hover, setHover] = useState(-1)
  // [2] 지금 상태 확인
  // 지금 옷이 보호 중인지, 선택한 옷인지 확인 (둘 다 true 또는 false)
  const isProtected = closet.isProtected(item.id)
  const isSelected = closet.selectedId === item.id

  // [3] 버튼을 눌렀을 때 할 일
  // 버튼 함수들 (onClick 에 넣을 것)
  // 라벨 접기와 꺼내기: DetailPage 가 갖고 있는 folded 값을 바꿔요
  function fold() { props.setFolded(true) }
  function unfold() { props.setFolded(false) }
  // ⚠️ 노트 6 map 의 index : 지금 몇 번째 칸인지 알려 주는 값(0부터). map 의 함수에 두 번째로 들어와요
  // 금액 보이기: 마우스를 올린 달(month)만 true 로 바꾸고 나머지 달은 그대로 둬요. false 로 되돌리는 코드가 없어서 계속 보여요
  function showPrice(month) { setHover(month) }
  function hidePrice() { setHover(-1) }  // 보호 켜고 끄기: 이 옷의 번호(id)를 옷장에 알려요
  function protect() { closet.toggleProtect(item.id) }
  // 보류: 보류 표시를 남기고 목록으로 돌아가요. 옷은 빠지지 않아요
  function hold() { closet.hold(item.id); props.onBack() }
  // 선택: 최종 후보 한 벌로 표시해요. 이미 선택한 옷이면 취소돼요. 화면은 그대로 있어요
  function select() { closet.select(item.id) }
  // 덜어내기: 목록에서 빼고 바로 목록으로 돌아가요
  function remove() { closet.remove(item.id); props.onBack() }

  // [4] 화면 그리기
  // 접혔으면 className 에 folded 를 더해서 CSS 모양이 바뀌게 해요
  return (
    <section className={folded ? 'care-label folded' : 'care-label'} aria-label="케어라벨">
      <div className="label-body">
        {/* 라벨 위쪽 구멍. 라벨 위에서 27px, 가로 가운데예요. 끈 사진의 끝이 이 자리에 와요 */}
        <span className="hole" aria-hidden="true" />

        {/* 라벨 첫 줄: 왼쪽은 브랜드 글자, 오른쪽은 보호 버튼 */}
        <div className="label-top">
          <span className="crumb">YERI <i>/</i> CARE LABEL</span>
          {/* 팀 보호 버튼이 받는 이름(item, locked, onToggle)에 맞춰 넘겨요 */}
          <ProtectButton item={item} locked={isProtected} onToggle={protect} />
        </div>

        {/* 옷 이름과 가격. 접히는 상자 바깥에 있어서 라벨을 접어도 항상 보여요 */}
        <h1>{item.name}</h1>
        {/* ⚠️ 노트 1 toLocaleString() : 129000 → "129,000" 으로 쉼표 넣는 내장 함수 */}
        {/* 할인 전 가격. del 태그는 글자 가운데에 취소선을 그어요 */}
        <p className="before"><del>{item.originalPrice.toLocaleString()}원</del></p>
        {/* 할인가를 먼저, 그 옆에 할인율과 아래 화살표를 보여줘요 */}
        <p className="price">{item.price.toLocaleString()}<small>원</small> <b>{item.discount}%↓</b> <em>무료배송</em></p>

        {/* 조건부 렌더링(&&) : 라벨을 펼쳤을 때만 보이는 부분
            천천히 열리는 움직임 없이, folded 값이 바뀌는 순간 한 번에 나타나고 사라져요 */}
        {!folded && (
          <div className="more">
            {/* "라벨 접기" 버튼. 옆의 작은 화살표는 flip 클래스로 뒤집어 위쪽을 보게 했어요 */}
            <button type="button" className="fold" onClick={fold}>
              라벨 접기
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true" className="flip">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {/* 가격 그래프 구역: 접는 버튼 없이 항상 펼쳐져 있어요 */}
            <div className="chart-box">
              <h3 className="chart-head">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M3 20h18M5 16l5-5 4 3 6-7" />
                </svg>
                진짜 싼 거 맞아
              </h3>
              {/* 지금 옷의 6개월 가격만 넘겨요. 옷을 바꾸면 그래프도 같이 바뀌어요
                  점에 마우스를 올리면 showPrice 가 실행돼요 */}
            <PriceChart history={item.history} hover={hover} onShow={showPrice} onLeave={hidePrice} />            </div>

            {/* 지금 옷의 한 줄 리뷰 목록. "찐 리뷰" 버튼도 이 안에 있어요 */}
            <ReviewList reviews={item.reviews} />

            {/* 보류, 선택, 덜어내기 버튼. 위에서 만든 함수를 on... 이름의 props 로 넘겨요 */}
            <DetailActions
              selected={isSelected}
              isProtected={isProtected}
              onHold={hold}
              onSelect={select}
              onRemove={remove}
            />
          </div>
        )}
      </div>

      {/* 조건부 렌더링(&&) : 접혔을 때만 보이는 "라벨 꺼내기" 상자
          라벨 종이(label-body) 바깥에 두어서, 종이 아래 끝에 걸쳐 반쯤 튀어나와 보여요 */}
      {folded && (
        <div className="fold-bar">
          <button type="button" className="pull" onClick={unfold}>
            라벨 꺼내기
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      )}

      {/* 라벨 끈: 끈 사진(img)을 라벨 위에 겹쳐 놓았어요 (position: absolute)
          옷 사진 6장을 모두 목이 같은 자리에 오게 만들어서, 끈 사진은 모든 옷이 함께 써요
          PC 용은 접었을 때, 펼쳤을 때 두 장이고, 삼항 연산자로 show 를 붙인 한 장만 보여요
          옷, 라벨, 끈이 같은 순간에 바뀌어서 끈이 목과 구멍에서 떨어져 보이지 않아요
          휴대폰용은 화면이 좁을 때 CSS 가 보여줘요. 자리와 크기는 DetailPage.css 의 [1-1] 에 있어요
          꾸미기용 사진이라 alt 는 비워 뒀어요 */}
      <img src={stringFold} alt="" className={folded ? 'string string-fold show' : 'string string-fold'} />
      <img src={stringChart} alt="" className={folded ? 'string string-chart' : 'string string-chart show'} />
      <img src={stringPhone} alt="" className="string-phone" />
    </section>
  )
}

// DetailPage.jsx 에서 불러 쓸 수 있게 내보내요
export default CareLabel

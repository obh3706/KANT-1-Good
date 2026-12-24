// ---------------------------------------------------------
// [파일 설명] DetailPage.jsx
// 무엇   : 상품 상세 화면 전체. 왼쪽 사진과 오른쪽 케어라벨을 배치해요
// 어디에 : 목록에서 옷을 누르면 열리는 화면(#item-번호). App.jsx 가 불러요
// 쓰는 법: "목록으로"를 누르면 돌아가요. 검색어와 옷장 상태는 App.jsx 가 갖고 있어서 그대로 남아요
// 담당   : 최재선 (팀 일정표 기준)
// 노트   : ⚠️ 옆의 "노트 1" 같은 번호는 역학습 노트의 번호와 같아요
// ---------------------------------------------------------
// React 기능 불러오기. useState 는 값을 기억하는 기능이에요
import { useState } from 'react'
// 화면을 이루는 조각(컴포넌트)과 스타일 불러오기
import Header from '../components/Header.jsx' // 팀원 파트 (정은총)
import ProductViewer from './ProductViewer.jsx'
import CareLabel from '../components/CareLabel.jsx'
import '../styles/DetailPage.css'

// =========================================================
// DetailPage : 상세 구성과 목록 복귀 (담당: 최재선)
// 받는 props
//   item    : 지금 보는 옷
//   list    : 넘겨 볼 수 있는 옷 목록 (덜어내지 않은 옷)
//   closet  : 옷장 상태와 함수들
//   onOpen  : 다른 옷 상세로 가는 함수 (id 를 넘김)
//   onBack  : 목록으로 돌아가는 함수
// =========================================================

// [1] 컴포넌트 본체. App 이 넘겨준 값을 props 로 받아요
function DetailPage(props) {
  // 자주 쓰는 값은 짧은 이름으로 꺼내 둬요
  const item = props.item
  const list = props.list

  // [2] 화면이 기억하는 값(state). set 함수로 값을 바꾸면 화면이 다시 그려져요
  // folded 를 CareLabel 이 아니라 여기 둔 이유: 화면 전체를 배치하는 부모가 접힘 상태를 관리하고 props 로 내려 주기 위해서예요
  const [folded, setFolded] = useState(true) // 라벨 접힘 여부. 처음 값이 true 라서 접힌 채로 시작하고, 고객이 "라벨 꺼내기"를 눌러 직접 펼쳐요

  // [3] 이전·다음 옷으로 넘기기. 넘길 때마다 setFolded(true) 로 라벨을 다시 접어서, 어느 옷이든 접힌 상태로 시작해요
  // ⚠️ 노트 5 findIndex() : 지금 옷이 목록에서 몇 번째인지
  const index = list.findIndex((i) => i.id === item.id)

  // 이전 옷: 앞에 옷이 있을 때만(index 가 0보다 클 때) 한 칸 앞 옷의 id 를 App 에 알려요
  function goPrev() {
    if (index > 0) {
      setFolded(true)
      props.onOpen(list[index - 1].id)
    }
  }
  // 다음 옷: 뒤에 옷이 있을 때만 한 칸 뒤 옷의 id 를 App 에 알려요
  // App 이 주소를 #item-번호 로 바꾸면 새 item 이 props 로 들어와 사진과 라벨이 함께 바뀌어요
  function goNext() {
    if (index < list.length - 1) {
      setFolded(true)
      props.onOpen(list[index + 1].id)
    }
  }

  // [4] 화면 그리기: 배경 → 상단 → (사진, 라벨)
  return (
    <div className="page detail-page">
      {/* 어둡게 처리한 바다 배경. 꾸미기용이라 aria-hidden 으로 읽기 프로그램에서는 숨겨요 */}
      <div className="sea dim" aria-hidden="true" />

      {/* 공통 상단. <Header> 와 </Header> 사이에 넣은 "목록으로" 버튼이 상단 가운데 자리에 들어가요
          closet 은 오른쪽 위 남은 옷, 제외한 옷 숫자를 보여 주는 데 써요 */}
      <Header closet={props.closet}>
        {/* 누르면 App 이 목록 화면으로 바꿔요. 검색어와 옷장 상태는 App 에 있어서 그대로 남아요 */}
        <button type="button" className="back" onClick={props.onBack}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M19 12H5m6-6-6 6 6 6" />
          </svg>
          목록으로
        </button>
      </Header>

      {/* 상세 본문. 왼쪽 칸은 사진, 오른쪽 칸은 라벨이에요. 끈은 라벨에 달려 있어서 CareLabel.jsx 안에 있어요 */}
      <main className="detail">
        {/* 왼쪽 칸. 너비를 고정해서 옷깃과 라벨 구멍 사이의 거리가 늘 같아요 */}
        <div className="photo-side">
          {/* 옷 사진. 지금 옷, 몇 번째인지, 전체 몇 벌인지, 넘기는 함수를 props 로 줘요 */}
          <ProductViewer
            item={item}
            index={index}
            total={list.length}
            onPrev={goPrev}
            onNext={goNext}
          />
        </div>

        {/* 오른쪽: 케어라벨. 접힘 값(folded)과 바꾸는 함수(setFolded)를 함께 줘서 라벨 안의 버튼이 이 값을 바꿀 수 있어요
            ⚠️ 노트 7 key : 옷마다 다른 이름표예요. 다른 옷으로 넘어가면 라벨을 새로 만들어서, 그래프 금액이 다시 숨겨진 채로 시작해요 */}
        <CareLabel
          key={item.id}
          item={item}
          closet={props.closet}
          folded={folded}
          setFolded={setFolded}
          onBack={props.onBack}
        />
      </main>
    </div>
  )
}

// App.jsx 에서 불러 쓸 수 있게 내보내요
export default DetailPage

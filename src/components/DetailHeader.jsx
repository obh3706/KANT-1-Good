// ---------------------------------------------------------
// [파일 설명] DetailHeader.jsx
// 무엇   : 상세 화면 전용 상단. 로고, "목록으로" 버튼, 남은 옷과 제외한 옷 수
// 어디에 : 상세 화면 맨 위. DetailPage.jsx 가 불러요
// 쓰는 법: "제외한 옷"을 누르면 덜어낸 옷 목록이 열려요
// 담당   : 최재선 (팀의 Header.jsx 는 건드리지 않고 상세 화면용으로 따로 만들었어요)
// ---------------------------------------------------------
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { items } from '../data/items.js'

// 받는 props
//   list   : 남은 옷 배열
//   closet : 옷장 상태와 함수들
//   onBack : 목록으로 돌아가는 함수
function DetailHeader(props) {
  // 제외한 옷 창이 열렸는지. 처음에는 닫혀 있어요
  const [open, setOpen] = useState(false)

  // 제외한 옷: 전체 옷 중에서 남은 옷 목록에 없는 것만 골라요
  const removedItems = items.filter((item) => !props.list.includes(item))

  // 되돌리는 함수. ListPage.jsx 의 closet 에 restore 가 있을 때만 "되돌리기" 버튼이 보여요
  const restore = props.closet.restore

  return (
    <header className="detail-header">
      {/* 왼쪽: 고래 꼬리 로고. 누르면 메인으로 가요 */}
      <Link to="/" className="detail-logo" aria-label="YERI 홈">
        <svg width="30" height="26" viewBox="0 0 30 26" aria-hidden="true">
          <path d="M2 3 Q10 4 15 14 Q20 4 28 3 Q22 9 17 16 L15 24 L13 16 Q8 9 2 3Z" fill="#9be9de" />
          <path d="M15 14 Q20 4 28 3 Q22 9 17 16Z" fill="#6fd3c6" />
        </svg>
        YERI
      </Link>

      {/* 로고 옆: 목록으로 돌아가는 버튼 */}
      <button type="button" className="back" onClick={props.onBack}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="M19 12H5m6-6-6 6 6 6" />
        </svg>
        목록으로
      </button>

      {/* 오른쪽: 남은 옷 / 제외한 옷 */}
      <div className="detail-closet">
        <span>남은 옷 <b className="mint">{props.list.length}벌</b></span>
        <i className="sep" />
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          제외한 옷 <b>{removedItems.length}벌</b>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true" className={open ? 'flip' : ''}>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {/* 열려 있을 때만 제외한 옷 창을 보여줘요 */}
        {open && (
          <div className="removed-box">
            <b>제외한 옷</b>
            {removedItems.length === 0 && <p>아직 덜어낸 옷이 없어요.</p>}
            <ul>
              {removedItems.map((item) => (
                <li key={item.id}>
                  <img src={item.image} alt="" />
                  <span>{item.name}<small>{item.price.toLocaleString()}원</small></span>
                  {restore && <button type="button" onClick={() => restore(item)}>되돌리기</button>}
                </li>
              ))}
            </ul>
            {!restore && removedItems.length > 0 && <p>되돌리기는 목록 화면의 "제외한 옷"에서 할 수 있어요.</p>}
          </div>
        )}
      </div>
    </header>
  )
}

// DetailPage.jsx 에서 불러 쓸 수 있게 내보내요
export default DetailHeader

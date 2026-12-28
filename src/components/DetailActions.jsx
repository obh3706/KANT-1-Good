// ---------------------------------------------------------
// [파일 설명] DetailActions.jsx
// 무엇   : 옷을 어떻게 할지 정하는 버튼 3개: 보류, 선택, 덜어내기
// 어디에 : 상세 화면 케어라벨 맨 아래. CareLabel.jsx 가 불러요
// 쓰는 법: 보류는 옷을 남긴 채 목록으로, 선택은 한 벌만 표시(다시 누르면 취소), 덜어내기는 목록에서 빼고 돌아가요
// 담당   : 최재선 (팀 일정표 기준)
// ---------------------------------------------------------
// =========================================================
// DetailActions : 라벨에서 선택과 보류 (담당: 최재선)
// 받는 props
//   selected    : 이 옷을 선택했는지 (true / false)
//   isProtected : 보호 중인지 (true면 덜어낼 수 없음)
//   onHold      : "돌아가기" 누르면 실행
//   onSelect    : "이 옷 선택" 누르면 실행
//   onRemove    : "이 옷 덜어내기" 누르면 실행
// =========================================================

// [1] 컴포넌트 본체
// 이 파일은 버튼 모양만 맡고, 눌렀을 때 할 일은 CareLabel 이 props 로 넘겨준 함수가 해요
function DetailActions(props) {
  // [2] 화면 그리기: 윗줄에 보류와 선택, 아랫줄에 덜어내기
  return (
    <div className="detail-actions">
      {/* 윗줄: 버튼 두 개를 반씩 나란히 놓아요 */}
      <div className="actions">
        {/* 보류 버튼: 결정을 미루고 목록으로 돌아가요. 옷이 한 벌만 남아도 누를 수 있어요 */}
        <button type="button" className="ghost" onClick={props.onHold}>
          돌아가기
        </button>

        {/* 삼항 연산자 : 선택했으면 초록 버튼 + "선택한 옷" */}
        <button type="button" className={props.selected ? 'solid on' : 'solid'} onClick={props.onSelect}>
          {/* 체크(✓) 모양 그림 */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
            <path d="m5 12 5 5 9-10" />
          </svg>
          {props.selected ? '선택한 옷' : '이 옷 선택'}
        </button>
      </div>

      {/* 보호 중이면 버튼을 막고(disabled) 문구도 바꿔요 */}
      {/* 덜어내기 버튼: 라벨 아래를 뜯어내는 모양이에요 */}
      <button type="button" className="tear" onClick={props.onRemove} disabled={props.isProtected}>
        {/* X 모양 그림 */}
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
        {props.isProtected ? '보호 중이라 덜어낼 수 없어요' : '이 옷 덜어내기'}
      </button>
    </div>
  )
}

// CareLabel.jsx 에서 불러 쓸 수 있게 내보내요
export default DetailActions

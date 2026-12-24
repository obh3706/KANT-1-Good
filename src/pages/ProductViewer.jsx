// ---------------------------------------------------------
// [파일 설명] ProductViewer.jsx
// 무엇   : 상세 화면의 옷 사진과 이전·다음 화살표, "02 / 06" 순번
// 어디에 : 상세 화면 왼쪽. DetailPage.jsx 가 불러요
// 쓰는 법: ‹ › 를 누르면 덜어내지 않은 옷만 순서대로 넘어가요. 첫 옷에서는 ‹, 마지막 옷에서는 › 가 꺼져요
// 담당   : 최재선 (팀 일정표 기준)
// ---------------------------------------------------------
// =========================================================
// ProductViewer : 상품 이미지 넘기기 (담당: 최재선)
// 받는 props
//   item    : 지금 보는 옷 { id, name, image ... }
//   index   : 남은 옷 목록에서 몇 번째인지 (0부터)
//   total   : 남은 옷 개수
//   onPrev  : 이전 옷으로 가는 함수
//   onNext  : 다음 옷으로 가는 함수
// =========================================================

// [1] 순번을 두 자리 글자로 만드는 함수
// n 이 10보다 작으면 앞에 글자 0 을 붙이고(3 → "03"), 아니면 그대로 글자로 바꿔요(12 → "12").
// 1 → "01" 처럼 두 자리로 만들기 (삼항 연산자)
function twoDigits(n) {
  return n < 10 ? '0' + n : '' + n
}

// [2] 컴포넌트 본체. DetailPage 가 넘겨준 값을 props 로 받아 사진 구역을 그려요
function ProductViewer(props) {
  // 지금 옷이 첫 번째인지. index 는 0부터 세니까 0 이면 첫 옷이에요 (목록에 없으면 -1 이라 이때도 true)
  const isFirst = props.index <= 0
  // 지금 옷이 마지막인지. 6벌이면 마지막 index 는 5 라서 total - 1 과 비교해요
  const isLast = props.index >= props.total - 1

  // [3] 화면 그리기: 이전 버튼 → 사진 → 다음 버튼 → 순번 순서예요
  return (
    <div className="viewer">
      {/* 이전 버튼 ‹ : 누르면 DetailPage 의 goPrev 가 실행돼요. 첫 옷이면 disabled 로 꺼져요
          aria-label 은 화면을 읽어 주는 프로그램이 읽는 버튼 이름이에요 */}
      <button type="button" className="arrow" onClick={props.onPrev} disabled={isFirst} aria-label="이전 옷">
        {/* svg 는 코드로 그린 그림이에요. path 의 숫자가 왼쪽 화살표 모양의 좌표예요 */}
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m15 5-7 7 7 7" />
        </svg>
      </button>

      {/* 옷 사진: src 는 사진 파일 위치, alt 는 사진이 안 보일 때 대신 나오는 옷 이름 */}
      {/* detailImage: 목이 모두 같은 자리에 오게 맞춘 상세용 사진. 그래서 끈이 어느 옷에서나 목에 닿아요 */}
      <img src={props.item.detailImage} alt={props.item.name} />

      {/* 다음 버튼 › : 누르면 DetailPage 의 goNext 가 실행돼요. 마지막 옷이면 꺼져요 */}
      <button type="button" className="arrow" onClick={props.onNext} disabled={isLast} aria-label="다음 옷">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m9 5 7 7-7 7" />
        </svg>
      </button>

      {/* 조건부 렌더링(&&) : 목록에 있는 옷일 때만 "02 / 06" 표시 */}
      {props.index >= 0 && (
        // index 는 0부터 세지만 사람은 1부터 세니까 + 1 을 해서 보여줘요
        <p className="count">
          <b>{twoDigits(props.index + 1)}</b> / {twoDigits(props.total)}
        </p>
      )}
    </div>
  )
}

// 다른 파일에서 import 해서 쓸 수 있게 내보내요
export default ProductViewer

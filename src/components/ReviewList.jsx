// ---------------------------------------------------------
// [파일 설명] ReviewList.jsx
// 무엇   : 한 줄 리뷰 목록(별점 + 내용)과 "찐 리뷰" 버튼
// 어디에 : 상세 라벨 안, 가격 그래프 아래. CareLabel.jsx 가 불러요
// 쓰는 법: "찐 리뷰"를 누르면 광고 리뷰(ad:true)가 숨고, 다시 누르면 보여요
// 담당   : 최재선 (처음 만든 사람: 이다빈)
// ---------------------------------------------------------
// React 기능 불러오기. useState 는 값을 기억하는 기능이에요
import { useState } from 'react'

// 받는 props
//   reviews : 리뷰 배열. 리뷰 하나는 { rating: 별점, content: 내용, ad: 광고면 true } 모양이에요
function ReviewList(props) {
  // 찐 리뷰만 볼지 기억하는 값. false 로 시작해서 처음에는 모든 리뷰가 보여요
  const [realOnly, setRealOnly] = useState(false)

  // 버튼을 누를 때마다 true 와 false 를 바꿔요 (! 는 반대로 바꾸는 기호)
  function toggleReal() { setRealOnly(!realOnly) }

  // filter() 로 보여줄 리뷰만 골라요
  // realOnly 가 false 면 전부, true 면 광고(ad:true) 리뷰만 빼요
  const shown = props.reviews.filter((review) => !realOnly || !review.ad)

  return (
    <div className="reviews">
      <div className="reviews-head">
        <h3>한 줄 리뷰</h3>
        {/* 켜졌을 때는 on 클래스를 더해 초록색으로 채워요. aria-pressed 는 눌린 상태인지 알려 줘요 */}
        <button type="button" className={realOnly ? 'real on' : 'real'} aria-pressed={realOnly} onClick={toggleReal}>
          찐 리뷰
        </button>
      </div>
      <ul>
        {/* 리뷰마다 별점과 내용을 나란히 보여요. */}
        {shown.map((review) => (
          <li key={review.content}>
            {/* 별점 개수만큼 ★ 를 반복해서 보여줘요 ('★'.repeat(3) → "★★★") */}
            <span className="stars" role="img" aria-label={`5점 만점에 ${review.rating}점`}>{'★'.repeat(review.rating)}</span>
            <span className="r-text">{review.content}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// CareLabel.jsx 에서 불러 쓸 수 있게 내보내요
export default ReviewList

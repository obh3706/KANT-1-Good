import { useState } from 'react'
export default function ReviewList({ reviews = [] }) {
  const [expanded, setExpanded] = useState(false)
  const shown = expanded ? reviews : reviews.slice(0, 3)
  return (
    <section className="reviews">
      <h3>한 줄 리뷰</h3>
      {shown.length ? <ul>{shown.map((review, i) => <li key={i}>{typeof review === 'string' ? review : `${'★'.repeat(review.rating || 0)} ${review.content}`}</li>)}</ul> : <p>리뷰가 없습니다.</p>}
      {reviews.length > 3 && <button type="button" onClick={() => setExpanded(!expanded)}>{expanded ? '접기' : '리뷰 더 보기'}</button>}
    </section>
  )
}

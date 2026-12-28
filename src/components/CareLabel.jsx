// 케어라벨의 앞면과 안쪽, 옷깃에 연결되는 끈 (담당: 최재선)
import { useRef, useState } from 'react'
import ProtectButton from './ProtectButton.jsx'
import PriceChart from './PriceChart.jsx'
import ReviewList from './ReviewList.jsx'
import DetailActions from './DetailActions.jsx'
import { PriceTag } from './ProductCard.jsx'
import stringChart from '../assets/images/string-chart.png'
import stringPhone from '../assets/images/string-phone.png'

export default function CareLabel({ item, closet, entering, onBack }) {
  const label = useRef(null)
  const [hover, setHover] = useState(-1)
  const locked = closet.isProtected(item.id)
  const toggleProtection = () => closet.toggleProtect(item.id)

  function remove() {
    closet.remove(item.id)
    onBack()
  }

  return (
    <section ref={label} className="care-label" aria-label="케어라벨">
      <div className="label-body">
        <div className="label-heading">
          <span className="hole" aria-hidden="true" />
          <div className="label-top">
            <span className="crumb">YERI <i>/</i> CARE LABEL</span>
            <ProtectButton item={item} locked={locked} onToggle={toggleProtection} />
          </div>
          <h1>{item.name}</h1>
        </div>

        <div className="label-hinge">
          {entering && (
            <div className="label-back" aria-hidden="true" data-locked={locked}>
              <PriceTag item={item} duplicate />
            </div>
          )}
          <div className="label-front">
            <div className="price-panel">
<p className="before"><del>{item.originalPrice.toLocaleString('ko-KR')}원</del><b>{item.discount}%↓</b></p>
<p className="price">
  {item.price.toLocaleString('ko-KR')}<small>원</small>
  <em>무료배송</em>
</p>
            </div>

            <div className="more">
              <div className="chart-panel">
                <div className="chart-box">
                  <h3 className="chart-head">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M3 20h18M5 16l5-5 4 3 6-7" />
                    </svg>
                    월별 가격 변화
                  </h3>
                  <PriceChart history={item.history} hover={hover} onShow={setHover} onLeave={() => setHover(-1)} />
                </div>
              </div>
              <div className="review-panel">
                <ReviewList reviews={item.reviews} />
                <DetailActions
                  selected={locked}
                  isProtected={locked}
                  onHold={() => { closet.hold(item.id); onBack() }}
                  onSelect={toggleProtection}
                  onRemove={remove}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 끈은 옷깃과 라벨 구멍을 잇습니다. */}
      <img src={stringChart} alt="" className="string string-chart show" />
      <img src={stringPhone} alt="" className="string-phone" />
    </section>
  )
}

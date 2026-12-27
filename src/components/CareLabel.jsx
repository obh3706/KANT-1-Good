// 상품명과 가격은 앞면에, 가격 추이와 리뷰는 안쪽 두 면에 표시합니다. (담당: 최재선)
import { useState } from 'react'
import ProtectButton from './ProtectButton.jsx'
import PriceChart from './PriceChart.jsx'
import ReviewList from './ReviewList.jsx'
import DetailActions from './DetailActions.jsx'
import { PriceTag } from './ProductCard.jsx'

export default function CareLabel({ item, closet, autoOpen, entering, onBack }) {
  const [expanded, setExpanded] = useState(autoOpen)
  const [hover, setHover] = useState(-1)
  const locked = closet.isProtected(item.id)

  function remove() {
    closet.remove(item.id)
    onBack()
  }

  return (
    <section className={expanded ? 'care-label' : 'care-label folded'} aria-label="케어라벨">
      <div className="label-heading">
        <span className="hole" aria-hidden="true" />
        <div className="label-top">
          <span className="crumb">YERI <i>/</i> CARE LABEL</span>
          <ProtectButton item={item} locked={locked} onToggle={() => closet.toggleProtect(item.id)} />
        </div>
        <h1>{item.name}</h1>
      </div>
      <div className="label-hinge">
        {/* 첫 장의 뒷면은 목록에서 누른 가격 택과 같습니다. */}
        {entering && (
          <div className="label-back" aria-hidden="true" data-locked={locked}>
            <PriceTag item={item} duplicate />
          </div>
        )}
        <div className="label-front">
          <div className="price-panel">
            <del>{item.originalPrice.toLocaleString('ko-KR')}원</del>
            <p className="price">
              {item.price.toLocaleString('ko-KR')}<small>원</small>
              <b>{item.discount}%↓</b><em>무료배송</em>
            </p>
          </div>
          <div id="label-more" className="label-more" inert={!expanded} aria-hidden={!expanded}>
            <div className="label-clip">
              <div className="label-panels">
                <div className="chart-box">
                  <PriceChart history={item.history} hover={hover} onShow={setHover} onLeave={() => setHover(-1)} />
                </div>
                <ReviewList reviews={item.reviews} />
              </div>
            </div>
          </div>
          <button type="button" className="pull" aria-expanded={expanded} aria-controls="label-more label-actions"
            onClick={() => setExpanded(value => !value)}>
            {expanded ? '라벨 접기' : '가격 추이와 리뷰 펼치기'}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="m5 9 7 7 7-7" />
            </svg>
          </button>
          <div id="label-actions" className="label-actions" inert={!expanded} aria-hidden={!expanded}>
            <div className="label-clip">
              <DetailActions
                selected={closet.selectedId === item.id}
                isProtected={locked}
                onHold={() => { closet.hold(item.id); onBack() }}
                onSelect={() => closet.select(item.id)}
                onRemove={remove}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// 케어라벨의 앞면과 안쪽, 옷깃에 연결되는 끈 (담당: 최재선)
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import ProtectButton from './ProtectButton.jsx'
import PriceChart from './PriceChart.jsx'
import ReviewList from './ReviewList.jsx'
import DetailActions from './DetailActions.jsx'
import { PriceTag } from './ProductCard.jsx'
import { togglePaper } from '../utils/productMotion.js'
import stringFold from '../assets/images/string-fold.png'
import stringChart from '../assets/images/string-chart.png'
import stringPhone from '../assets/images/string-phone.png'

export default function CareLabel({ item, closet, folded, setFolded, entering, onBack }) {
  const label = useRef(null)
  const [hover, setHover] = useState(-1)
  const locked = closet.isProtected(item.id)

  function toggle() {
    togglePaper(label.current, folded, () => flushSync(() => setFolded(!folded)))
  }

  function remove() {
    closet.remove(item.id)
    onBack()
  }

  return (
    <section ref={label} className={folded ? 'care-label folded' : 'care-label'} aria-label="케어라벨">
      <div className="label-body">
        <div className="label-heading">
          <span className="hole" aria-hidden="true" />
          <div className="label-top">
            <span className="crumb">YERI <i>/</i> CARE LABEL</span>
            <ProtectButton item={item} locked={locked} onToggle={() => closet.toggleProtect(item.id)} />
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
              <p className="before"><del>{item.originalPrice.toLocaleString('ko-KR')}원</del></p>
              <p className="price">
                {item.price.toLocaleString('ko-KR')}<small>원</small>
                <b>{item.discount}%↓</b><em>무료배송</em>
              </p>
            </div>

            {!folded && (
              <div className="more">
                <div className="chart-panel">
                  <button type="button" className="fold" onClick={toggle} aria-expanded="true">
                    라벨 접기
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true" className="flip">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  <div className="chart-box">
                    <h3 className="chart-head">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M3 20h18M5 16l5-5 4 3 6-7" />
                      </svg>
                      진짜 싼 거 맞아
                    </h3>
                    <PriceChart history={item.history} hover={hover} onShow={setHover} onLeave={() => setHover(-1)} />
                  </div>
                </div>
                <div className="review-panel">
                  <ReviewList reviews={item.reviews} />
                  <DetailActions
                    selected={closet.selectedId === item.id}
                    isProtected={locked}
                    onHold={() => { closet.hold(item.id); onBack() }}
                    onSelect={() => closet.select(item.id)}
                    onRemove={remove}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {folded && (
        <div className="fold-bar">
          <button type="button" className="pull" onClick={toggle} aria-expanded="false">
            라벨 꺼내기
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      )}

      {/* 끈은 접히는 종이 바깥에 두고, 옷깃과 라벨 구멍을 잇습니다. */}
      <img src={stringFold} alt="" className={folded ? 'string string-fold show' : 'string string-fold'} />
      <img src={stringChart} alt="" className={folded ? 'string string-chart' : 'string string-chart show'} />
      <img src={stringPhone} alt="" className="string-phone" />
    </section>
  )
}

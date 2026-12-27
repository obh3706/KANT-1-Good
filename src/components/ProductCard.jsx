import '../styles/ProductCard.css'
import ProtectButton from './ProtectButton.jsx'

export default function ProductCard({ item, locked, onToggle, onRemove, onOpen }) {
  return (
    <div className="product" data-id={item.id} data-locked={locked}>
      <button
        type="button"
        className="product-open"
        onClick={onOpen}
        aria-label={`${item.name} 상세 보기`}
        aria-describedby={`price-${item.id}`}
      >
        <img src={item.image} alt="" />
        <span className="hang-tag">
          <span className="ticket">
            <span className="name">{item.name}</span>
            <strong className="price" id={`price-${item.id}`}>{item.price.toLocaleString()}원</strong>
          </span>
          <svg className="tag-cord" viewBox="0 0 64 58" fill="none" aria-hidden="true">
            <path d="M62 56C44 51 5 53 6 26Q6 14 21 6C11 24 40 34 62 56" />
            <path d="M58 52L55 56M61 54L59 57" />
          </svg>
        </span>
      </button>

      <button className="remove" onClick={onRemove} disabled={locked}>제외</button>
      <ProtectButton item={item} locked={locked} onToggle={onToggle} />
    </div>
  )
}

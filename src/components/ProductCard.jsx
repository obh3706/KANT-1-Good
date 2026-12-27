import '../styles/ProductCard.css'
import ProtectButton from './ProtectButton.jsx'

export function PriceTag({ item, duplicate = false }) {
  return (
    <span className="hang-tag">
      <span className="ticket">
        <span className="name">{item.name}</span>
        <strong className="price" id={duplicate ? undefined : `price-${item.id}`}>{item.price.toLocaleString()}원</strong>
      </span>
      <svg className="tag-cord" viewBox="0 0 64 58" fill="none" aria-hidden="true">
        <path d="M62 56C44 51 5 53 6 26Q6 14 21 6C11 24 40 34 62 56" />
        <path d="M58 52L55 56M61 54L59 57" />
      </svg>
    </span>
  )
}

export default function ProductCard({ item, locked, onToggle, onRemove, onOpen, leaving }) {
  return (
    <div className="product" data-id={item.id} data-locked={locked} data-leaving={leaving || undefined}>
      <button
        type="button"
        className="product-open"
        onClick={onOpen}
        aria-label={`${item.name} 상세 보기`}
        aria-describedby={`price-${item.id}`}
      >
        <img src={item.image} alt="" />
        <PriceTag item={item} />
      </button>

      <button className="remove" onClick={onRemove} disabled={locked}>제외</button>
      <ProtectButton item={item} locked={locked} onToggle={onToggle} />
    </div>
  )
}

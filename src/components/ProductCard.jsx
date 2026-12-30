import '../styles/ProductCard.css'
import TagCord from './TagCord.jsx'
import ProtectButton from './ProtectButton.jsx'

export function PriceTag({ item, duplicate = false }) {
  return (
    <span className="hang-tag">
      <span className="ticket">
        <span className="name">{item.name}</span>
        <strong className="price" id={duplicate ? undefined : `price-${item.id}`}>{item.price.toLocaleString()}원</strong>
      </span>
      {!duplicate && <span className="ticket-hole" aria-hidden="true" />}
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
        <span className="card-photo">
          <img src={item.image} alt="" style={{
            '--photo-scale': item.card.scale,
            '--photo-x': item.card.offsetX,
            '--photo-y': item.card.offsetY,
          }} />
        </span>
        <PriceTag item={item} />
        <TagCord card />
      </button>

      <button className="remove" onClick={onRemove} disabled={locked}>제외</button>
      <ProtectButton item={item} locked={locked} onToggle={onToggle} />
    </div>
  )
}

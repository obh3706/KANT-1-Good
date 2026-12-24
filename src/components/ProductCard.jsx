import '../styles/ProductCard.css'
import ProtectButton from './ProtectButton.jsx'

export default function ProductCard({ item, locked, onToggle, onRemove, onOpen }) {
    return (
    <div className="product" data-id={item.id} data-locked={locked}>

      <button type="button" className="product-open" onClick={onOpen} aria-label={`${item.name} 상세 보기`}><img src={item.image} alt={item.name} /></button>

      <div className="ticket">
        <span className="name">{item.name}</span>
        <span className="price">
          <strong>{item.price.toLocaleString()}원</strong>
        </span>
      </div>

      <button className="remove" onClick={onRemove} disabled={locked}>제외</button>
      <ProtectButton item={item} locked={locked} onToggle={onToggle} />
    </div>
  )
}
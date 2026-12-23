import '../styles/ProductCard.css'
import ProtectButton from './ProtectButton.jsx'

export default function ProductCard({ item, locked, onToggle, onRemove }) {
    return (
    <div className="product" data-id={item.id} data-locked={locked}>

      <img src={item.image} alt={item.name} />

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
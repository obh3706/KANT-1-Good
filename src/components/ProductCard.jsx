import '../styles/ProductCard.css'

export default function ProductCard({ item, onRemove }) {
  return (
    <div className="product">

      <img src={item.image} alt={item.name} />

      <div className="ticket">
        <span className="name">{item.name}</span>
        <span className="price">
          <strong>{item.price.toLocaleString()}원</strong>
        </span>
      </div>

      <button onClick={onRemove}>제외</button>

    </div>
  )
}
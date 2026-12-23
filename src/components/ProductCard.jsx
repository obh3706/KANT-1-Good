import '../styles/ProductCard.css'

export default function ProductCard({item}) {
  return (
    <div className='product'>
        
        <img src={item.image} alt={item.name} />

        <div className="ticket">
            <span className="name">{item.name}</span>
            <span className="price"><strong>{item.price.toLocaleString()}원</strong></span>
        </div>
    </div>
  )
}

import React from 'react'

export default function ProductCard({item}) {
  return (
    <div className='product'>
        
        <img src={item.image} alt={item.name} />

        <div className="ticket">
            <span className="name">{item.name}</span>
            <strong>가격 {item.price.toLocaleString()}원</strong>
        </div>
    </div>
  )
}

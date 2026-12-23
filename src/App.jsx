import { useState } from 'react'
import './App.css'
import ProductCard from './components/ProductCard.jsx'
import ClosetBar from './components/ClosetBar.jsx'
import { items } from './data/items.js'

function App() {
  const [remaining, setRemaining] = useState(items)
  const excluded = items.filter(item => !remaining.includes(item))

  function restoretem(target) {
    const next = items.filter(item => item === target || remaining.includes(item))
    setRemaining(next)
  }

  function removeItem(id) {
    const next = remaining.filter(item => item.id !== id)
    setRemaining(next)
  }

  return (
    <div>
      <ClosetBar
        remaining={remaining.length}
        excluded={excluded}
        onRestore={restoretem}
      />

      <div className="products">
        {remaining.map(item => (
          <ProductCard
            key={item.id}
            item={item}
            onRemove={() => removeItem(item.id)}
          />
        ))}
      </div>
    </div>
  )
}

export default App
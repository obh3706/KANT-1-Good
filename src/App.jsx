import './App.css'
import ProductCard from './components/ProductCard.jsx'
import { items } from './data/items.js'

function App() {
  return (

    <div className="products">

      {items.map((item) => (
        <ProductCard key={item.id} item={item} />
      ))}

    </div>


  )
}

export default App
import './styles/App.css'
import { Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import Home from './pages/Home.jsx'
import ListPage from './pages/ListPage.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'

function SearchResults() {
  const [params] = useSearchParams()
  const keyword = params.get('keyword') || ''
  return <div className="search-page"><ListPage key={keyword} initialQuery={keyword} fromSearch /></div>
}

function App() {
  const location = useLocation()
  return (
    <>
    <Header />
      <Routes>
        <Route path="/" element={<Home key={location.key} />} />
        <Route path="/search" element={<SearchResults />} />
      </Routes>
      <Footer />
    </>
  )
}

export default App

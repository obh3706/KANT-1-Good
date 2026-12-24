import './styles/App.css'
import { Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import Home from './pages/Home.jsx'
import ListPage from './pages/ListPage.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'

function SearchResults() {
  const [params] = useSearchParams()
  const keyword = params.get('keyword') || ''
  return <div className="search-page list-page"><ListPage key={keyword} initialQuery={keyword} /></div>
}

function App() {
  const location = useLocation()
  return (
    <>
    <Header />
      <Routes>
        <Route path="/" element={<Home key={location.key} />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/list" element={<div className="search-page list-page"><ListPage /></div>} />  {/* 수정됨: 상품 화면 */}
      </Routes>
      {location.pathname !== '/' && <Footer />}  {/* 수정됨: 홈은 Home.jsx 안의 Footer 사용 */}
    </>
  )
}

export default App

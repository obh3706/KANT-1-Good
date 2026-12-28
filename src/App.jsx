import { useEffect, useRef, useState } from 'react'
import './styles/App.css'
import { Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Home from './pages/Home.jsx'
import ListPage from './pages/ListPage.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import OceanBackground from './components/OceanBackground.jsx'

function SearchResults({ onListMenuChange }) {
  const [params] = useSearchParams()
  const keyword = params.get('keyword') || ''
  return (
    <div className="search-page list-page">
      <ListPage key={keyword} initialQuery={keyword} onListMenuChange={onListMenuChange} />
    </div>
  )
}

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const isMain = location.pathname === '/'
  const [listMenu, setListMenu] = useState(null)
  const pageReady = useRef(null)

  // 새 화면이 실제로 렌더링된 뒤에 전환을 시작합니다.
  useEffect(() => {
    pageReady.current?.()
    pageReady.current = null
  }, [location.key])

  function navigateWithTransition(to) {
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return navigate(to)
    }

    document.startViewTransition(() => new Promise(resolve => {
      pageReady.current = resolve
      navigate(to)
    }))
  }

  function handleLinkClick(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    navigateWithTransition(event.currentTarget.pathname)
  }

  function handleSearch(keyword) {
    navigateWithTransition(`/search?keyword=${encodeURIComponent(keyword)}`)
  }

  return (
    <>
      <OceanBackground isMain={isMain} isDetail={Boolean(listMenu?.onBack && !listMenu.returnDuration)}
        offset={listMenu?.oceanOffset} returnDuration={listMenu?.returnDuration} />
      <Header
        isMain={isMain}
        listMenu={listMenu}
        onHomeClick={isMain ? undefined : handleLinkClick}
      />
      <Routes>
        <Route path="/" element={<Home key={location.key} onListClick={handleLinkClick} onSearch={handleSearch} />} />
        <Route path="/search" element={<SearchResults onListMenuChange={setListMenu} />} />
        <Route path="/list" element={
          <div className="search-page list-page">
            <ListPage onListMenuChange={setListMenu} />
          </div>
        } />
      </Routes>
      {!isMain && <Footer />}  {/* 수정됨: 홈은 Home.jsx 안의 Footer 사용 */}
    </>
  )
}

export default App

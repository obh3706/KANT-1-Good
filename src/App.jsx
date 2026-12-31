import { useEffect, useRef, useState } from 'react'
import './styles/App.css'
import { Outlet, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { items } from './data/items.js' // 수정됨
import Home from './pages/Home.jsx'
import ListPage from './pages/ListPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import OceanBackground from './components/OceanBackground.jsx'

function SearchResults({ onListMenuChange, closetState }) {
  const [params] = useSearchParams()
  const keyword = params.get('keyword') || ''
  return (
    <div className="search-page list-page">
      <ListPage key={keyword} initialQuery={keyword} onListMenuChange={onListMenuChange} {...closetState} />
    </div>
  )
}

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const isMain = location.pathname === '/'
  const [listMenu, setListMenu] = useState(null)
  const pageReady = useRef(null)

  // 수정됨: 제외·보호 기록은 화면을 옮겨도 사라지지 않게 App 에 저장해요
  const [remaining, setRemaining] = useState(items)
  const [locked, setLocked] = useState([])
  const closetState = { remaining, setRemaining, locked, setLocked }

  // 검색어를 옮기는 동작은 유지하고 이미지와 링크 등의 기본 드래그를 막습니다.
  useEffect(() => {
    function preventDrag(event) {
      if (event.target instanceof Element && event.target.matches('.search-box input')) return
      event.preventDefault()
    }

    document.addEventListener('dragstart', preventDrag)
    return () => document.removeEventListener('dragstart', preventDrag)
  }, [])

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
    navigateWithTransition(keyword ? `/search?keyword=${encodeURIComponent(keyword)}` : '/list')
  }

  const layout = (
    <>
      <OceanBackground isMain={isMain} isDetail={Boolean(listMenu?.onBack && !listMenu.returnDuration)}
        offset={listMenu?.oceanOffset} returnDuration={listMenu?.returnDuration} />
      <Header
        isMain={isMain}
        listMenu={listMenu}
        onHomeClick={isMain ? undefined : handleLinkClick}
      />
      <Outlet />
      {!isMain && <Footer />}  {/* 홈은 Home.jsx 안의 Footer 사용 */}
    </>
  )

  return (
    <Routes>
      <Route element={layout}>
        <Route path="/" element={<Home key={location.key} onListClick={handleLinkClick} onSearch={handleSearch} />} />
        <Route path="/search" element={<SearchResults onListMenuChange={setListMenu} closetState={closetState} />} />
        <Route path="/list" element={
          <div className="search-page list-page">
            <ListPage onListMenuChange={setListMenu} {...closetState} />
          </div>
        } />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App

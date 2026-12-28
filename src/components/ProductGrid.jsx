// [ProductGrid] 옷 카드들을 늘어놓는 '진열대'

import { Undo2 } from 'lucide-react';          // ↶ 아이콘
import ProductCard from './ProductCard.jsx';   // 옷 한 벌 카드
import '../styles/ProductGrid.css';            // 꾸미기

// { } 안은 부모(ListPage)가 건네주는 것들
export function ProductGrid({ closet, openDrawer, onOpen, leaving, returning, activeId }) {
  // 보여줄 옷, 검색어, 검색에 맞는 옷이 있는지 꺼내기
  const { visible, query, hasMatches } = closet;

  // 1) 보여줄 옷이 0벌이면 안내 화면만 보여주고 끝
  if (!visible.length)
    return (
      <main className="empty">
        {/* 다 제외했는지, 검색 결과가 없는지에 따라 다른 글자 */}
        <h1>{hasMatches ? '남은 옷이 없어요.' : '검색한 옷을 찾지 못했어요.'}</h1>
        {/* 다 제외한 경우에만 복원 버튼 */}
        {hasMatches && (
          <button onClick={openDrawer}>
            <Undo2 size={18} />
            제외한 옷 복원하기
          </button>
        )}
      </main>
    );

  // 2) 화면 전환용 스위치
  const moving = Boolean(leaving || returning)   // 상세로 가거나 돌아오는 중?
  const hidden = Boolean(activeId && !moving)    // 상세에 도착했으면 목록 숨기기

  // 3) 옷 목록 화면
  return (
    <main hidden={hidden} className={hidden ? undefined : 'results'} inert={moving}
      data-returning={returning ? '' : undefined}
      style={returning ? { animationDuration: returning.duration + 'ms' } : leaving?.grid}>
      {/* 제목 */}
      <div className="toolbar">
        <h1>{query ? `‘${query}’ 검색 결과` : '어떤 옷을 남길까요?'}</h1>
      </div>
      {/* 카드를 놓는 판 */}
      <div className="board" data-count={visible.length}>
        {/* 옷을 하나씩 꺼내 카드로 만들기 */}
        {visible.map((item) => (
          <ProductCard
            key={item.id}                                      // 번호표
            item={item}                                        // 옷 정보
            leaving={moving && activeId === item.id}           // 지금 이동 중인 옷?
            locked={closet.locked.includes(item.id)}           // 잠근 옷?
            onToggle={() => closet.toggleLock(item.id)}        // 자물쇠 누르면
            onRemove={() => closet.remove(item.id)}            // 제외 누르면
            onOpen={event => onOpen(item.id, event.currentTarget)}  // 옷 누르면
          />
        ))}
      </div>
    </main>
  );
}

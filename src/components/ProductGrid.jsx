import { Undo2 } from 'lucide-react';
// 옷 한 벌을 카드 모양으로 보여주는 컴포넌트를 가져옵니다. './'는 같은 폴더라는 뜻입니다.
import ProductCard from './ProductCard.jsx';
// ProductGrid 전용 스타일을 가져옵니다.
import '../styles/ProductGrid.css';

// ProductGrid 컴포넌트를 만들고, export로 다른 파일에서 쓸 수 있게 합니다.
// { closet, search, openDrawer }는 부모에게서 받는 값(props)입니다.
//   closet: 옷 목록과 관련 상태를 묶은 객체
//   search: 검색을 실행하는 함수
//   openDrawer: 복원용 서랍 창을 여는 함수
export function ProductGrid({ closet, search, openDrawer, onOpen, leaving, returning, activeId }) {
  // closet 객체에서 필요한 값만 꺼내 씁니다. (구조 분해 할당)
  //   visible: 화면에 보여줄 옷 배열
  //   query: 사용자가 입력한 검색어
  //   hasMatches: 검색에 맞는 옷이 있었는지 여부
  //   showPrice: 가격 흐름을 펼쳤는지 여부 (true/false)
  //   setShowPrice: showPrice 값을 바꾸는 함수
  const { visible, query, hasMatches } = closet;

  // "전체 보기" 버튼은 두 군데에서 쓰이므로 변수에 한 번만 만들어 둡니다.
  const all = (
    // 클릭하면 빈 문자열('')로 검색해서 검색어를 지웁니다.
    // () => 로 감싼 이유: 화면을 그릴 때가 아니라 클릭할 때 실행하기 위해서입니다.
    <button className="all-items" onClick={() => search('')}>
      전체 보기
    </button>
  );

  // 보여줄 옷이 하나도 없으면(배열 길이가 0이면) 아래의 안내 화면을 돌려줍니다.
  // !0은 true이기 때문입니다. return하면 함수가 끝나서 아래 코드는 실행되지 않습니다.
  if (!visible.length)
    return (
      // className은 HTML의 class와 같습니다. CSS를 적용할 때 씁니다.
      <main className="empty">
        {/* 삼항 연산자 (조건 ? 참일 때 : 거짓일 때)로 안내 문구를 고릅니다. */}
        <h1>{hasMatches ? '남은 옷이 없어요.' : '검색한 옷을 찾지 못했어요.'}</h1>
        {/* && 는 왼쪽이 참일 때만 오른쪽을 보여줍니다. */}
        {hasMatches && (
          // 클릭하면 서랍 창을 열어 제외한 옷을 되돌릴 수 있게 합니다.
          <button onClick={openDrawer}>
            {/* 되돌리기 아이콘, 크기 18 */}
            <Undo2 size={18} />
            제외한 옷 복원하기
          </button>
        )}
        {/* 검색어가 있을 때만 "전체 보기" 버튼을 보여줍니다. */}
        {query && all}
      </main>
    );

  // 여기까지 왔다면 보여줄 옷이 있다는 뜻입니다.
  // 상세 전환이 끝나면 목록을 숨기되 복귀할 때 쓸 옷 사진은 유지합니다.
  const moving = Boolean(leaving || returning)
  const hidden = Boolean(activeId && !moving)
  return (
    <main hidden={hidden} className={hidden ? undefined : 'results'} inert={moving}
      data-returning={returning ? '' : undefined}
      style={returning ? { animationDuration: returning.duration + 'ms' } : leaving?.grid}>
      {/* 제목과 버튼이 있는 상단 도구 막대 */}
      <div className="toolbar">
        <h1>{query ? `‘${query}’ 검색 결과` : '어떤 옷을 남길까요?'}</h1>
        {/* 목록이 걸러진 상태일 때만 "전체 보기" 버튼을 보여줍니다. */}
        {closet.narrowed && all}
      </div>
      {/* 카드를 늘어놓는 판. data-count에 옷 개수를 담아 CSS에서 활용할 수 있습니다. */}
      <div className="board" data-count={visible.length}>
        {/* map은 배열의 옷을 하나씩 꺼내 카드로 바꿉니다. */}
        {visible.map((item) => (
          // key는 React가 카드들을 구분하는 고유 번호입니다.
          // item(옷 정보)과 제외 버튼이 실행할 함수를 카드에 전달합니다.
          <ProductCard
            key={item.id}
            item={item}
            leaving={moving && activeId === item.id}
            locked={closet.locked.includes(item.id)}
            onToggle={() => closet.toggleLock(item.id)}
            onRemove={() => closet.remove(item.id)}
            onOpen={event => onOpen(item.id, event.currentTarget)}
          />
        ))}
      </div>
    </main>
  );
}

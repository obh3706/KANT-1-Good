// 필요한 도구 가져오기
import React, { useEffect, useRef } from 'react';
import { Undo2, X } from 'lucide-react';     // 아이콘 (되돌리기, X)
import '../styles/RestoreList.css';           // 수정됨: 팝업 모양

// 부모에게 3가지를 받는다
// closet: 옷 정보,  close: 팝업 닫는 함수,  restore: 옷 되돌리는 함수
export function RestoreList({ closet, close, restore }) {

  // 아래 <dialog>(팝업)를 가리키는 이름표
  const dialog = useRef(null);

  // 이 컴포넌트가 화면에 나타나면 실행
  useEffect(() => {
    const el = dialog.current;  // 실제 팝업을 찾아서
    el.showModal();             // 연다
    return () => el.close();    // 화면에서 사라질 때 닫는다
  }, []);                       // []: 처음 나타날 때만 실행

  return (
    <dialog
      className="excluded"               // CSS에서 쓸 이름
      ref={dialog}                       // 위에서 만든 이름표 붙이기
      onCancel={close}                   // ESC 키를 누르면 닫기
      aria-labelledby="restore-heading"  // 화면 낭독기에 팝업 제목 알려주기
      onClick={(e) => {
        // 내용이 아닌 바깥 배경을 누르면 닫기
        if (e.target === dialog.current) close();
      }}
    >
      <div>
        <header>
          <h2 id="restore-heading">
            {/* length: 제외한 옷의 개수 */}
            제외한 옷 <b>{closet.removed.length}벌</b>
          </h2>
          {/* X 버튼: 누르면 닫기 */}
          <button onClick={close} aria-label="닫기">
            <X size={22} />
          </button>
        </header>

        {/* 제외한 옷이 0개면 안내 문구 보여주기 */}
        {closet.removed.length === 0 && <p>아직 제외한 옷이 없어요.</p>}

        {/* 제외한 옷을 하나씩 꺼내서 화면에 그리기. p = 옷 한 벌 */}
        {closet.removed.map((p) => (
          <div className="restore" key={p.id}>
            <img src={p.image} alt="" />   {/* 수정됨: 옷 사진 */}
            <div>
              {p.name}     {/* 옷 이름 */}
              {/* 가격에 쉼표 넣기: 39000 → 39,000 */}
              <strong>{p.price.toLocaleString('ko-KR')}원</strong>
            </div>
            {/* 누르면 이 옷을 되돌리기 */}
            <button data-restore={p.id} onClick={() => restore(p.id)}>
              <Undo2 size={16} />
              복원
            </button>
          </div>
        ))}
      </div>
    </dialog>
  );
}
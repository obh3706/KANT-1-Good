// [RestoreList] 제외한 옷을 되살리는 '팝업 창'

import  { useEffect, useRef } from 'react';
import { Undo2, X } from 'lucide-react';   // ↶, X 아이콘
import '../styles/RestoreList.css';        // 꾸미기

// closet: 제외한 옷 목록, close: 팝업 닫기, restore: 옷 되살리기
export function RestoreList({ closet, close, restore }) {

  // 팝업을 가리키는 손가락
  const dialog = useRef(null);

  // 처음 나타나면 팝업 열고, 사라질 때 닫기
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);

  return (
    <dialog
      className="excluded"
      ref={dialog}                       // 위의 손가락을 여기에 연결
      onCancel={close}                   // ESC 누르면 닫기
      aria-labelledby="restore-heading"  // 팝업 제목 알려주기
      onClick={(e) => {
        // 팝업 바깥(어두운 곳)을 누르면 닫기
        if (e.target === dialog.current) close();
      }}
    >
      <div>
        {/* 윗부분: 제목과 X 버튼 */}
        <header>
          <h2 id="restore-heading">
            제외한 옷 <b>{closet.removed.length}벌</b>
          </h2>
          <button onClick={close} aria-label="닫기">
            <X size={22} />
          </button>
        </header>

        {/* 제외한 옷이 없을 때 */}
        {closet.removed.length === 0 && <p>아직 제외한 옷이 없어요.</p>}

        {/* 제외한 옷을 한 벌씩(p) 보여주기 */}
        {closet.removed.map((p) => (
          <div className="restore" key={p.id}>
            <img src={p.image} alt="" />
            <div>
              {p.name}
              {/* 39000 → 39,000 */}
              <strong>{p.price.toLocaleString('ko-KR')}원</strong>
            </div>
            {/* 누르면 이 옷 되살리기 */}
            <button  onClick={() => restore(p.id)}>
              <Undo2 size={16} />
              복원
            </button>
          </div>
        ))}
      </div>
    </dialog>
  );
}

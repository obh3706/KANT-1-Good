import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import "../styles/Header.css";
import 소리파일 from "../assets/audio/audio.mp3";

function ExcludedNotice({ onDismiss }) {
  const message = (
    <>
      <Check size={19} strokeWidth={3} aria-hidden="true" />
      <span><strong>‘제외한 옷’</strong>으로 옮겼어요</span>
    </>
  );

  return (
    <>
      <span className="excluded-notice" onAnimationEnd={onDismiss}>{message}</span>
      {/* 모바일 헤더의 배경 블러와 무관하게 화면 하단에 고정하고, 안내는 한 번만 읽어요. */}
      {createPortal(
        <span className="excluded-toast" aria-hidden="true">{message}</span>,
        document.body
      )}
    </>
  );
}

export default function Header({ isMain, listMenu, onHomeClick }) {
  const menu = isMain ? null : listMenu;

  // 바다 소리 재생 상태
  const [소리재생, 소리재생변경] = useState(false);

  // 사용 가이드 표시 상태
  const [가이드, 가이드변경] = useState(false);

  // 오디오 태그를 직접 참조
  const 오디오 = useRef(null);

  // 바다 소리 켜기 / 끄기
  async function 소리변경() {
    if (소리재생) {
      // 오디오 일시정지
      오디오.current.pause();
      소리재생변경(false);
    } else {
      try {
        // 오디오 재생
        await 오디오.current.play();
        소리재생변경(true);
      } catch (error) {
        // 재생 실패 시 오류 확인
        console.log("오디오 재생 오류:", error);
        소리재생변경(false);
      }
    }
  }

  return (
    <header className="header">
      <div className="header-start">
        <Link to="/" className="header-logo" onClick={onHomeClick}>
          YERI
        </Link>
        {menu?.onBack && (
          <button type="button" className="header-back" onClick={menu.onBack}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M19 12H5m6-6-6 6 6 6" />
            </svg>
            목록으로
          </button>
        )}
      </div>

      {/* 오른쪽 메뉴 */}
      <div className="header-menu">
        {/* 사용 가이드 버튼 */}
        {isMain && (<button
          type="button"
          className="guide-button"
          onClick={() => 가이드변경(!가이드)}
          aria-expanded={가이드}
        >
          {/* 물음표 아이콘 */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M9 9a3 3 0 1 1 5 2.2c-1.5 1-2 1.8-2 3" />
            <circle cx="12" cy="17.5" r="0.7" />
          </svg>

          <span>사용 가이드</span>
        </button>)}
        {menu && (
          <div className="header-closet">
            <span>남은 옷 <b className="mint">{menu.remainingCount}벌</b></span>
            <i className="sep" aria-hidden="true" />
            <div className="excluded-menu">
              <button type="button" onClick={menu.open} aria-haspopup="dialog">
                제외한 옷 <b>{menu.count}벌</b>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <div role="status" aria-atomic="true">
                {/* 연달아 덜어내면 마지막 옷을 기준으로 표시 시간을 다시 시작해요. */}
                {menu.removedId != null && (
                  <ExcludedNotice key={menu.removedId} onDismiss={menu.dismissNotice} />
                )}
              </div>
            </div>
          </div>
        )}

        {/* 세로 구분선 */}
        <div className="header-divider"></div>

        {/* 바다 소리 버튼 */}
        <button
          type="button"
          className="sound-button"
          aria-label="바다 소리"
          onClick={소리변경}
          aria-pressed={소리재생}
        >
          {/* 음파 아이콘: 세로 막대 5개 */}
          <div className={`sound-wave ${소리재생 ? "on" : ""}`}>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>

          <span>바다 소리</span>

          {/* ON / OFF 토글 스위치 */}
          <div className={`sound-switch ${소리재생 ? "on" : ""}`}>
            <div className="switch-circle"></div>
          </div>
        </button>
      </div>

      {/* =========================
                바다 소리 오디오 주소 연결
            ========================= */}

      {/* 아래 src에 오디오 주소를 넣으세요 */}
      <audio ref={오디오} src={소리파일} loop preload="none" />

      {/* 사용 가이드 조건부 렌더링 */}
      {isMain && 가이드 && (
        <div className="guide-panel">
          <h3>사용 가이드</h3>

          <p>원하는 옷을 검색해 보세요.</p>

          <p>마음에 들지 않는 옷은 덜어내고, 원하는 옷만 비교해 보세요.</p>

          <button type="button" onClick={() => 가이드변경(false)}>
            닫기
          </button>
        </div>
      )}
    </header>
  );
}

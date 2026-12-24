import Footer from "../components/Footer.jsx";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom"; // 수정됨
import "../styles/Home.css";
import { items } from "../data/items.js";

export default function Home() {
    // 검색어 저장 및 변경
    const [검색어, 검색어변경] = useState("");

    // 페이지 이동 기능
    const navigate = useNavigate();

    // 수정됨: 옷 사진을 미리 불러와서, 넘어갈 때 버벅이지 않게 해요
    useEffect(() => {
        items.forEach((item) => {
            const 사진 = new Image();
            사진.src = item.image;
            사진.decode().catch(() => {});
        });
    }, []);

    // 수정됨: 전체 상품 화면으로 부드럽게 넘어가기
    function 상품화면가기(e) {

        // 이 기능을 지원하지 않는 브라우저는 그냥 바로 이동
        if (!document.startViewTransition) return;

        e.preventDefault();
        document.startViewTransition(() => {
            navigate("/list");
            // 새 화면이 그려질 시간을 잠깐 기다려요
            return new Promise((끝) => setTimeout(끝, 30));
        });
    }

    // 검색하기 함수
    function 검색하기(e) {

        // 기본 새로고침 방지
        e.preventDefault();

        // 검색어가 비어 있지 않으면 검색 페이지로 이동
        if (검색어.trim() !== "") {
            navigate(`/search?keyword=${encodeURIComponent(검색어)}`);
        }
    }

    return (
        <div className="home">  {/* 수정됨 */}

            {/* 메인 제목 및 검색 영역 */}
            <div className="main-content">

                {/* 메인 제목 */}
                <h1>
                    덜어낼수록,<br />
                    비교는 쉬워져요.
                </h1>

                {/* 설명 문구 */}
                <p>
                가격의 흐름을 보고, 마음에 드는 옷만 남겨보세요.
                </p>

                {/* 검색창 */}
                <form className="search-box" onSubmit={검색하기}>

                    {/* 검색어 입력 */}
                    <input
                        type="text"
                        placeholder=""
                        value={검색어}
                        onChange={(e) => 검색어변경(e.target.value)}
                    />

                    {/* 돋보기 검색 버튼 */}
                    <button type="submit" aria-label="검색">
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            {/* 돋보기 원형 */}
                            <circle cx="10" cy="10" r="6" />

                            {/* 돋보기 손잡이 */}
                            <line x1="15" y1="15" x2="21" y2="21" />
                        </svg>
                    </button>

                </form>

            </div>

            {/* 고래 외곽선에 맞춘 투명한 호버 영역 */}
            <div className="whale-area"></div>

            {/* 고래에 마우스를 올리면 나타나는 설명 */}
            <div className="whale-description">

                <p>
                    수염고래는 먹이와 바닷물을 함께 머금어요.<br />
                    촘촘한 수염판 사이로 물을 밀어내면<br />
                    작은 물고기와 크릴이 입안에 남아요.
                </p>

                <br />

                <p>
                    예리에서는 내 기준에 맞지 않는 옷을 덜어내고<br />
                    마음에 든 옷만 나란히 비교해 보세요.
                </p>

            </div>

            {/* 상품 화면으로 가기 (수정됨: 화면 가운데 아래로 옮김) */}
            <Link to="/list" className="list-link" onClick={상품화면가기}>
                <span>전체 상품 보기</span>  {/* 수정됨: V 위에 글자 */}
                {/* 수정됨: 글자 대신 넓은 V 모양 */}
                <svg width="80" height="28" viewBox="0 0 80 28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 5 L40 23 L76 5" />
                </svg>
            </Link>

            <Footer />  {/* 수정됨 */}
        </div>
    );
}
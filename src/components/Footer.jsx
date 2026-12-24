import "../styles/Footer.css";

export default function Footer() {
    return (
        <footer className="footer">

            {/* 왼쪽 저작권 표시 */}
            <span>© 2026 YERI</span>

            {/* 오른쪽 상품 및 가격 안내 버튼 */}
            <button
                type="button"
                className="price-guide"
            >
                상품·가격 안내
            </button>

        </footer>
    );
}
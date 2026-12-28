import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import whale from '../assets/images/404/whale-lunge.png';
import water from '../assets/images/404/undertow.png';
import '../styles/NotFoundPage.css';

// 404 양옆 물방울의 가로 위치, 세로 위치, 상대 지름.
const bubbles = [
  [4, 78, 34], [7, 71, 13], [6, 58, 8], [9, 52, 20], [8, 42, 5],
  [17, 18, 11], [19, 9, 20], [17, -2, 6], [20, -6, 7],
  [15, 113, 8], [17, 124, 18], [20, 117, 5],
  [86, 97, 25], [89, 107, 8], [88, 113, 14], [92, 121, 6],
  [94, 39, 9], [96, 26, 38], [93, 17, 14], [95, 9, 5],
  [81, -5, 9], [79, -10, 16], [78, -17, 5],
];

// 각 숫자의 획을 따라 다른 자리에서 금이 갈라진다. 글꼴과 크기는 처음 404와 같다.
const cracks = [
  // 왼쪽 4의 사선과 가로획이 맞닿는 부분
  `M16 144 36 149 43 158 53 156 63 165 82 166 67 174 53 160 41 163 33 154 23 157 15 153Z
   M43 161 47 175 43 183 55 202 40 184 44 176 39 162Z
   M133 36 128 53 121 57 124 69 115 84 122 68 118 56 124 51 121 40Z`,
  // 0의 위쪽 테두리와 왼쪽 아래
  `M154 52 150 74 139 78 140 89 117 108 135 87 134 75 145 71 144 64 147 49Z
   M150 74 157 81 165 80 179 98 164 83 156 84 148 75Z
   M32 235 45 222 50 209 61 211 77 192 64 215 53 213 49 225 47 238Z
   M51 209 40 202 39 193 43 201 55 210Z`,
  // 오른쪽 4의 세로획을 가로지르는 균열
  `M105 127 124 146 122 157 137 165 149 162 164 179 178 173 197 182
   194 194 179 181 163 184 148 166 137 170 118 160 120 148 106 141Z
   M138 169 135 180 123 186 122 199 106 212 119 197 120 184 132 178 134 169Z
   M146 162 151 147 145 137 166 113 149 137 153 147 150 163Z
   M40 111 59 119 63 128 83 130 62 132 55 122 42 122Z`,
].map(path => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 294" preserveAspectRatio="none">
    <path fill-rule="evenodd" d="M0 0H200V294H0Z ${path}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
});

// 입 양쪽의 물살과 닫히는 입에서 튀는 기포는 크기와 속도를 달리한다.
const spray = Array.from({ length: 76 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  const reach = (i * 37 % 73) / 73;
  const angle = (i * 61 % 101) / 101;
  const early = i < 22;
  return {
    left: (50 + side * (early ? 48 : 13 * angle)) + '%',
    top: (early ? 59 : 14) + 31 * reach + '%',
    '--x': side * (.08 + reach * .78),
    '--y': angle * .88 - .62,
    '--diameter': 4 + (i % 9 === 0 ? 31 : i * 13 % 16),
    animationDelay: (early ? 2.19 : 2.47) + angle * .18 + 's',
    animationDuration: 1.05 + .92 * reach + 's',
  };
});

export default function NotFoundPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = '404 · 페이지를 찾을 수 없어요 · YERI';
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <main className="depth" lang="ko">
      <h1 className="depth-type" aria-label="404">
        <span className="water-bubbles" aria-hidden="true">
          {bubbles.map(([x, y, size], i) => (
            <i key={i} style={{ left: x + '%', top: y + '%', '--diameter': size, animationDelay: -i * 2.3 + 's' }} />
          ))}
        </span>
        <span className="depth-digits">404</span>
        <span className="swim-track" aria-hidden="true">
          {['body', 'jaw'].map(part => (
            <img key={part} className={'humpback ' + part} src={whale} alt="" draggable="false" />
          ))}
        </span>
        <span className="cracked-digits" aria-hidden="true">
          {cracks.map((mask, index) => (
            <span key={index} className="cracked-digit" style={{ '--index': index, '--cracks': mask }}>
              {'404'[index]}
            </span>
          ))}
        </span>
        <span className="breach" aria-hidden="true">
          {['wake', 'burst', 'backwash'].map(layer => (
            <img key={layer} className={layer} src={water} alt="" draggable="false" />
          ))}
          {spray.map((style, i) => <i key={i} style={style} />)}
        </span>
      </h1>
      <p className="depth-message">잠시 길을 잃었어요.</p>
      <Link className="depth-home" to="/" replace>
        <ArrowLeft size={20} aria-hidden="true" />홈으로 돌아가기
      </Link>
    </main>
  );
}

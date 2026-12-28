// YERI · 헤엄치는 고래 | Chrome DevTools
// 로그 한 건의 배경에서 SVG를 재생한다. 다른 로그를 지우거나 타이머를 만들지 않는다.
(() => {
  const caption = 'while (true) { whale.swim(); }';
  const motion = !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const ocean = '#041429';
  const cycle = 4.8;
  const round = x => Math.round(x * 100) / 100;

  // 한 주기의 자세를 보간한다. 끝 자세는 첫 자세와 같다.
  function animate(attributeName, duration, pose, type = '', steps = 24) {
    if (!motion) return '';
    const frames = Array.from({ length: steps + 1 }, (_, i) => pose(2 * Math.PI * i / steps));
    const tag = type ? 'animateTransform' : 'animate';
    const kind = type ? ' type="' + type + '"' : '';
    return '<' + tag + ' attributeName="' + attributeName + '"' + kind
      + ' dur="' + duration + 's" repeatCount="indefinite" values="' + frames.join(';') + '"/>';
  }

  function joint(type, duration, pose, content) {
    return '<g transform="' + type + '(' + pose(0) + ')">' +
      animate('transform', duration, pose, type) + content + '</g>';
  }

  // 몸통 뒤쪽에서 시작한 움직임이 꼬리자루를 거쳐 꼬리지느러미 끝까지 전해진다.
  function body(t) {
    const back = 1.9 * Math.sin(t - 0.12);
    const hip = 4 * Math.sin(t - 0.55);
    const tail = 9.8 * Math.sin(t - 1.13);
    const tip = 0.78 * tail + 3.7 * Math.sin(t - 1.65);
    const reach = 81 + 0.58 * tail;
    const pull = 2.5 * Math.sin(t - 1.13) ** 2;
    return [
      'M5 15 C5 10 13 9 22 10 Q35 11 49 14 Q57 15.5 65', 15 + back,
      'C70', 14.6 + back, 70, 12 + hip, 75, 13 + hip,
      'Q74', 14.6 + hip, 77, 15 + hip,
      'Q86', 15.2 + 0.75 * tail, 92 - pull, 13.5 + tail,
      'Q', reach + 4.5, 13.4 + tail, reach, 5.8 + 0.86 * tip,
      'Q', (reach + 94 - pull) / 2, 7 + tip, 94 - pull, 10.7 + tail,
      'Q', 99 - pull, 8.2 + tip, 107 - pull, 5.5 + tip,
      'Q', 103 - pull, 12.3 + tip, 96 - pull, 14.4 + tail,
      'C90', 19 + 0.93 * tail, 86, 23 + hip, 80, 27 + hip,
      'Q68', 37 + back, '51 37 Q32 37 21 29 L10 22 Q4 18 5 15 Z'
    ].map(v => typeof v === 'number' ? round(v) : v).join(' ');
  }

  const defs = `<defs>
    <path id="body" d="${body(0)}">${animate('d', cycle, body)}</path>
    <radialGradient id="sea" cx=".42" cy="-.1" r="1">
      <stop stop-color="#0a324a"/><stop offset=".78" stop-color="${ocean}"/>
    </radialGradient>
    <linearGradient id="mint" x1="0" x2="0" y1="0" y2="48" gradientUnits="userSpaceOnUse">
      <stop stop-color="#dcfffb"/><stop offset=".35" stop-color="#8affed"/>
      <stop offset=".68" stop-color="#38d2e3"/><stop offset="1" stop-color="#4b9de4"/>
    </linearGradient>
    <pattern id="grid" patternUnits="userSpaceOnUse" width="1.15" height="1.15">
      <circle cx=".575" cy=".575" r=".397" fill="white"/>
    </pattern>
    <mask id="dots" maskUnits="userSpaceOnUse" x="0" y="-10" width="110" height="72">
      <rect width="110" y="-10" height="72" fill="url(#grid)"/>
    </mask>
    <path id="spark" d="M0 -1.7V1.7M-1.7 0H1.7" stroke="#abfff7" stroke-width=".48" stroke-linecap="round"/>
  </defs>`;

  // 물결을 따라 떠가는 빛과 수면으로 올라가는 공기 방울
  function water() {
    const points = Array.from({ length: 36 }, (_, i) => {
      const x = (17 + 43 * i) % 132, y = 3 + ((29 * i + 7) % 75);
      return i % 9 === 0
        ? `<use href="#spark" x="${x}" y="${y}"/>`
        : `<circle cx="${x}" cy="${y}" r="${[.19,.33,.24,.43][i % 4]}" opacity="${[.5,.8,.4][i % 3]}"/>`;
    }).join('');
    const drift = motion ? '<animateTransform attributeName="transform" type="translate" values="0 0;132 0" dur="9.6s" repeatCount="indefinite"/>' : '';
    const bubbles = [[20,24,1.3], [15,24,.72], [21,26,.54], [92,78,1.1], [103,78,.65], [6,75,.78], [47,78,.5]];
    const trail = bubbles.map(([x,y,r], i) => {
      const duration = i < 3 ? 4.8 : 9.6;
      const start = -[1.4, 3.6, 2.4, 4, 2.6, 6, 2][i];
      const timing = `begin="${start}s" dur="${duration}s" repeatCount="indefinite"`;
      const rise = motion ? `<animateTransform attributeName="transform" type="translate"
        values="0 0;3 ${-y * .28};4 ${-y * .53};9 ${-y * .78};13 ${-y - 2}" ${timing}/>
        <animate attributeName="opacity" values="0;.8;.68;0" keyTimes="0;.14;.77;1" ${timing}/>` : '';
      return `<circle cx="${x}" cy="${motion ? y : y / 2 + i}" r="${r}">${rise}</circle>`;
    }).join('');
    return `<rect width="132" height="80" fill="url(#sea)"/>
      <g fill="#92def7" opacity=".78">${drift}<g id="specks">${points}</g><use href="#specks" x="-132"/></g>
      <g stroke="#8ae8fa" fill="none" stroke-width=".31">${trail}</g>`;
  }

  const farFin = joint('rotate', cycle, t => round(9 * Math.sin(t + 0.7)) + ' 36 31',
    '<path d="M32 29 Q37 45 47 46 L43 31 Z" fill="#2986b3" mask="url(#dots)"/>');
  const nearFin = joint('rotate', cycle, t => round(9.5 * Math.sin(t - 0.45)) + ' 48 27',
    `<path d="M46 26 Q54 22 62 30 C72 36 81 47 91 51 Q73 51 55 37 Q50 34 46 26Z"
      stroke="${ocean}" stroke-width="1.8" fill="url(#mint)" stroke-linejoin="round" paint-order="stroke"/>`);
  const whale = `${farFin}
    <use href="#body" fill="${ocean}"/>
    <g fill="url(#mint)" mask="url(#dots)"><use href="#body"/>
      <path fill="${ocean}" d="M6 16 Q10 14 16 16 C27 20 30 26 43 27 Q33 28 28 24 C20 19 11 16 5 18Z
        M8 19 C21 21 25 30 43 32 Q23 31 8 19 M13 23 Q23 30 40 35 Q23 32 13 23"/>
      <circle cx="36" cy="20" r="2.55" fill="${ocean}"/>${nearFin}
    </g>
    <circle cx="35.2" cy="19.2" r=".63" fill="#d8fffe"/>`;

  const pitch = joint('rotate', cycle, t => round(2.6 * Math.sin(t + 0.8)) + ' 41 23', whale);
  const glide = joint('translate', 2 * cycle, t => {
    const x = 11 + 6 * Math.cos(t) - 1.2 * Math.sin(4 * t);
    const y = 14.7 + 3.1 * Math.sin(t) + 1.2 * Math.sin(2 * t + .25);
    return round(x) + ' ' + round(y);
  }, pitch);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="396" height="240" viewBox="0 0 132 80">${defs}${water()}${glide}</svg>`;
  const url = 'data:image/svg+xml;base64,' + btoa(svg);
  function showWhale() {
    const label = 'font-weight:bold;color:#138f99;padding:4px 0';
    const picture = `font-size:0;padding:120px 198px;background:${ocean} url("${url}") center/contain no-repeat`;
    console.log('%c Y E R I   /   좋아요팀 \n%c\u200b%c\n%s', label, picture, label, caption);
  }
  showWhale();
})();

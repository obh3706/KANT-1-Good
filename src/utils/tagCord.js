function smoothStep(progress) {
  const t = Math.min(1, Math.max(0, progress))
  return t * t * (3 - 2 * t)
}

const mix = (a, b, t) => a + (b - a) * t

// 처음부터 열린 끈 하나입니다. 옷 안쪽의 여분은 렌더링하지 않고 사진이
// 경로를 가리도록 두면, 택이 멀어질 때 무늬 간격을 늘리지 않고 끈이 풀립니다.
export function cordPoints(frame, hole, photo, stacked, progress) {
  const x = hole.left + hole.width / 2 - frame.left
  const y = hole.top + hole.height / 2 - frame.top
  const neckX = photo.left + photo.width / 2 - frame.left
  const neckY = photo.top + photo.height * .3 - frame.top
  const w = x - neckX
  const h = y - neckY

  // 옷 밑단에 걸린 작은 택은 옷깃보다 왼쪽에 있을 수도 있습니다.
  // 구멍에서 위로 빠져나온 뒤 옷깃까지 올라가도록 세로로 휩니다.
  const bend = Math.min(22, photo.width * .09, Math.max(0, x * .7))
  const start = [
    [x, y], [x - bend * .5, y - h * .14], [x - bend, y - h * .23], [x - bend - w * .12, y - h * .35],
    [x - bend - w * .24, y - h * .47], [x - bend * .8 - w * .44, y - h * .57], [x - bend * .6 - w * .6, y - h * .68],
    [x - bend * .4 - w * .76, y - h * .79], [neckX + w * .08, neckY + h * .08], [neckX, neckY],
  ]
  if (progress <= 0) return start

  // 구멍과 옷깃은 실측 위치를 유지합니다. 가운데 곡선만 약 56ms 늦게
  // 따라오고 전환이 끝나기 전에 정지 상태와 같은 경로가 됩니다.
  const follow = smoothStep((progress - .05) / .75)
  const lag = smoothStep(progress / .75) - follow
  let end
  if (stacked) {
    // 세로 배치에서는 순번 오른쪽을 돌아가되 화면 밖으로 나가지 않습니다.
    const room = Math.max(0, frame.width - Math.max(x, neckX) - 8)
    const r = Math.min(photo.width * .53, room / 1.09)
    end = [
      [x, y], [x + r * .17, y - h * .14], [x + r * .61, y - h * .23], [x + r * .85, y - h * .39],
      [x + r * 1.09, y - h * .55], [neckX + r * 1.02, neckY + h * .28], [neckX + r * .88, neckY + h * .17],
      [neckX + r * .74, neckY + h * .06], [neckX + r * .38, neckY - h * .025], [neckX, neckY],
    ]
  } else {
    const lift = mix(Math.min(70, photo.height * .27), Math.abs(w) * .1, follow)
    const top = y - Math.min(Math.max(y - 8, 0), lift)
    const drop = neckY - top
    const crown = x - w * (.45 + lag * .2)
    end = [
      [x, y], [x - w * .04, top], [x - w * .19, top], [crown, top],
      [crown - w * .11, top], [neckX + w * .34, top + drop * .25], [neckX + w * .25, top + drop * .5],
      [neckX + w * .16, top + drop * .75], [neckX + w * .075, neckY], [neckX, neckY],
    ]
  }
  if (follow === 1) return end
  const points = end.map(([px, py], i) => [mix(start[i][0], px, follow), mix(start[i][1], py, follow)])
  if (!stacked) {
    // 가로 배치의 첫 두 곡선은 손잡이 길이가 달라집니다. 이음점의
    // 양쪽 손잡이를 한 직선에 두어 펼쳐지는 도중에도 꺾이지 않게 합니다.
    const ratio = mix(1, .11 / (.26 + lag * .2), follow)
    points[4] = points[3].map((v, axis) => v + (v - points[2][axis]) * ratio)
  }
  return points
}

export function createCordRenderer(container, card = false) {
  const svg = container.querySelector(card ? '.tag-cord' : '.detail-cord')
  const path = svg.querySelector('path')
  const tip = container.querySelector('.cord-tip')
  const photo = container.querySelector(card ? 'img' : '.viewer img')
  const hole = container.querySelector(card ? '.ticket-hole' : '.hole')
  const paper = container.querySelector(card ? '.hang-tag' : '.label-heading')
  const stacked = svg.ownerDocument.defaultView.matchMedia('(max-width: 800px)')

  return function draw(progress = 1) {
    const frame = svg.getBoundingClientRect()
    if (!frame.width || !frame.height) return
    const coat = photo.getBoundingClientRect()
    const eye = hole.getBoundingClientRect()
    const tag = paper.getBoundingClientRect()
    const points = cordPoints(frame, eye, coat, stacked.matches, progress)
    const thickness = mix(2, Math.min(5, Math.max(2.6, frame.width * .0035)), smoothStep(progress / .75))

    for (const layer of [svg, tip]) {
      layer.setAttribute('viewBox', `0 0 ${frame.width} ${frame.height}`)
      layer.style.fontSize = thickness + 'px'
    }
    // 종이 윗부분 안에서만 같은 경로를 앞쪽에 보여 줍니다. CSS zoom과
    // 스크롤이 적용되어도 두 레이어의 화면 좌표가 같도록 비율로 자릅니다.
    const top = (tag.top - frame.top - 1) / frame.height
    const right = 1 - (tag.right - frame.left) / frame.width
    const bottom = 1 - (eye.bottom - frame.top) / frame.height
    const left = (tag.left - frame.left) / frame.width
    tip.style.clipPath = 'inset(' + [top, right, bottom, left].map(v => v * 100 + '%').join(' ') + ')'
    path.setAttribute('d', 'M' + points[0] + ' C' + points.slice(1).join(' '))
  }
}

// 작은 택의 고리도 상세용 끈과 같은 세 구간의 3차 베지어 곡선으로 표현합니다.
export const cardLoop = [
  [62, 56], [44, 51], [5, 53], [6, 26],
  [6, 18], [11, 34 / 3], [21, 6],
  [11, 24], [40, 34], [62, 56],
]

export function cordPath(points) {
  return 'M' + points[0] + ' C' + points.slice(1).join(' ')
}

const mix = (a, b, t) => a + (b - a) * t

// 좌표는 모두 SVG 왼쪽 위를 기준으로 한 화면 픽셀입니다.
// CSS zoom, 스크롤, 라벨 높이가 변해도 실제 구멍과 옷깃을 양 끝에 둡니다.
function detailCurve(frame, hole, photo, stacked) {
  const x = hole.left + hole.width / 2 - frame.left
  const y = hole.top + hole.height / 2 - frame.top
  const neckX = photo.left + photo.width / 2 - frame.left
  const neckY = photo.top + photo.height * .3 - frame.top

  if (stacked) {
    // 세로 배치에서는 순번 오른쪽으로 돌아 옷 뒤로 들어갑니다.
    const w = Math.min(photo.width * .53, frame.width / 2 - 12)
    const h = y - neckY
    return [
      [x, y], [x + w * .17, y - h * .14], [x + w * .61, y - h * .23], [x + w * .85, y - h * .39],
      [x + w * 1.09, y - h * .55], [neckX + w * 1.02, neckY + h * .28], [neckX + w * .88, neckY + h * .17],
      [neckX + w * .74, neckY + h * .06], [neckX + w * .38, neckY - h * .025], [neckX, neckY],
    ]
  }

  const w = x - neckX
  const top = y - Math.min(Math.max(y - 8, 0), Math.abs(w) * .1)
  const h = neckY - top
  return [
    [x, y], [x - w * .04, top], [x - w * .19, top], [x - w * .45, top],
    [x - w * .56, top], [neckX + w * .34, top + h * .25], [neckX + w * .25, top + h * .5],
    [neckX + w * .16, top + h * .75], [neckX + w * .075, neckY], [neckX, neckY],
  ]
}

function smoothStep(progress) {
  const t = Math.min(1, Math.max(0, progress))
  return t * t * (3 - 2 * t)
}

export function createCordRenderer(detail) {
  const svg = detail.querySelector('.detail-cord')
  const path = svg.querySelector('path')
  const photo = detail.querySelector('.viewer img')
  const hole = detail.querySelector('.hole')
  const card = detail.querySelector('.label-back .tag-cord')
  const stacked = svg.ownerDocument.defaultView.matchMedia('(max-width: 800px)')

  return function draw(progress = 1) {
    const frame = svg.getBoundingClientRect()
    if (!frame.width || !frame.height) return
    const coat = photo.getBoundingClientRect()
    const points = detailCurve(frame, hole.getBoundingClientRect(), coat, stacked.matches)
    // 마지막 20%에는 고리의 좌표를 더 이상 섞지 않아 정지 상태와 경로가 같습니다.
    const blend = smoothStep(progress / .8)
    let thickness = Math.min(5, Math.max(2.6, frame.width * .0035))

    if (blend < 1 && card) {
      const matrix = card.getScreenCTM()
      if (matrix) {
        // getScreenCTM()이 SVGMatrix를 반환하는 브라우저에서도 동작하도록
        // SVGMatrix와 DOMMatrix가 공유하는 여섯 계수로 화면 좌표를 구합니다.
        const { a, b, c, d, e, f } = matrix
        const [neckX, neckY] = points.at(-1)
        for (const [i, [x, y]] of cardLoop.entries()) {
          points[i][0] = mix(a * x + c * y + e - frame.left, points[i][0], blend)
          points[i][1] = mix(b * x + d * y + f - frame.top, points[i][1], blend)
        }

        // 고리가 풀리면 끝점을 옷 밑단부터 옷깃까지 따라가게 합니다.
        // 끝점과 이웃한 조절점을 함께 옮겨 곡선이 꺾이지 않게 합니다.
        const attach = smoothStep(progress / .24)
        const dx = (neckX - points[9][0]) * attach
        const dy = (neckY + coat.height * .6 * (1 - blend) - points[9][1]) * attach
        for (let i = 4; i < points.length; i++) {
          const weight = (i - 3) / 6
          points[i][0] += dx * weight
          points[i][1] += dy * weight
        }
        thickness = mix(1.8 * Math.hypot(a, b), thickness, blend)
      }
    }

    svg.setAttribute('viewBox', `0 0 ${frame.width} ${frame.height}`)
    svg.style.fontSize = thickness + 'px'
    path.setAttribute('d', cordPath(points))
  }
}

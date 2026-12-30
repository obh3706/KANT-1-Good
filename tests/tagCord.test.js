import test from 'node:test'
import assert from 'node:assert/strict'
import { cardLoop, cordPath, createCordRenderer } from '../src/utils/tagCord.js'

// 브라우저가 돌려주는 화면 좌표를 고정하고, 실제 SVG에 기록될 값만 수집합니다.
function fixture(width, zoom) {
  const stacked = width <= 800
  const frame = { left: 7, top: -42, width, height: 1040 }
  const size = stacked ? Math.max(216, width * .4) : Math.min(width * .44, 680) * zoom
  const photo = {
    left: frame.left + (stacked ? width / 2 : width * .28) - size / 2,
    top: frame.top + (stacked ? 8 : 70 * zoom),
    width: size, height: size * 915 / 900,
  }
  const hole = {
    left: frame.left + (stacked ? width / 2 : width * .77) - 10 * zoom,
    top: stacked ? photo.top + photo.height + 79 : photo.top + 17 * zoom,
    width: 20 * zoom, height: 20 * zoom,
  }
  const attrs = {}
  const setAttribute = (key, value) => { attrs[key] = value }
  const svg = {
    style: {}, setAttribute, getBoundingClientRect: () => frame,
    querySelector: () => ({ setAttribute }),
    ownerDocument: { defaultView: { matchMedia: () => ({ matches: stacked }) } },
  }
  const nodes = {
    '.detail-cord': svg,
    '.hole': { getBoundingClientRect: () => hole },
    '.viewer img': { getBoundingClientRect: () => photo },
    '.label-back .tag-cord': {
      getScreenCTM: () => ({
        a: .75, b: 0, c: 0, d: .75, e: 140, f: 280,
      }),
    },
  }
  const detail = { querySelector: selector => nodes[selector] }
  const draw = createCordRenderer(detail)
  const snapshot = () => ({ ...attrs, thickness: svg.style.fontSize })
  return { frame, hole, photo, draw, snapshot, nodes, detail }
}

for (const [width, zoom] of [[390, 1], [800, 1], [801, 1], [1024, .55], [1280, .67], [1440, .82], [1920, 1]]) {
  test(`${width}px, zoom ${zoom} — 진입 마지막 경로와 정지·복귀 첫 경로 일치`, () => {
    const { frame, hole, photo, draw, snapshot, nodes, detail } = fixture(width, zoom)
    draw(.8)
    const expected = snapshot()
    assert.equal(expected.viewBox, `0 0 ${width} ${frame.height}`)
    const coords = expected.d.slice(1).replace('C', '').split(/[ ,]/).map(Number)
    assert.equal(coords.length, 20)
    assert.ok(coords.every(Number.isFinite))
    assert.deepEqual(coords.slice(0, 2), [hole.left + hole.width / 2 - frame.left, hole.top + hole.height / 2 - frame.top])
    assert.deepEqual(coords.slice(-2), [photo.left + photo.width / 2 - frame.left, photo.top + photo.height * .3 - frame.top])
    for (const t of [.9, .95, .999, 1]) {
      draw(t)
      assert.deepEqual(snapshot(), expected)
    }
    // 정지·상품 넘기기·동작 줄이기 모드에서는 뒤집는 택이 없습니다.
    const card = nodes['.label-back .tag-cord']
    delete nodes['.label-back .tag-cord']
    createCordRenderer(detail)()
    assert.deepEqual(snapshot(), expected)
    nodes['.label-back .tag-cord'] = card
    createCordRenderer(detail)(1)
    assert.deepEqual(snapshot(), expected)
  })
}

test('진입과 복귀를 같은 진행률에서 그리면 경로·두께가 같고 마지막에 고리가 복원됩니다', () => {
  const { frame, draw, snapshot } = fixture(1280, .72)
  const frames = Array.from({ length: 101 }, (_, i) => {
    draw(i / 100)
    const values = snapshot()
    assert.doesNotMatch(values.d, /NaN|Infinity/)
    assert.ok(parseFloat(values.thickness) > 0)
    return values
  })
  assert.notEqual(frames[0].d, frames[50].d)
  assert.notEqual(frames[50].d, frames[100].d)
  for (let i = 100; i >= 0; i--) {
    draw(i / 100)
    assert.deepEqual(snapshot(), frames[i])
  }
  assert.equal(snapshot().d, cordPath(cardLoop.map(([x, y]) => [x * .75 + 140 - frame.left, y * .75 + 280 - frame.top])))
})

test('transformPoint가 없는 SVGMatrix로 회전된 택 고리가 첫 프레임에 그려집니다', () => {
  const { frame, nodes, draw, snapshot } = fixture(1440, .82)
  nodes['.label-back .tag-cord'].getScreenCTM = () => ({ a: 0, b: .5, c: -.5, d: 0, e: 245, f: 320 })
  draw(0)
  const rotated = cardLoop.map(([x, y]) => [245 - y / 2 - frame.left, 320 + x / 2 - frame.top])
  assert.equal(snapshot().d, cordPath(rotated))
})

test('스크롤은 곡선을 유지하고 라벨이 이동하면 구멍을 따라갑니다', () => {
  const { frame, hole, photo, draw, snapshot } = fixture(390, 1)
  draw()
  const initial = snapshot()
  for (const box of [frame, hole, photo]) box.top -= 80
  draw()
  assert.deepEqual(snapshot(), initial)
  hole.top += 45
  draw()
  assert.notEqual(snapshot().d, initial.d)
  assert.ok(snapshot().d.startsWith('M195,' + (hole.top + hole.height / 2 - frame.top) + ' '))
})

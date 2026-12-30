import test from 'node:test'
import assert from 'node:assert/strict'
import { cordPoints, createCordRenderer } from '../src/utils/tagCord.js'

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
    get bottom() { return this.top + this.height },
  }
  const tag = { left: hole.left - 130, right: hole.left + 150, top: hole.top - 17 }
  const rect = box => ({ getBoundingClientRect: () => box })
  const attrs = {}
  const tip = { style: {}, setAttribute: (key, value) => { attrs['tip-' + key] = value } }
  const svg = {
    ...rect(frame), style: {},
    setAttribute: (key, value) => { attrs[key] = value },
    querySelector: () => ({ setAttribute: (key, value) => { attrs[key] = value } }),
    ownerDocument: { defaultView: { matchMedia: () => ({ matches: stacked }) } },
  }
  const nodes = {
    '.detail-cord': svg, '.tag-cord': svg, '.cord-tip': tip,
    '.hole': rect(hole), '.ticket-hole': rect(hole),
    '.label-heading': rect(tag), '.hang-tag': rect(tag),
    '.viewer img': rect(photo), img: rect(photo),
  }
  const container = { querySelector: selector => nodes[selector] }
  const draw = createCordRenderer(container)
  const snapshot = () => ({ ...attrs, thickness: svg.style.fontSize, ...tip.style })
  return { frame, hole, photo, tag, draw, snapshot, container }
}

for (const [width, zoom] of [[390, 1], [800, 1], [801, 1], [1024, .55], [1280, .67], [1440, .82], [1920, 1]]) {
  test(`${width}px, zoom ${zoom} — 진입 마지막 경로와 정지·복귀 첫 경로 일치`, () => {
    const { frame, hole, photo, draw, snapshot, container } = fixture(width, zoom)
    draw(.8)
    const expected = snapshot()
    assert.equal(expected.viewBox, `0 0 ${width} ${frame.height}`)
    assert.equal(expected['tip-viewBox'], expected.viewBox)
    assert.equal(expected.thickness, expected.fontSize)
    assert.doesNotMatch(expected.clipPath, /NaN|Infinity/)
    const coords = expected.d.slice(1).replace('C', '').split(/[ ,]/).map(Number)
    assert.equal(coords.length, 20)
    assert.ok(coords.every(Number.isFinite))
    assert.deepEqual(coords.slice(0, 2), [hole.left + hole.width / 2 - frame.left, hole.top + hole.height / 2 - frame.top])
    assert.deepEqual(coords.slice(-2), [photo.left + photo.width / 2 - frame.left, photo.top + photo.height * .3 - frame.top])
    for (const t of [.9, .95, .999, 1]) {
      draw(t)
      assert.deepEqual(snapshot(), expected)
    }
    createCordRenderer(container)()
    assert.deepEqual(snapshot(), expected)
  })
}

test('목록과 상세 첫 프레임에서 같은 열린 끈을 사용하고 역재생해도 경로가 같다', () => {
  const { draw, snapshot, container } = fixture(1280, .72)
  const frames = Array.from({ length: 101 }, (_, i) => {
    draw(i / 100)
    return snapshot()
  })
  assert.notEqual(frames[0].d, frames[50].d)
  assert.notEqual(frames[50].d, frames[100].d)
  for (let i = 100; i >= 0; i--) {
    draw(i / 100)
    assert.deepEqual(snapshot(), frames[i])
  }
  createCordRenderer(container, true)(0)
  assert.deepEqual(snapshot(), frames[0])
})

test('옷과 택이 움직이는 동안 구멍과 옷깃에 고정되고 곡선 두 이음점이 꺾이지 않는다', () => {
  for (const width of [320, 390, 800, 801, 961, 1440, 1920]) {
    const { frame, hole, photo } = fixture(width, 1)
    const stacked = width <= 800
    for (const startX of [.23, .5, .77]) {
      for (let ms = 0; ms <= 1100; ms += 5) {
        const t = ms / 1100
        const u = Math.min(1, ms / 828)
        const shift = (1 - u) * (startX - (stacked ? .5 : .28)) * width
        const coat = { ...photo, left: photo.left + shift, top: photo.top + (1 - u) * 103 }
        const eye = {
          ...hole,
          left: (1 - u) * (frame.left + width * startX - 50) + u * hole.left,
          top: (1 - u) * (coat.top + coat.height) + u * hole.top,
        }
        const p = cordPoints(frame, eye, coat, stacked, t)
        assert.deepEqual(p[0], [eye.left + eye.width / 2 - frame.left, eye.top + eye.height / 2 - frame.top])
        assert.deepEqual(p[9], [coat.left + coat.width / 2 - frame.left, coat.top + coat.height * .3 - frame.top])
        assert.ok(p.flat().every(Number.isFinite))
        for (const i of [3, 6]) {
          const [ax, ay] = p[i].map((v, j) => v - p[i-1][j])
          const [bx, by] = p[i+1].map((v, j) => v - p[i][j])
          assert.ok(Math.abs(ax * by - ay * bx) < 1e-7)
          assert.ok(ax * bx + ay * by > 0)
        }
      }
    }
  }
})

test('스크롤은 곡선을 유지하고 라벨이 이동하면 구멍을 따라갑니다', () => {
  const { frame, hole, photo, tag, draw, snapshot } = fixture(390, 1)
  draw()
  const initial = snapshot()
  for (const box of [frame, hole, photo, tag]) box.top -= 80
  draw()
  assert.deepEqual(snapshot(), initial)
  hole.top += 45
  draw()
  assert.notEqual(snapshot().d, initial.d)
  assert.ok(snapshot().d.startsWith('M195,' + (hole.top + hole.height / 2 - frame.top) + ' '))
})

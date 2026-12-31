import test from 'node:test'
import assert from 'node:assert/strict'
import { createOceanMotion } from '../src/utils/oceanMotion.js'

// 실제 캔버스처럼 갱신한 행만 남겨서 전환 중 이전 프레임이 비치지 않는지 확인합니다.
function sunlight() {
  let pixels, updatedRows
  const ctx = {
    createImageData(width, height) {
      pixels = new Uint8ClampedArray(width * height * 4)
      return { width, height, data: pixels.slice() }
    },
    putImageData(image, x, y, left, top, width, height) {
      assert.deepEqual([x, y, left, width], [0, 0, 0, image.width])
      const start = top * width * 4
      pixels.set(image.data.subarray(start, start + height * width * 4), start)
      updatedRows = height
    },
  }
  const light = { getContext: () => ctx }
  const fish = () => ({ getContext: () => ({ createLinearGradient: () => ({ addColorStop() {} }) }) })
  const draw = createOceanMotion(light, fish(), fish(), fish())
  return (time, depth, pan, portrait, slide) => {
    draw(time, false, pan, portrait, slide, depth)
    return { pixels, updatedRows, width: light.width, height: light.height }
  }
}

test('홈과 목록의 빛은 보이는 부분만 갱신해도 진입·복귀 전 구간에서 전체 그리기와 같다', () => {
  const clipped = sunlight()
  const full = sunlight()
  const frames = [
    [0], [.2], [.9], [1], [1, .5, 1], [1, 1, 1, -.28], [1, 1, 0, .47],
    [1], [.8], [.1], [0], [1], [0],
  ]
  for (const [time, [depth, ...view]] of frames.entries()) {
    const { pixels, width, height, updatedRows } = clipped(time, depth, ...view)
    const reference = full(time, undefined, ...view)
    assert.equal(reference.updatedRows, height)
    const first = depth === 1 ? Math.floor(height * .95 / 2) : 0
    const end = depth === 0 ? height / 2 : height
    if (depth === 0 || depth === 1) assert.ok(updatedRows < height * .55)
    else assert.equal(updatedRows, height)
    const visible = data => data.subarray(first * width * 4, end * width * 4)
    assert.deepEqual(visible(pixels), visible(reference.pixels))
  }
})

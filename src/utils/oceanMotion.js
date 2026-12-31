const { sin, cos } = Math
const clamp = x => Math.max(0, Math.min(1, x))
const smooth = x => x * x * (3 - 2 * x)
const mix = (a, b, t) => a + (b - a) * t

// 처음 연 옷을 기준으로 이동 폭을 1.5배로 늘리되, 멀어질수록 보폭을 줄입니다.
const steps = [0, 0.112, 0.186, 0.243, 0.284, 0.316]
export function oceanOffset(distance) {
  return Math.sign(distance) * 1.5 * steps[Math.min(Math.abs(distance), steps.length - 1)]
}

// 연속으로 넘기면 현재 속도에서 이어가고, 복귀할 때는 돌던 방향으로 잠깐 감속합니다.
export function moveOceanView(scene, camera, target) {
  const { offset, speed } = camera
  const returning = target === null
  const delta = returning ? 0 : target - offset
  const duration = returning ? 190 : 610 + Math.min(110, Math.max(0, Math.abs(delta) - 0.112) * 920)
  // 방향을 바꾸면 이전 속도를 끊고, 같은 방향일 때만 남은 거리 안에서 이어갑니다.
  const direction = Math.sign(delta)
  const velocity = returning ? speed : direction * Math.min(
    Math.max(0, direction * speed), 2.4 * Math.abs(delta) / duration,
  )
  const start = performance.now()
  let frame
  function update(now) {
    const t = clamp((now - start) / duration)
    camera.offset = offset + delta * smooth(t) + velocity * duration * t * (1 - t) ** 2
    camera.speed = delta * 6 * t * (1 - t) / duration + velocity * (1 - t) * (1 - 3 * t)
    scene.style.setProperty('--ocean-offset', camera.offset)
    if (t < 1) frame = requestAnimationFrame(update)
  }
  if (delta || velocity) frame = requestAnimationFrame(update)
  return () => cancelAnimationFrame(frame)
}

function createSunlight(canvas, random) {
  canvas.width = 880
  canvas.height = 478
  const { width, height } = canvas
  const ctx = canvas.getContext('2d', { alpha: false })
  const image = ctx.createImageData(width, height)
  const pixels = image.data
  const noise = new Float32Array(512 * 512)
  for (let i = 0; i < noise.length; i++) noise[i] = random() - 0.5

  function sample(x, y) {
    const i = Math.floor(x)
    const j = Math.floor(y)
    const u = smooth(x - i)
    const v = smooth(y - j)
    const left = i & 511
    const right = (i + 1) & 511
    const top = (j & 511) * 512
    const bottom = ((j + 1) & 511) * 512
    return mix(
      mix(noise[top + left], noise[top + right], u),
      mix(noise[bottom + left], noise[bottom + right], u),
      v,
    )
  }

  function ridge(a, y) {
    return 0.55 * sample(6 * a + 58, 0.4 * y)
      + 0.42 * sample(15 * a + 26, 0.6 * y)
      + 0.37 * sample(36 * a + 61, 0.8 * y + 126)
      + 0.29 * sample(87 * a + 212, 0.37 * y)
      + 0.18 * sample(140 * a, 0.7 * y)
      + 0.12 * sample(312 * a + 6, 0.6 * y + 56)
      + 0.07 * sample(628 * a, 0.9 * y)
  }

  // 물결은 같은 방향끼리, 시선이 돌아갈 때의 각도 변화는 같은 수심끼리 계산합니다.
  const samples = 3072
  const scale = (samples - 1) / 2
  const spectrum = new Float32Array(samples)
  const beam = new Float32Array(samples)
  const angle = new Int16Array(width * height)
  const haze = new Float32Array(width * height)
  for (let i = 0; i < samples; i++) {
    const a = i / scale - 1.15
    beam[i] = Math.exp(-Math.pow((a + 0.116) * 2.58, 2))
  }
  for (let row = 0; row < height; row++) {
    const y = (row + 0.5) / height * 2
    const exposure = smooth(clamp((y - 0.33) / 0.55)) * (0.32 + 0.68 * smooth(clamp((y - 0.61) / 0.28)))
    for (let col = 0; col < width; col++) {
      const x = (col + 0.5) / width
      const index = row * width + col
      const fog = sample(6 * x + 33.63, 6 * y) + 0.48 * sample(22 * x, 13 * y) + 0.21 * sample(48 * x, 37 * y)
      const a = (x - 0.665 + 0.0043 * fog) / (0.13 + 0.86 * y)
      angle[index] = Math.round((a + 1.15) * scale)
      haze[index] = exposure * (1 + 0.15 * fog)
      pixels[index * 4 + 3] = 255
    }
  }

  return (t, pan = 0, portrait = 0, slide = 0, oceanDepth) => {
    for (let i = 0; i < samples; i++) {
      const a = i / scale - 1.15
      const ripple = 0.016 * sin(t * 0.64 + 4 * a) + 0.009 * sin(t * 0.91 - 12 * a) + 0.003 * sin(t * 1.26 + 36 * a)
      const caustic = ridge(a + ripple, 0.1 + 0.19 * sin(0.51 * t + 8 * a)) * 0.72
        + ridge(a + 0.043 - ripple * 0.72, 2.9 + 0.23 * sin(t * 0.69 - 8 * a)) * 0.28
      const pulse = 1 + 0.17 * sin(0.95 * t - 26 * a) + 0.085 * cos(0.68 * t + 61 * a)
      spectrum[i] = Math.max(0.02, 0.59 + 0.88 * caustic) ** 2 * pulse * beam[i]
    }
    // 두 화면 높이의 캔버스가 목록에서는 0.95 화면만큼 올라갑니다.
    // 경계 보간에 쓸 두 줄을 남기고, 이동 중에는 전체를 갱신합니다.
    const firstRow = oceanDepth === 1 ? Math.floor(height * .95 / 2) - 2 : 0
    const endRow = oceanDepth === 0 ? height / 2 + 2 : height
    for (let row = firstRow, i = firstRow * width; row < endRow; row++) {
      const y = (row + 0.5) / height * 2
      const depth = 0.13 + 0.86 * y
      const bend = 1.086 / depth - 0.62 - portrait * (1 - 0.95 / depth)
      const offset = scale * (pan * bend + slide * 0.345 / depth)
      const shift = Math.floor(offset)
      const blend = offset - shift
      const power = (72 + 117 * pan) * Math.exp((-2.92 + 0.78 * pan) * (y - 0.92))
      for (let col = 0; col < width; col++, i++) {
        // 이웃한 두 방향을 섞어 얇은 빛줄기도 한 칸씩 튀지 않게 합니다.
        const a = Math.min(samples - 2, Math.max(0, angle[i] + shift))
        const sun = power * haze[i] * mix(spectrum[a], spectrum[a + 1], blend)
        pixels[i * 4] = sun * 0.186
        pixels[i * 4 + 1] = sun
        pixels[i * 4 + 2] = sun
      }
    }
    ctx.putImageData(image, 0, 0, 0, firstRow, width, endRow - firstRow)
  }
}

function drawFish(ctx, silver, flick, beat, close) {
  const tail = 0.094 * flick
  const tip = 0.49 - 0.045 * Math.abs(flick)
  ctx.fillStyle = silver
  ctx.beginPath()
  ctx.moveTo(-0.49, 0)
  ctx.bezierCurveTo(-0.29, -0.18, 0.01, -0.104, 0.29, -0.012 + tail * 0.45)
  ctx.lineTo(tip, -0.138 + tail)
  ctx.lineTo(0.414, tail * 0.83)
  ctx.lineTo(tip, 0.13 + tail)
  ctx.lineTo(0.29, 0.019 + tail * 0.45)
  ctx.bezierCurveTo(0.08, 0.06, -0.23, 0.19, -0.49, 0)
  ctx.fill()
  if (!close) return

  ctx.fillStyle = '#4788ad'
  ctx.beginPath()
  ctx.moveTo(-0.13, -0.08)
  ctx.lineTo(0.013, -0.158 + 0.015 * sin(beat))
  ctx.lineTo(0.058, -0.053)
  ctx.fill()
}

function createShoal(canvas, random, far) {
  canvas.width = far ? 620 : 1116
  canvas.height = canvas.width / 2
  const scale = canvas.width / 1240
  const ctx = canvas.getContext('2d')
  // 등 쪽은 은은한 물빛으로 두고, 무리가 겹칠 때도 밝기를 더하지 않습니다.
  const silver = ctx.createLinearGradient(0, -0.13, 0, 0.12)
  silver.addColorStop(0, '#80bcd6')
  silver.addColorStop(0.44, '#5394b7')
  silver.addColorStop(1, '#1e517b')
  const between = (a, b) => mix(a, b, random())
  const fish = Array.from({ length: far ? 174 : 231 }, (_, id) => {
    const depth = Math.sqrt(random())
    const length = (10 + depth ** 3 * 42) * between(0.8, 1.22)
    return {
      start: random(),
      depth,
      length,
      speed: (0.012 + 0.017 * depth) * between(0.84, 1.14),
      thickness: between(0.73, 1.18),
      lane: (random() + random() + random() + random() - 2) * 101,
      phase: random() * 2 * Math.PI,
      cycle: between(6.6, 10.6),
      opacity: between(0.24, 0.8) * (0.32 + depth * 0.68),
      lead: id % 4,
    }
  }).sort((a, b) => a.depth - b.depth)

  return elapsed => {
    const t = elapsed * (far ? 0.59 : 1)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (const f of fish) {
      const p = f.phase
      const u = (f.start - f.speed * t + 0.0025 * sin(t * 1.2 + p)) % 1
      const s = u < 0 ? u + 1 : u
      const wave = s * 4.8 + 2 + 0.097 * sin(t * 0.47 + f.lead * 0.6)
      const x = 1240 * s
      const y = 302 + sin(wave) * 109 + f.lane + f.depth * 43 + 12 * sin(t * 0.65 + p) + 9 * cos(t * 0.39 + f.lead)
      const heading = 0.402 * cos(wave) + 0.095 * sin(t * 0.73 + p) + 0.048 * cos(t * 0.38 + 3 * p)
      const beat = f.cycle * t + p
      const flick = sin(beat) * (0.55 + 0.45 * sin(0.93 * t + f.lead) ** 2)
      const length = f.length * scale
      const alpha = smooth(clamp(Math.min(s, 1 - s) * 10)) * smooth(clamp(Math.min(y, 620 - y) / 70))
      const dx = cos(heading) * length
      const dy = sin(heading) * length
      ctx.setTransform(dx, dy, -dy * f.thickness, dx * f.thickness, x * scale, y * scale)
      ctx.globalAlpha = f.opacity * alpha
      drawFish(ctx, silver, flick, beat, f.length > 30)
    }
    ctx.resetTransform()
  }
}

export function createOceanMotion(lightCanvas, nearCanvas, farCanvas, sideCanvas) {
  // 시선을 돌려도 같은 무리가 계속 움직이도록 처음에 한 번만 배치합니다.
  let seed = 5313
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const sunlight = createSunlight(lightCanvas, random)
  const near = createShoal(nearCanvas, random, false)
  const far = createShoal(farCanvas, random, true)
  const side = createShoal(sideCanvas, random, true)
  return (time, showFish, pan, portrait, slide, oceanDepth) => {
    sunlight(time, pan, portrait, slide, oceanDepth)
    if (showFish) {
      near(time)
      if (pan < 1) far(time)
      if (pan > 0) side(time + 22)
    }
  }
}

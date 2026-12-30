import { createCordRenderer } from './tagCord.js'

// 화면을 바꾸기 직전에 옷, 택, 목록의 위치를 기록해요. 스크롤한 만큼도 반영됩니다.
function position(element) {
  const rect = element.getBoundingClientRect()
  const transform = new DOMMatrixReadOnly(getComputedStyle(element).transform)
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    width: element.offsetWidth,
    height: element.offsetHeight,
    angle: Math.atan2(transform.b, transform.a),
  }
}

export function readProductPosition(button) {
  if (!button.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  const { left, top, width } = button.closest('.results').getBoundingClientRect()
  const cord = getComputedStyle(button.querySelector('.tag-cord'))
  return {
    grid: { left, top, width },
    photo: position(button.querySelector('img')),
    tag: position(button.querySelector('.hang-tag')),
    cord: { width: cord.width, transform: cord.transform },
  }
}

// 원래 그래프와 리뷰의 크기를 바꾸지 않고, 두 면의 접힌 선이 만나도록 합니다.
function animatePaper(label, opening, { duration = opening ? 590 : 340, delay = 0 } = {}) {
  const paper = label.querySelector('.more')
  const chart = paper.querySelector('.chart-panel')
  const reviews = paper.querySelector('.review-panel')
  function measure() {
    paper.style.setProperty('--chart-height', chart.offsetHeight + 'px')
    paper.style.setProperty('--review-height', reviews.offsetHeight + 'px')
  }
  // 첫 방문에 글꼴이 늦게 로드되면 리뷰의 줄 수가 달라질 수 있습니다.
  const observer = new ResizeObserver(measure)
  observer.observe(paper)
  measure()
  paper.dataset.moving = ''
  const motion = paper.animate([{ '--paper-open': 0 }, { '--paper-open': 1 }], {
    duration,
    delay,
    easing: 'ease-in-out',
    direction: opening ? 'normal' : 'reverse',
    fill: 'both',
  })
  motion.oncancel = () => observer.disconnect()
  motion.onfinish = () => {
    observer.disconnect()
    if (opening) delete paper.dataset.moving
  }
  return motion
}

const sequenceDuration = 1100

// 복귀할 때는 마지막으로 본 옷의 카드까지 같은 동작을 거꾸로 재생합니다.
export function unfoldProduct(page, origin, finish, { returning = false, duration: total = sequenceDuration } = {}) {
  const find = selector => page.querySelector(selector)
  const photo = find('.viewer img')
  const label = find('.care-label')
  const heading = find('.label-heading')
  const back = find('.label-back')
  const scroll = returning ? page.scrollTop : 0
  if (scroll) page.scrollTop = 0
  // 좌표 차이는 화면 픽셀, translate와 회전축은 상세 영역 안의 CSS 픽셀입니다.
  const zoom = parseFloat(getComputedStyle(find('.detail')).zoom) || 1
  const cap = heading.getBoundingClientRect()
  const target = photo.getBoundingClientRect()
  const { tag, photo: start } = origin
  const width = tag.width / cap.width
  const height = tag.height / cap.height
  const duration = 900
  const animations = []
  const scale = total / sequenceDuration
  function timing(ms, delay = 0) {
    return {
      duration: ms * scale,
      delay: (returning ? sequenceDuration - delay - ms : delay) * scale,
    }
  }
  function play(element, frames, ms = duration, delay = 0, easing = 'ease-in-out') {
    const motion = element.animate(frames, {
      ...timing(ms, delay),
      direction: returning ? 'reverse' : 'normal',
      fill: 'both',
      easing,
    })
    animations.push(motion)
    return motion
  }

  label.style.transformOrigin = '50% ' + cap.height / zoom / 2 + 'px'
  back.style.height = cap.height / zoom + 'px'
  Object.assign(find('.label-back .hang-tag').style, {
    width: tag.width + 'px',
    height: tag.height + 'px',
    transform: `scale(${1 / width / zoom}, ${1 / height / zoom})`,
  })
  const cord = find('.label-back .tag-cord')
  Object.assign(cord.style, origin.cord)

  // 스크롤을 되돌린 거리만큼 본문을 같은 프레임에 올려 두고 라벨을 접으며 제자리로 내립니다.
  if (scroll) {
    play(find('.detail'), [{ transform: 'none' }, { transform: `translateY(${-scroll / zoom}px)` }], 560, 540)
  }

  const px = (start.x - target.left - target.width / 2) / zoom
  const py = (start.y - target.top - target.height / 2) / zoom
  const tx = (tag.x - cap.left - cap.width / 2) / zoom
  const ty = (tag.y - cap.top - cap.height / 2) / zoom
  play(photo, [
    { transform: `translate(${px}px, ${py}px) rotate(${start.angle}rad) scale(${start.width / target.width})` },
    { transform: 'none' },
  ], duration * .85)
  play(label, [
    { transform: `translate(${tx}px, ${ty}px) rotate(${tag.angle}rad) scale(${width}, ${height})` },
    { transform: `translate(${tx / 2}px, ${ty / 2 - 28}px) rotate(2deg) scale(${(1 + width) / 2}, ${(1 + height) / 2})` },
    { transform: 'none' },
  ], duration * .92)
  play(heading, [{ opacity: 0 }, { opacity: 1 }], 110, duration * .24)
  play(find('.label-hinge'), [
    { transform: 'perspective(1300px) rotateX(180deg)' },
    { transform: 'perspective(1300px) rotateX(-3deg)', offset: .83 },
    { transform: 'perspective(1300px) rotateX(0deg)' },
  ], duration * .76, duration * .24)
  play(back, [{ filter: 'brightness(1)' }, { filter: 'brightness(.77)' }], 190, duration * .33)
  play(find('.label-front'), [{ filter: 'brightness(.76)' }, { filter: 'brightness(1)' }], 240, duration * .5)
  // 밑단에서 택이 떨어지면 옷이 끈 끝을 가리고, 첫 장이 열리며 라벨 구멍이 드러납니다.
  const detailCord = find('.detail-cord')
  for (const el of [label, detailCord]) play(el, [{ zIndex: 2 }, { zIndex: 0 }], 410)
  // 첫 10%에만 가격 택의 고리를 넘겨받고, 상세 화면에서는 같은 SVG를 유지합니다.
  play(cord, [{ opacity: 1 }, { opacity: 0 }], sequenceDuration * .1, 0, 'linear')
  const cordMotion = play(detailCord, [
    { opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1 },
  ], sequenceDuration, 0, 'linear')
  const drawCord = createCordRenderer(page)
  let frame
  function trackCord() {
    // 같은 애니메이션 시계를 써서 복귀할 때도 같은 곡선을 역순으로 그립니다.
    const progress = cordMotion.effect.getComputedTiming().progress
    drawCord(progress ?? (returning ? 1 : 0))
    if (cordMotion.playState !== 'finished') frame = requestAnimationFrame(trackCord)
  }
  trackCord()
  for (const el of page.querySelectorAll('.arrow, .count')) {
    play(el, [{ opacity: 0 }, { opacity: getComputedStyle(el).opacity }], 215, duration * .7)
  }

  // 첫 장이 내려오는 동안 가격 그래프와 리뷰까지 연달아 펼칩니다.
  if (find('.more')) {
    animations.push(animatePaper(label, !returning, timing(590, 510)))
  } else {
    play(find('.fold-bar'), [{ opacity: 0 }, { opacity: 1 }], 180, 920)
  }

  // 옷깃 위치를 맞춘 상세 사진과 목록 사진의 여백 차이는 마지막에 겹쳐 넘깁니다.
  if (returning) {
    const card = page.previousElementSibling?.querySelector('.product[data-leaving] .product-open')
    if (card) {
      play(card, [{ visibility: 'visible', opacity: 1 }, { visibility: 'visible', opacity: 0 }], 120)
      for (const el of [photo, label]) play(el, [{ opacity: 0 }, { opacity: 1 }], 120)
    }
  }

  // 나가기, 옷 변경, 개발 모드의 재마운트 때 이전 애니메이션을 정리해요.
  let cancelled = false
  Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
    if (!cancelled) finish()
  })
  return () => {
    cancelled = true
    cancelAnimationFrame(frame)
    animations.forEach(animation => animation.cancel())
    label.style.transformOrigin = ''
    if (scroll && page.isConnected) page.scrollTop = scroll
  }
}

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
function animatePaper(label, opening, delay = 0) {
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
    duration: opening ? 590 : 340,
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

// 수동으로 열고 닫을 때는 옷과 라벨의 높이 변화만큼 끈 양끝도 함께 이동합니다.
export async function togglePaper(label, opening, update) {
  if (label.hasAttribute('aria-busy')) return
  if (!label.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  label.setAttribute('aria-busy', 'true')
  const photo = label.closest('.detail').querySelector('.photo-side')
  const animations = []
  try {
    if (!opening) {
      const closing = animatePaper(label, false)
      animations.push(closing)
      await closing.finished
      if (!label.isConnected) return
    }

    const photoTop = photo.getBoundingClientRect().top
    const labelTop = label.getBoundingClientRect().top
    update()
    const photoDelta = photoTop - photo.getBoundingClientRect().top
    const labelDelta = labelTop - label.getBoundingClientRect().top
    const options = { duration: opening ? 500 : 350, easing: 'ease-in-out' }
    function move(element, from) {
      animations.push(element.animate([{ transform: from }, { transform: 'none' }], options))
    }
    move(photo, `translateY(${photoDelta}px)`)
    move(label, `translateY(${labelDelta}px)`)
    const string = label.querySelector('.string.show')
    if (string.offsetWidth) {
      const skew = (labelDelta - photoDelta) / string.offsetWidth
      move(string, `matrix(1,${skew},0,1,0,0)`)
    }
    if (opening) animations.push(animatePaper(label, true))
    await Promise.allSettled(animations.map(animation => animation.finished))
  } finally {
    animations.forEach(animation => animation.cancel())
    label.removeAttribute('aria-busy')
  }
}

// 첫 장이 열리는 동안 옷과 라벨을 각자의 최종 위치로 옮깁니다.
export function unfoldProduct(page, origin, mode, finish) {
  const find = selector => page.querySelector(selector)
  const photo = find('.viewer img')
  const label = find('.care-label')
  const heading = find('.label-heading')
  const back = find('.label-back')
  const cap = heading.getBoundingClientRect()
  const target = photo.getBoundingClientRect()
  const { tag, photo: start } = origin
  const width = tag.width / cap.width
  const height = tag.height / cap.height
  const duration = 900
  const animations = []
  function play(element, frames, ms = duration, delay = 0) {
    animations.push(element.animate(frames, { duration: ms, delay, fill: 'both', easing: 'ease-in-out' }))
  }

  label.style.transformOrigin = '50% ' + cap.height / 2 + 'px'
  back.style.height = cap.height + 'px'
  Object.assign(find('.label-back .hang-tag').style, {
    width: tag.width + 'px',
    height: tag.height + 'px',
    transform: `scale(${1 / width}, ${1 / height})`,
  })
  const cord = find('.label-back .tag-cord')
  Object.assign(cord.style, origin.cord)
  play(cord, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: .1 }], 175)

  const px = start.x - target.left - target.width / 2
  const py = start.y - target.top - target.height / 2
  const tx = tag.x - cap.left - cap.width / 2
  const ty = tag.y - cap.top - cap.height / 2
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
  play(find('.hole'), [{ opacity: 0 }, { opacity: 1 }], 85, duration * .5)
  play(find('.label-hinge'), [
    { transform: 'perspective(1300px) rotateX(180deg)' },
    { transform: 'perspective(1300px) rotateX(-3deg)', offset: .83 },
    { transform: 'perspective(1300px) rotateX(0deg)' },
  ], duration * .76, duration * .24)
  play(back, [{ filter: 'brightness(1)' }, { filter: 'brightness(.77)' }], 190, duration * .33)
  play(find('.label-front'), [{ filter: 'brightness(.76)' }, { filter: 'brightness(1)' }], 240, duration * .5)
  // 처음에는 택이 밑단 앞에 있습니다. 옷깃과 구멍이 자리를 잡으면 원래 끈이 옷 뒤에 나타납니다.
  play(label, [{ zIndex: 2 }, { zIndex: 2 }, { zIndex: 0 }], duration * .78)
  for (const el of page.querySelectorAll('.string.show, .string-phone, .fold-bar')) {
    play(el, [{ opacity: 0 }, { opacity: 1 }], 180, duration * .85)
  }
  for (const el of page.querySelectorAll('.arrow, .count')) {
    play(el, [{ opacity: 0 }, { opacity: 1 }], 215, duration * .7)
  }

  // B안은 첫 장이 내려오는 중에 다음 두 면도 연달아 펴요.
  if (mode === 'b') animations.push(animatePaper(label, true, 510))

  // 나가기, 옷 변경, 개발 모드의 재마운트 때 이전 애니메이션을 정리해요.
  let cancelled = false
  Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
    if (!cancelled) finish()
  })
  return () => {
    cancelled = true
    animations.forEach(animation => animation.cancel())
    label.style.transformOrigin = ''
  }
}

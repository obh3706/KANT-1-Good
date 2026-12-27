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
  const duration = mode === 'b' ? 810 : 920
  const paperTime = 1070
  const animations = []
  function play(element, frames, ms = duration, delay = 0) {
    animations.push(element.animate(frames, { duration: ms, delay, fill: 'both', easing: 'ease-in-out' }))
  }

  // 먼저 펼친 높이를 확보해서 아래쪽이 열려도 옷이나 라벨 윗부분이 밀리지 않게 해요.
  label.style.minHeight = label.getBoundingClientRect().height + 'px'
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
  for (const el of page.querySelectorAll('.arrow, .count')) {
    play(el, [{ opacity: 0 }, { opacity: 1 }], 215, duration * .7)
  }

  // B안은 첫 장이 내려오는 중에 다음 두 면도 연달아 펴요.
  if (mode === 'b') {
    play(find('.label-more'), [
      { gridTemplateRows: '0fr', '--paper-open': 0 },
      { gridTemplateRows: '1fr', '--paper-open': 1 },
    ], paperTime - 480, 480)
    play(find('.label-actions'), [
      { gridTemplateRows: '0fr', opacity: 0 },
      { gridTemplateRows: '1fr', opacity: 1 },
    ], paperTime - 770, 770)
  }

  // 나가기, 옷 변경, 개발 모드의 재마운트 때 이전 애니메이션을 정리해요.
  let cancelled = false
  Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
    if (!cancelled) finish()
  })
  return () => {
    cancelled = true
    animations.forEach(animation => animation.cancel())
    label.style.minHeight = ''
    label.style.transformOrigin = ''
  }
}

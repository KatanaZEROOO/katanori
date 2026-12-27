'use strict'
const get = id => document.getElementById(id)
const strip = document.querySelector('.strip')
const frames = [...strip.querySelectorAll('.frame')]
const viewer = document.querySelector('dialog')
let current = 0

function updateButtons() {
  get('back').disabled = strip.scrollLeft < 2
  get('forward').disabled = strip.scrollWidth - strip.clientWidth - strip.scrollLeft < 2
}
function slide(direction) {
  const step = frames[1].offsetLeft - frames[0].offsetLeft
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  strip.scrollBy({left: direction * step, behavior})
}
strip.addEventListener('scroll', updateButtons, {passive: true})
window.addEventListener('resize', updateButtons)
get('back').onclick = () => slide(-1)
get('forward').onclick = () => slide(1)
updateButtons()

function show(index) {
  current = (index + frames.length) % frames.length
  const image = frames[current].querySelector('img')
  get('zoom').src = image.src
  get('zoom').alt = image.alt
  get('position').textContent = (current + 1) + ' из ' + frames.length
}
if (viewer.showModal) frames.forEach((frame, i) => {
  frame.onclick = event => {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return
    event.preventDefault()
    show(i)
    viewer.showModal()
  }
})
get('prev').onclick = () => show(current - 1)
get('next').onclick = () => show(current + 1)
get('close').onclick = () => viewer.close()
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close() })
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') show(current + 1)
  if (event.key === 'ArrowLeft') show(current - 1)
})
let start
get('zoom').ontouchstart = event => { start = event.touches.length === 1 ? event.touches[0] : null }
get('zoom').ontouchend = event => {
  if (!start) return
  const end = event.changedTouches[0]
  const dx = end.clientX - start.clientX
  if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.clientY))) show(current - Math.sign(dx))
  start = null
}
document.querySelector('.copy').onclick = async () => {
  const link = document.querySelector('#support a')
  const status = document.querySelector('.status')
  try {
    await navigator.clipboard.writeText(link.textContent)
    status.textContent = 'Адрес скопирован'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(link)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    status.textContent = 'Выделенный адрес можно скопировать вручную'
  }
}

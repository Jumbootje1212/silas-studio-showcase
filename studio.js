'use strict';

const $ = selector => document.querySelector(selector);
const frame = $('.compare');
const grip = $('.grip');
const estimate = $('.estimate');
const price = $('.price');
const calculator = $('#calculator');
const small = matchMedia('(max-width: 700px)');
let position = small.matches ? 38 : 44;
let pointer = null;
let offset = 0;
let edgeShift = 0;
let originX = 0;
let touchPending = false;
let hint;
let interacted = false;

function render(value) {
  position = Math.min(100, Math.max(0, value));
  frame.style.setProperty('--wipe', position + '%');
  const percent = Math.round(position);
  grip.setAttribute('aria-valuenow', percent);
  grip.setAttribute('aria-valuetext', percent + '% oud, ' + (100 - percent) + '% nieuw');
  const width = frame.clientWidth;
  const x = width * position / 100;
  $('.before').style.opacity = x < $('.before').offsetWidth + 18 ? 0 : 1;
  $('.after').style.opacity = width - x < $('.after').offsetWidth + 18 ? 0 : 1;
  const left = estimate.getBoundingClientRect().left - frame.getBoundingClientRect().left;
  const obscured = left < x + 1;
  estimate.inert = obscured;
}

function stopHint() {
  interacted = true;
  cancelAnimationFrame(hint);
}

function move(event) {
  const box = frame.getBoundingClientRect();
  // At either end the grip stays inside the frame. Ease that inset out as it moves.
  const travel = Math.abs(event.clientX - originX);
  const correction = edgeShift * Math.max(0, 1 - travel / (grip.offsetWidth * .7));
  render(100 * (event.clientX - box.left - offset - correction) / box.width);
}
frame.addEventListener('pointerdown', event => {
  stopHint();
  if (!event.isPrimary || event.button !== 0 || event.target.closest('button,.estimate') || pointer !== null) return;
  pointer = event.pointerId;
  originX = event.clientX;
  touchPending = event.pointerType === 'touch' && !grip.contains(event.target);
  const handle = grip.getBoundingClientRect();
  const box = frame.getBoundingClientRect();
  const center = handle.left + handle.width / 2;
  offset = grip.contains(event.target) ? event.clientX - center : 0;
  edgeShift = grip.contains(event.target) ? center - box.left - position * box.width / 100 : 0;
  frame.setPointerCapture(pointer);
  grip.focus({preventScroll:true});
  frame.classList.add('dragging');
  if (!touchPending) move(event);
});
frame.addEventListener('pointermove', event => {
  if (pointer !== event.pointerId) return;
  if (touchPending && Math.abs(event.clientX - originX) < 6) return;
  touchPending = false;
  move(event);
});
function endDrag(event) {
  if (pointer !== event.pointerId) return;
  if (event.type === 'pointerup') move(event);
  pointer = null;
  frame.classList.remove('dragging');
}
['pointerup','pointercancel','lostpointercapture'].forEach(type => frame.addEventListener(type, endDrag));
grip.addEventListener('keydown', event => {
  const step = event.shiftKey ? 10 : 2;
  const keys = {ArrowLeft:-step,ArrowRight:step,ArrowUp:step,ArrowDown:-step,PageUp:10,PageDown:-10,Home:-100,End:100};
  if (!Object.hasOwn(keys,event.key)) return;
  event.preventDefault();
  stopHint();
  render(position + keys[event.key]);
});

render(position);
new ResizeObserver(() => render(position)).observe(frame);
small.addEventListener('change', () => {
  if (!interacted) render(small.matches ? 38 : 44);
});
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener('load', () => {
    const start = performance.now() + 390;
    const origin = position;
    function nudge(time) {
      if (interacted) return;
      const t = Math.max(0, Math.min(1, (time - start) / 1250));
      if (t > 0) render(origin - 6 * Math.sin(Math.PI * t) ** 2);
      if (t < 1) hint = requestAnimationFrame(nudge);
    }
    hint = requestAnimationFrame(nudge);
  }, {once:true});
}

// Illustrative starting price, using the landscaping demo's basic rate.
let area = 60;
function updateQuote(delta) {
  area = Math.max(40, Math.min(400, area + delta));
  $('#less').disabled = area === 40;
  $('#more').disabled = area === 400;
  $('#size').textContent = area + ' m²';
  $('#total').textContent = 'vanaf € ' + (area * 55).toLocaleString('nl-NL');
  render(position);
}
price.addEventListener('click', () => {
  stopHint();
  calculator.hidden = !calculator.hidden;
  price.setAttribute('aria-expanded', !calculator.hidden);
  $('.price span').textContent = calculator.hidden ? 'Bereken richtprijs' : 'Sluit rekenhulp';
  updateQuote(0);
  if (estimate.inert) {
    render(Math.min(position, small.matches ? 24 : 36));
    price.focus({preventScroll:true});
  }
});
$('#less').onclick = () => updateQuote(-10);
$('#more').onclick = () => updateQuote(10);

const copy = $('#copyEmail');
const address = $('.actions a span').textContent;
let reset;
copy.addEventListener('click',async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText(address);
    copied = true;
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents($('.actions a span'));
    selection.removeAllRanges();
    selection.addRange(range);
    try { copied = document.execCommand('copy'); } catch {}
    if (copied) selection.removeAllRanges();
  }
  $('#copyEmail span').textContent = copied ? 'E-mailadres gekopieerd' : 'Selectie klaar om te kopiëren';
  $('#copyEmail use').setAttribute('href', copied ? '#check' : '#copy');
  clearTimeout(reset);
  reset = setTimeout(() => {
    $('#copyEmail span').textContent = 'Kopieer e-mailadres';
    $('#copyEmail use').setAttribute('href','#copy');
  },2400);
});

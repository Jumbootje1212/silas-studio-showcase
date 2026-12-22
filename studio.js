'use strict';

const $ = selector => document.querySelector(selector);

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
copy.hidden = false;

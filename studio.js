'use strict';
const one = selector => document.querySelector(selector);
const menu = one('#menu');
const burger = one('#burger');
function setMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
  menu.classList.toggle('open', open);
}
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!burger.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    burger.focus();
  }
});
matchMedia('(min-width:721px)').addEventListener('change', () => setMenu(false));

const tabs = [...document.querySelectorAll('[role=tab]')];
const explanations = [
  'Laat klanten hun wensen invullen voor een offerte op maat.',
  'Laat klanten zelf een terugbelmoment kiezen voor advies.',
  'Laat bezoekers een product toevoegen en het aantal aanpassen.'
];
function switchStyle(index) {
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = i !== index;
  });
  one('#demo-note').textContent = explanations[index];
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => switchStyle(index));
  tab.addEventListener('keydown', event => {
    const target = {Home:0, End:2, ArrowLeft:(index+2)%3, ArrowRight:(index+1)%3}[event.key];
    if (target === undefined) return;
    event.preventDefault();
    switchStyle(target);
    tabs[target].focus();
  });
});

const dialog = one('dialog');
const interaction = one('#interaction');
const request = one('#request');
const wishes = [
  'een interactieve offerteaanvraag voor mijn klanten',
  'een keuze voor een terugbelmoment op mijn website',
  'een webshop met een interactieve winkelmand'
];
let demo, amount = 0, lastSuggestion = '';
const examples = [
  `<h3 id="demo-title">Stel je aanbouw samen</h3>
   <label>Gevelbekleding<select id="wood"><option>Eikenhout</option><option>Douglas</option><option>Zwart gebeitst hout</option></select></label>
   <label>Oppervlakte<input id="area" type="range" min="6" max="60" step="1" value="18"></label>
   <p>Op je offerteaanvraag</p><p class="summary" role="status"></p>`,
  `<h3 id="demo-title">Wanneer wil je advies?</h3>
   <label>Ik wil meer weten over<select id="topic"><option>Een warmtepomp</option><option>Vloerverwarming</option><option>Onderhoud</option></select></label>
   <label>Bel me bij voorkeur<select id="moment"><option>In de ochtend</option><option>In de middag</option><option>In de avond</option></select></label>
   <p>Je terugbelverzoek</p><p class="summary" role="status"></p>`,
  `<h3 id="demo-title">Je winkelmand</h3>
   <div class="quantity"><img src="assets/shop.webp" alt="Zwarte canvas pet"><button aria-label="Eén minder" id="less">−</button><output id="number"></output><button aria-label="Eén meer" id="more">+</button></div>
   <p class="summary" role="status"></p>`
];
function refresh() {
  let text;
  if (demo === 0) text = 'Aanbouw van ' + one('#area').value + ' m² · ' + one('#wood').value;
  if (demo === 1) text = one('#topic').value + ' · ' + one('#moment').value.toLowerCase();
  if (demo === 2) {
    one('#less').disabled = amount === 0;
    one('#number').value = amount;
    text = amount ? amount + ' × Canvas cap, zwart' : 'Je winkelmand is leeg.';
  }
  one('.summary').textContent = text;
}
document.querySelectorAll('.try').forEach(button => button.addEventListener('click', () => {
  demo = Number(button.dataset.demo);
  interaction.innerHTML = examples[demo];
  if (demo === 2) {
    amount++;
    one('#less').onclick = () => { amount--; refresh(); };
    one('#more').onclick = () => { amount++; refresh(); };
  }
  refresh();
  dialog.showModal();
}));
interaction.addEventListener('input',refresh);
one('#dismiss').onclick = () => dialog.close();
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
one('#transfer').onclick = () => {
  dialog.close();
  const field = request.elements.vraag;
  if (!field.value.trim() || field.value === lastSuggestion) {
    field.value = 'Ik wil graag een eerste schets met ' + wishes[demo] + '.';
    lastSuggestion = field.value;
    one('#fallback').hidden = true;
  }
  location.hash = 'contact';
  request.elements.naam.focus({preventScroll:true});
};

const fallback = one('#fallback');
function message() {
  const values = request.elements;
  return ['Hoi Silas,', '', values.vraag.value.trim(), '',
    values.site.value.trim() ? 'Mijn website: ' + values.site.value.trim() + '\n' : '',
    'Groet,', values.naam.value.trim()].join('\n');
}
request.addEventListener('input', event => {
  if (event.target.name) event.target.setCustomValidity('');
  fallback.hidden = true;
});
request.addEventListener('submit', event => {
  event.preventDefault();
  for (const field of [request.elements.naam,request.elements.vraag]) {
    if (!field.value.trim()) {
      field.setCustomValidity('Vul dit veld in.');
      field.reportValidity();
      return;
    }
  }
  one('.copy span').textContent = 'Kopieer aanvraag';
  one('#fallback textarea').hidden = true;
  fallback.hidden = false;
  location.href = 'mailto:silasbolks@gmail.com?subject=' + encodeURIComponent('Schets aanvragen bij Silas Studio') + '&body=' + encodeURIComponent(message());
});
one('.copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(message());
    one('.copy span').textContent = 'Aanvraag gekopieerd';
  } catch {
    const field = one('#fallback textarea');
    field.hidden = false;
    field.value = message();
    field.select();
  }
};

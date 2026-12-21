'use strict';

const get = selector => document.querySelector(selector);
const light = get('#light');
const root = document.documentElement;
const keepsake = get('#keepsake');

function setSky(night) {
  root.dataset.sky = night ? 'night' : 'day';
  const label = night ? 'Switch to daylight' : 'Switch to night';
  light.setAttribute('aria-label', label);
  light.title = label;
  keepsake.href = night ? 'assets/art/moonlight.webp' : 'assets/art/rooftop.webp';
  keepsake.download = night ? 'Bengaluru-by-night.webp' : 'Bengaluru-by-day.webp';
  get('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--sky').trim();
}

setSky(root.dataset.sky === 'night');
light.hidden = false;
light.addEventListener('click', () => {
  setSky(root.dataset.sky !== 'night');
  try { localStorage.setItem('sweekar-sky', root.dataset.sky); } catch { /* Storage is optional. */ }
});

const toggle = get('.menu-toggle');
const menu = get('#menu');
const narrow = window.matchMedia('(max-width: 820px)');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
function updateLayout() {
  // In the compact layout, Tab should go from the menu button to the links.
  const controls = toggle.parentElement;
  if (narrow.matches) controls.after(menu);
  else controls.before(menu);
  toggle.hidden = !narrow.matches;
  setMenu(false);
}

toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!toggle.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});
updateLayout();
narrow.addEventListener('change', updateLayout);

const story = get('#story');
const projects = Array.from(document.querySelectorAll('.project'));
let current = 0;
let opener;

function readProject(index) {
  current = index;
  const project = projects[current];
  get('#story-art').replaceChildren(project.querySelector('.illustration').cloneNode(true));
  get('#story-title').textContent = project.querySelector('h3').textContent.trim();
  get('#story-body').replaceChildren(project.nextElementSibling.content.cloneNode(true));
  get('#repo-link').href = project.href;
  if (!story.open) story.showModal();
  story.scrollTop = 0;
  get('.close').focus({ preventScroll: true });
}

// With scripts disabled or a modified click, every project still opens its source.
if (typeof story.showModal === 'function') {
  projects.forEach((project, index) => {
    project.setAttribute('aria-haspopup', 'dialog');
    project.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      opener = project;
      readProject(index);
    });
  });
  get('#next').addEventListener('click', () => readProject((current + 1) % projects.length));
  get('.close').addEventListener('click', () => story.close());
  story.addEventListener('click', event => {
    if (event.target === story) story.close();
  });
  story.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}

const clock = get('#clock');
const time = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true
});
const year = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', year: 'numeric' });
function tick() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = time.format(now) + ' IST';
  get('#year').textContent = year.format(now);
  setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
}
tick();

const copy = get('#copy-email');
const address = get('.address a');
const copied = get('#copied');
let noticeTimer;
copy.hidden = false;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    copied.textContent = 'Email address copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address.firstChild);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copied.textContent = 'Email selected. Use Copy to save it.';
  }
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { copied.textContent = ''; }, 3200);
});

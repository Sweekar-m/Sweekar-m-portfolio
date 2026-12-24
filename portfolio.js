'use strict';

const get = (selector) => document.querySelector(selector);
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
document.addEventListener('click', (event) => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', (event) => {
  if (!toggle.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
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
  const art = project.querySelector('.illustration').cloneNode(true);
  art.removeAttribute('style');
  get('#story-art').replaceChildren(art);
  story.style.setProperty('--accent', getComputedStyle(project).getPropertyValue('--accent'));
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
    project.addEventListener('click', (event) => {
      if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      opener = project;
      readProject(index);
    });
  });
  get('#next').addEventListener('click', () => readProject((current + 1) % projects.length));
  get('.close').addEventListener('click', () => story.close());
  story.addEventListener('click', (event) => {
    if (event.target === story) story.close();
  });
  story.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}

const clock = get('#clock');
const time = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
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
  noticeTimer = setTimeout(() => {
    copied.textContent = '';
  }, 3200);
});

// Tilt the artwork under a mouse without moving the text or the hit target.
const tiltEnabled = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
projects.forEach((project) => {
  const art = project.querySelector('.illustration');
  project.addEventListener('pointermove', (event) => {
    if (!tiltEnabled.matches) return;
    const box = project.getBoundingClientRect();
    art.style.setProperty('--tiltX', (0.5 - (event.clientY - box.top) / box.height) * 12 + 'deg');
    art.style.setProperty('--tiltY', ((event.clientX - box.left) / box.width - 0.5) * 15 + 'deg');
  });
  project.addEventListener('pointerleave', () => {
    art.style.removeProperty('--tiltX');
    art.style.removeProperty('--tiltY');
  });
});

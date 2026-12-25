'use strict';

// The real section positions are the camera stops. Native scrolling, anchors,
// keyboard navigation and history all use the same coordinates.
const flight = (() => {
  const main = document.querySelector('main');
  const stage = document.querySelector('#universe');
  const hero = document.querySelector('#home');
  const work = document.querySelector('#work');
  const about = document.querySelector('#about');
  const contact = document.querySelector('#contact');
  const route = work.querySelector('.course');
  const trail = route.querySelector('.trail');
  const craft = route.querySelector('.craft');
  const stops = [...route.querySelectorAll('a')];
  const entries = [...work.querySelectorAll('article')];
  const hud = hero.querySelector('.hud');
  const headings = work.querySelector('.section-head');
  // Sample the small SVG once. Reading SVG geometry after changing
  // styles used to force a synchronous layout on each scroll event.
  const pathLength = trail.getTotalLength();
  const points = Array.from({ length: 201 }, (_, i) => trail.getPointAtLength((i * pathLength) / 200));
  const accents = entries.map((el) => getComputedStyle(el).getPropertyValue('--accent'));
  let lastT = -1,
    previousY = -1;
  const enabled = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 570px)');
  const compact = matchMedia('(max-width:740px),(max-aspect-ratio:9/10)');
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const ease = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const blend = (x, y, t) => x + (y - x) * t;
  let offsets = [],
    height,
    bottom,
    end,
    queued = 0,
    current = -1;
  const state = { enabled: false, step: 0, mix: 0, fly: 0, exit: 0, world: 0, refresh: () => {} };
  const backgrounds = entries.map((article, i) => {
    const layer = document.createElement('div');
    layer.style.backgroundImage = 'url("assets/world' + (i + 1) + '.webp")';
    layer.className = 'still';
    stage.prepend(layer);
    return layer;
  });
  function navigate(progress) {
    const t = clamp((progress - 1) / 2);
    if (t === lastT) return;
    lastT = t;
    const sample = Math.min(199, Math.floor(t * 200));
    const start = points[sample],
      next = points[sample + 1];
    const point = {
      x: blend(start.x, next.x, t * 200 - sample),
      y: blend(start.y, next.y, t * 200 - sample),
    };
    const angle = (Math.atan2(next.y - start.y, next.x - start.x) * 180) / Math.PI;
    craft.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ') rotate(' + angle + ')');
    trail.style.strokeDashoffset = 1 - t;
    const nearest = Math.round(2 * t);
    if (nearest !== current) {
      current = nearest;
      stops.forEach((link, i) => {
        if (i === nearest) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      headings.style.setProperty('--accent', accents[current]);
    }
  }
  function update() {
    if (queued) cancelAnimationFrame(queued);
    queued = 0;
    if (!state.enabled) return;
    const y = Math.max(0, scrollY);
    const scrolling = previousY >= 0 && previousY !== y;
    previousY = y;
    let segment = 0;
    while (segment < 3 && y >= offsets[segment + 1]) segment++;
    const fraction = clamp((y - offsets[segment]) / (offsets[segment + 1] - offsets[segment]));
    const p = segment + fraction;
    // Respond to the first pixel of a swipe without losing the soft arrival.
    const t = blend(fraction, ease(fraction), 0.68);
    const fly = Math.sin(Math.PI * t);
    const exit = ease(p - 3);
    const small = compact.matches;
    state.step = p;
    state.fly = fly;
    state.exit = exit;
    state.mix = segment === 0 ? t : 1;
    state.world = Math.min(2, Math.max(0, segment - 1 + t));
    const left = segment === 0 ? 0.749 : segment === 2 ? 0.765 : 0.235;
    const right = segment % 2 === 0 ? 0.235 : 0.765;
    state.x = small ? 0.5 : blend(left, right, t);
    state.y = small
      ? blend(height < 760 ? 0.735 : 0.695, 0.69, state.mix)
      : blend(0.48, 0.51, state.mix);
    state.y += (small ? -0.09 : 0.055) * fly + exit * 0.41;
    state.zoom =
      (1 + state.mix * (small ? -0.02 : 0.075)) * (1 - (small ? 0.52 : 0.68) * fly) * (1 + exit * 0.6);
    state.travel = segment + t;
    const visible = 1 - ease((p - 3.18) / 0.74);
    stage.style.opacity = visible;
    stage.style.visibility = visible ? 'visible' : 'hidden';
    hero.style.setProperty('--away', ease(p / 0.35));
    hero.classList.toggle('passed', p > 0.34);
    hud.style.visibility = p > 0.34 ? 'hidden' : '';
    headings.style.opacity = ease((p - 0.67) / 0.26) * (1 - ease((p - 3.08) / 0.32));
    headings.style.visibility = p < 0.67 || p > 3.4 ? 'hidden' : '';
    navigate(p);
    for (const [i, article] of entries.entries()) {
      const delta = p - (i + 1);
      const opacity = 1 - ease((Math.abs(delta) - 0.19) / 0.31);
      article.style.setProperty('--show', opacity);
      article.classList.toggle('passing', opacity < 0.12);
      article.style.setProperty(
        '--shift',
        Math.max(-1, Math.min(1, delta)) * height * (small ? 0.74 : 0.52) + 'px',
      );
    }
    // On devices without WebGL, cross-fade the static captures on the same route.
    if (!stage.classList.contains('live')) {
      const world = blend(state.manual || 0, state.world, state.mix);
      backgrounds.forEach((el, i) => {
        el.style.opacity = clamp(1 - Math.abs(i - world));
        el.style.transform =
          'translate3d(' +
          (state.x - 0.5) * 100 +
          '%,' +
          (state.y - 0.5) * 100 +
          '%,0) scale(' +
          state.zoom +
          ')';
      });
    }
    const reveal = clamp((y + height - offsets[4]) / (height * 0.72));
    about.style.setProperty('--reveal', reveal);
    const rise = clamp((y + height - bottom) / Math.max(1, end + height - bottom));
    contact.style.setProperty('--rise', ease(rise));
    state.refresh(scrolling);
  }
  function measure() {
    state.enabled = enabled.matches;
    main.classList.toggle('travelling', state.enabled);
    if (!state.enabled) {
      for (const el of [stage, headings, hero.querySelector('.hud')]) {
        el.style.removeProperty('opacity');
        el.style.removeProperty('visibility');
      }
      state.mix = state.fly = state.exit = state.step = state.travel = 0;
      state.refresh();
      return;
    }
    const top = (el) => el.getBoundingClientRect().top + scrollY;
    offsets = [0, ...entries.map(top), top(about)];
    height = stage.clientHeight;
    bottom = top(contact);
    end = document.documentElement.scrollHeight - innerHeight;
    update();
  }
  function queue() {
    if (!queued && state.enabled) queued = requestAnimationFrame(update);
  }
  // A Tab press can land on a project between camera stops. Centre its
  // section so the focused link and the correct planet stay together.
  work.addEventListener('focusin', (event) => {
    if (!state.enabled || !event.target.matches(':focus-visible')) return;
    const article = event.target.closest('article');
    if (article && Math.abs(article.getBoundingClientRect().top) > height * 0.2)
      article.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  window.addEventListener('scroll', queue, { passive: true });
  // Mobile browser toolbars change innerHeight repeatedly while scrolling.
  // ResizeObserver already tracks real changes to the svh section heights.
  compact.addEventListener('change', measure);
  window.addEventListener('pageshow', measure);
  enabled.addEventListener('change', measure);
  new ResizeObserver(measure).observe(main);
  document.fonts.ready.then(measure);
  state.update = queue;
  state.flush = () => {
    if (queued) update();
  };
  measure();
  return state;
})();

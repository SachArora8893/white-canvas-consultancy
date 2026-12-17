(() => {
  const one = selector => document.querySelector(selector);
  const menu = one('#menu'), nav = one('#navigation');
  function expand(open) {
    nav.classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if(open) nav.querySelector('a').focus();
  }
  menu.onclick = () => expand(!nav.classList.contains('expanded'));
  nav.onclick = () => expand(false);
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && nav.classList.contains('expanded')) {
      expand(false);
      menu.focus();
    }
  });
  if (!one('#rail')) return;
  document.documentElement.classList.add('has-drawers');
  document.querySelectorAll('.service').forEach(card => {
    card.tabIndex = 0;
    card.setAttribute('role','button');
    card.onkeydown = e => {
      if(['Enter',' '].includes(e.key)) { e.preventDefault(); card.click(); one('#drawer button')?.focus(); }
    };
  });
  const modelToggle = one('#model-toggle');
  if (modelToggle) modelToggle.onclick = () => {
    modelToggle.setAttribute('aria-expanded', String(modelToggle.getAttribute('aria-expanded') !== 'true'));
  };

  const rail = one('#rail'), toggle = one('#toggle');
  const track = rail.firstElementChild;
  const duplicate = track.cloneNode(true);
  duplicate.setAttribute('aria-hidden','true');
  rail.append(duplicate);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false, touching = false, last = 0, remainder = 0;
  function state() {
    toggle.hidden = motion.matches;
    toggle.textContent = paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', toggle.textContent + ' selected experience');
    duplicate.hidden = motion.matches;
  }
  function step(direction) {
    paused = true;
    state();
    const width = track.offsetWidth;
    const x = rail.scrollLeft % width;
    const start = track.getBoundingClientRect().left;
    const points = Array.from(track.children, item => item.getBoundingClientRect().left - start);
    const end = rail.scrollWidth - rail.clientWidth;
    let target;
    if (motion.matches) {
      target = direction > 0
        ? (x >= end - 2 ? 0 : Math.min(end, points.find(pos => pos > x + 2) ?? end))
        : (points.reverse().find(pos => pos < x - 2) ?? end);
    } else if (direction > 0) {
      rail.scrollLeft = x;
      target = points.find(pos => pos > x + 2) ?? width;
    } else {
      target = points.reverse().find(pos => pos < x - 2);
      rail.scrollLeft = target === undefined ? x + width : x;
      target ??= points[0];
    }
    rail.scrollTo({left:target,behavior:motion.matches ? 'instant' : 'smooth'});
  }
  one('#previous').onclick = () => step(-1);
  one('#next').onclick = () => step(1);
  rail.onkeydown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    }
  };
  motion.onchange = state;
  toggle.onclick = () => { paused = !paused; state(); };
  state();
  rail.addEventListener('touchstart',()=> touching = true,{passive:true});
  for(const name of ['touchend','touchcancel']) rail.addEventListener(name,()=> {touching=false;paused=true;state()});
  function animate(now) {
    const elapsed = Math.min(now-last,60);
    last = now;
    if (!paused && !touching && !motion.matches && !rail.matches(':hover, :focus-within') && rail.getBoundingClientRect().bottom > 0) {
      remainder += elapsed * .024;
      if(remainder >= 1) {
        rail.scrollLeft = (rail.scrollLeft + Math.floor(remainder)) % track.offsetWidth;
        remainder %= 1;
      }
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();

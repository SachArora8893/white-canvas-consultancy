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
  const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const list = one('#issues'), latest = one('#latest'), slug = list.dataset.slug;
  const sorted = [...editions].sort((a,b) => b.date.localeCompare(a.date));
  const shown = latest ? sorted.slice(0,1) : slug ? sorted.filter(i => i.slug === slug) : sorted;
  list.innerHTML = shown.map((issue,index) => {
    const link = '/clean-slate/' + issue.slug;
    const month = new Date(issue.date).toLocaleString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
    const title = esc(issue.headline);
    const cover = issue.available ? `<img src="${issue.cover}" alt="Clean Slate, issue ${issue.number}, ${month}. ${title}">` : '';
    const h = slug ? 'h1' : latest ? 'h3' : 'h2';
    return `<article class="issue ${index ? 'earlier' : ''}">${cover}<div>
      <small>Issue ${issue.number} · ${month}</small>
      <${h}>${slug ? title : '<a href="'+link+'">'+title+'</a>'}</${h}>
      <p>${esc(issue.summary)}</p><p class="topics">${issue.topics.map(esc).join(' · ')}</p>
      ${issue.available ? `<a class="under" href="${issue.pdf}" target="_blank" rel="noopener">Read edition</a> <a class="under" href="${issue.pdf}" download>Download PDF</a>` : `<span class="pending">PDF pending</span>`}
      ${slug ? '' : '<a class="under" href="'+link+'">Issue details</a>'}
      </div></article>`;
  }).join('');
  if (!latest) return;
  document.querySelectorAll('.service').forEach(card => {
    card.tabIndex = 0;
    card.setAttribute('role','button');
    card.onkeydown = e => {
      if(['Enter',' '].includes(e.key)) { e.preventDefault(); card.click(); one('#drawer button')?.focus(); }
    };
  });
  const records = matters.filter(m => m.visible);
  const rail = one('#rail'), toggle = one('#toggle');
  const track = document.createElement('div');
  track.innerHTML = records.filter(m => m.tickerPosition).sort((a,b)=>a.tickerPosition-b.tickerPosition).map(m =>
    `<div class="matter"><strong>${esc(m.headline)}</strong><span>${esc(m.description)}</span><small>${m.attribution.startsWith('Prior')?'Prior firm':'White Canvas'}</small></div>`
  ).join('');
  const duplicate = track.cloneNode(true);
  duplicate.setAttribute('aria-hidden','true');
  rail.append(track, duplicate);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false, touching = false, last = 0, remainder = 0;
  function state() {
    toggle.hidden = motion.matches;
    toggle.textContent = paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', toggle.textContent + ' selected experience');
    duplicate.hidden = motion.matches;
  }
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

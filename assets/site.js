/* ═══════════════════════════════════════════════════════════════
   SITE.JS — shared behaviour for every page
   (scroll progress, nav, reveal animations, scroll-spy, parallax)
   You normally never need to edit this file.
   ═══════════════════════════════════════════════════════════════ */
(function(){
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CFG = (typeof CONFIG !== 'undefined') ? CONFIG : {};

  /* ── Fill any [data-cfg] element from content.js ──
     data-cfg="name"        → text
     data-cfg-href="mailto" → href="mailto:<contactEmail>" */
  document.querySelectorAll('[data-cfg]').forEach(el => {
    const v = CFG[el.dataset.cfg];
    if (v) el.textContent = v;
  });
  document.querySelectorAll('[data-cfg-mailto]').forEach(el => {
    if (CFG.contactEmail){
      el.href = 'mailto:' + CFG.contactEmail;
      if (!el.textContent.trim()) el.textContent = CFG.contactEmail;
    }
  });
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  /* ── Split headlines into words for the staggered reveal ── */
  document.querySelectorAll('.split').forEach(el => {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = '1';
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3){
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR'){
          walk(n);
        }
      });
    };
    walk(el);
  });

  /* ── Reveal on scroll ── */
  const revealEls = () => document.querySelectorAll('[data-reveal]:not(.is-in), .split:not(.is-in)');
  // Stagger: children of [data-stagger] get increasing delays
  document.querySelectorAll('[data-stagger]').forEach(parent => {
    const step = parseFloat(parent.dataset.stagger) || 0.09;
    [...parent.querySelectorAll(':scope > [data-reveal]')].forEach((c, i) => c.style.setProperty('--d', (i * step) + 's'));
  });
  let io = null;
  if ('IntersectionObserver' in window && !reduceMotion){
    io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        // Clip reveals are watched through their parent (a fully clipped
        // element never counts as visible), so reveal the real target.
        (e.target._revealTarget || e.target).classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin:'0px 0px -8% 0px', threshold:0.12 });
  }
  function observeReveals(){
    revealEls().forEach(el => {
      if (!io){ el.classList.add('is-in'); return; }
      if (el.dataset.reveal === 'clip' && el.parentElement){
        el.parentElement._revealTarget = el; io.observe(el.parentElement);
      } else io.observe(el);
    });
  }
  window.SITE = { observeReveals };
  // Pages with a loader call SITE.start() when it lifts; others start now.
  window.SITE.start = observeReveals;
  if (!document.documentElement.classList.contains('has-loader')) observeReveals();

  /* ── Scroll: progress bar, nav state, parallax ── */
  const bar = document.querySelector('.progress');
  const nav = document.querySelector('.nav');
  const parallax = [...document.querySelectorAll('[data-parallax]')];
  let lastY = window.scrollY, ticking = false;

  function onScroll(){
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (nav){
      nav.classList.toggle('is-scrolled', y > 24);
      nav.classList.toggle('is-hidden', y > 400 && y > lastY + 4);
      if (y < lastY - 4) nav.classList.remove('is-hidden');
    }
    if (!reduceMotion){
      const vh = window.innerHeight;
      parallax.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const speed = parseFloat(el.dataset.parallax) || 0.15;
        const offset = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.setProperty('--py', offset.toFixed(1) + 'px');
      });
    }
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking){ requestAnimationFrame(onScroll); ticking = true; } }, { passive:true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ── Scroll-spy: highlight the nav link for the section in view ── */
  const links = [...document.querySelectorAll('.nav__links a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window){
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(a => {
          const on = a.getAttribute('href') === '#' + e.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin:'-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
  }
})();

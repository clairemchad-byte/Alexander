/* ═══════════════════════════════════════════════════════════════
   HOME.JS — home page behaviour (fills the page from content.js,
   intro loader, form, events, resources, phone pop-up, effects).
   You normally never need to edit this file.
   ═══════════════════════════════════════════════════════════════ */
(function(){
const $ = id => document.getElementById(id);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Makes any config text safe to place inside HTML, so a stray
   < or " in content.js can never break the page. */
function esc(s){
  return String(s ?? "").replace(/[&<>"']/g,
    c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
/* Escapes, then turns *words* into <em>words</em> (italic accent). */
function accent(s){ return esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>'); }

const ICONS = {
  training:'<svg viewBox="0 0 24 24"><path d="M3 9l9-5 9 5-9 5-9-5Z"/><path d="M7 11v5c0 1.5 2.5 3 5 3s5-1.5 5-3v-5"/></svg>',
  mentorship:'<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M2.5 20c0-3.5 2.6-6 5.5-6s5.5 2.5 5.5 6"/><path d="M14 20c0-2.6 1.4-4.6 3-4.6s4 1.6 4 4.6"/></svg>',
  advocacy:'<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/></svg>',
};
const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/* ════════════════════════════════════════════
   INTRO — filled from content.js
   ════════════════════════════════════════════ */
function populate(){
  const name = CONFIG.name || "";
  $('i-headline').innerHTML = accent(CONFIG.headline || CONFIG.tagline || "");
  if (CONFIG.eyebrow) $('i-eyebrow').textContent = CONFIG.eyebrow;
  $('i-greeting').textContent = CONFIG.greeting || "";
  $('i-greeting-2').textContent = CONFIG.greeting || "";
  $('i-consent').textContent = "I agree that " + name + " may store this information and contact me.";
  if (CONFIG.photo){ $('i-photo').src = CONFIG.photo; $('i-photo').alt = "Portrait of " + name; }

  // Statement: the tagline, split into words that light up on scroll
  const st = $('i-statement');
  (CONFIG.statement || CONFIG.tagline || "").split(/\s+/).filter(Boolean).forEach((w, i, arr) => {
    const s = document.createElement('span'); s.className = 'sw'; s.textContent = w;
    st.appendChild(s); if (i < arr.length - 1) st.appendChild(document.createTextNode(' '));
  });
  if (CONFIG.bio) $('i-bio').textContent = CONFIG.bio; else $('i-bio').remove();

  // Hero buttons + Connect contact list, from the social links
  const ctas = $('i-ctas'), list = $('i-contacts');
  (CONFIG.socials || []).forEach(s => {
    const label = s.label || "";
    // Hero: ghost buttons
    const hb = document.createElement(s.phone ? 'button' : 'a');
    hb.className = 'btn btn--ghost'; hb.textContent = label;
    if (s.phone){ hb.type = 'button'; hb.addEventListener('click', () => openPhone(s.phone)); }
    else hb.href = s.url;
    ctas.appendChild(hb);

    // Contact list row
    const li = document.createElement('li'); li.setAttribute('data-reveal', '');
    const row = document.createElement(s.phone ? 'button' : 'a');
    if (s.phone){ row.type = 'button'; row.addEventListener('click', () => openPhone(s.phone)); }
    else row.href = s.url;
    const shown = s.phone || String(s.url || "").replace(/^mailto:|^tel:|^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
    row.innerHTML = '<span><small>' + esc(label) + '</small>' + esc(shown) + '</span><span class="go">' + ARROW + '</span>';
    li.appendChild(row); list.appendChild(li);
  });

  // Dropdown choices
  const sel = $('f-met');
  (CONFIG.meetingPlaces || []).forEach(p => {
    const o = document.createElement('option'); o.textContent = p; sel.appendChild(o);
  });

  // Loader caption + marquee use the focus-area titles
  const areas = focusAreas();
  if (areas.length) $('loader-words').textContent = areas.map(a => a.title).join(' · ');
  buildMarquee(areas.map(a => a.title).concat(['Lived experience']));
  renderFocus(areas);
}

function focusAreas(){
  return (CONFIG.focusAreas && CONFIG.focusAreas.length) ? CONFIG.focusAreas : [];
}

/* ════════════════════════════════════════════
   FOCUS AREAS — bento cards
   ════════════════════════════════════════════ */
function renderFocus(areas){
  const wrap = $('focus-list');
  if (!areas.length){ wrap.closest('section').remove(); return; }
  wrap.innerHTML = areas.map((a, i) => `
    <article class="fcard" data-reveal>
      <div class="fcard__num"><span>${String(i + 1).padStart(2, '0')}</span>
        <span class="fcard__icon" aria-hidden="true">${ICONS[a.icon] || ICONS.star}</span></div>
      <div><h3 class="h3">${esc(a.title)}</h3><p>${esc(a.description)}</p></div>
    </article>`).join("");

  // Gentle 3D tilt + light that follows the pointer (desktop only)
  if (reduceMotion || !window.matchMedia('(hover:hover)').matches) return;
  wrap.querySelectorAll('.fcard').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((.5 - y) * 7).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (x * 100) + '%');
      card.style.setProperty('--my', (y * 100) + '%');
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  });
}

/* ════════════════════════════════════════════
   MARQUEE — speeds up and flips with your scroll
   ════════════════════════════════════════════ */
function buildMarquee(words){
  const track = $('marquee');
  const group = () => {
    const g = document.createElement('div'); g.className = 'marquee__group';
    for (let k = 0; k < 2; k++) words.forEach(w => {
      const it = document.createElement('span'); it.className = 'marquee__item';
      it.innerHTML = esc(w) + '<img src="butterfly.png" alt="">';
      g.appendChild(it);
    });
    return g;
  };
  track.appendChild(group()); track.appendChild(group());
  if (reduceMotion) return;

  let x = 0, dir = -1, boost = 0, lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const dy = window.scrollY - lastY; lastY = window.scrollY;
    if (Math.abs(dy) > 1) dir = dy > 0 ? -1 : 1;
    boost = Math.min(Math.abs(dy) * 0.6, 18);
  }, { passive:true });
  (function tick(){
    const w = track.firstChild.offsetWidth || 1;
    x += dir * (0.6 + boost); boost *= 0.92;
    if (x <= -w) x += w; if (x > 0) x -= w;
    track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    requestAnimationFrame(tick);
  })();
}

/* ════════════════════════════════════════════
   STATEMENT — words light up as you scroll
   ════════════════════════════════════════════ */
function statementScroll(){
  const st = $('i-statement'); const words = [...st.querySelectorAll('.sw')];
  if (reduceMotion){ words.forEach(w => w.classList.add('on')); return; }
  const update = () => {
    const r = st.getBoundingClientRect(), vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };
  window.addEventListener('scroll', () => requestAnimationFrame(update), { passive:true });
  update();
}

/* ════════════════════════════════════════════
   EVENTS — render + auto-hide past dates
   ════════════════════════════════════════════ */
function renderEvents(){
  const list = $('events-list');
  const today = new Date(); today.setHours(0,0,0,0);
  const upcoming = (CONFIG.events || [])
    .filter(e => new Date(e.date + "T00:00:00") >= today)
    .sort((a,b) => a.date.localeCompare(b.date));
  if (!upcoming.length){ $('events-empty').hidden = false; list.remove(); return; }
  list.innerHTML = upcoming.map(e => {
    const d = new Date(e.date + "T00:00:00");
    const day = d.toLocaleDateString('en-US', {day:'numeric'});
    const mon = d.toLocaleDateString('en-US', {month:'short'}) + ' · ' + d.toLocaleDateString('en-US', {weekday:'short'});
    return `<li class="event">
      <div class="event__date"><b>${day}</b><span>${mon}</span></div>
      <div>
        ${e.label ? `<span class="badge">${esc(e.label)}</span>` : ""}
        <h3 class="h3">${esc(e.name)}</h3>
        <div class="meta">${e.time ? esc(e.time) : ""}${e.time && e.location ? " · " : ""}${e.location ? esc(e.location) : ""}</div>
        ${e.description ? `<p>${esc(e.description)}</p>` : ""}
      </div>
      ${e.link ? `<a class="btn btn--ghost" href="${esc(e.link)}" target="_blank" rel="noopener">Details <span class="arr">→</span></a>` : "<span></span>"}
    </li>`;
  }).join("");
}

/* ════════════════════════════════════════════
   RESOURCES — render grouped by category
   ════════════════════════════════════════════ */
function renderResources(){
  const list = $('resources-list');
  const res = CONFIG.resources || [];
  const cats = [...new Set(res.map(r => r.category))];
  list.innerHTML = cats.map(cat =>
    `<div class="cat-label">${esc(cat)}</div><div class="resgrid">` +
    res.filter(r => r.category === cat).map(r =>
      `<a class="rescard" href="${esc(r.link)}" target="_blank" rel="noopener">
        <span class="thumb" aria-hidden="true">${esc(r.icon) || "🔗"}</span>
        <h3 class="h3">${esc(r.title)}</h3>
        <p>${esc(r.description)}</p>
        <span class="more">Open ${ARROW}</span>
      </a>`).join("") + `</div>`
  ).join("");
}

/* ════════════════════════════════════════════
   COMING SOON — driven by CONFIG.comingSoon
   ════════════════════════════════════════════ */
function applyComingSoon(){
  const flags = CONFIG.comingSoon || {};
  [["events", "events-body"], ["resources", "resources-body"]].forEach(([key, id]) => {
    if (!flags[key]) return;
    const link = document.querySelector('.nav__links a[data-soon="' + key + '"]');
    if (link){ const t = document.createElement('span'); t.className = 'soon-dot'; t.textContent = 'soon'; link.appendChild(t); }
    const body = $(id);
    body.innerHTML = `<div class="soon">
      <img class="soon__fly" src="butterfly.png" alt="">
      <div>
        <span class="pill"><i></i>Coming soon</span>
        <strong>${key === 'events' ? 'The calendar is filling up.' : 'A curated library is on its way.'}</strong>
        <p>I’m still putting this together — check back shortly. In the meantime, I’d love to hear from you.</p>
      </div>
      <a class="btn ${key === 'resources' ? 'btn--light' : ''}" href="#connect">Say hello <span class="arr">→</span></a>
    </div>`;
  });
}

/* ════════════════════════════════════════════
   FORM — validation, loading, error, success,
   duplicate-click prevention.
   ════════════════════════════════════════════ */
const form = $('connect-form');
const errBox = $('form-error');
const okBox = $('form-success');
const btn = $('submit-btn');
let sending = false;
const PAGE_LOADED = Date.now(); // used by the minimum-time spam check

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (sending) return;                      // blocks duplicate taps
  errBox.style.display = 'none';

  const name = $('f-name').value.trim();
  const email = $('f-email').value.trim();
  const consent = $('f-consent').checked;
  const problems = [];
  if (!name) problems.push("your name");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push("a valid email");
  if (!consent) problems.push("the consent checkbox");
  if (problems.length){
    errBox.textContent = "Please add " + problems.join(", ") + " and try again.";
    errBox.style.display = 'block';
    return;
  }
  if ($('f-hp').value) return;                       // bot caught by honeypot
  if (Date.now() - PAGE_LOADED < 3000) return;       // real people take > 3 s

  if (!CONFIG.formEndpoint){
    errBox.textContent = "This form isn’t connected yet — please reach out using the email or phone links instead.";
    errBox.style.display = 'block';
    return;
  }

  sending = true;
  btn.disabled = true; btn.classList.add('loading');
  $('btn-text').textContent = "Sending…";

  try {
    // "text/plain" keeps the request simple so the browser doesn't block it.
    const res = await fetch(CONFIG.formEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        name, email,
        phone: $('f-phone').value.trim(),
        met: $('f-met').value,
        note: $('f-note').value.trim(),
        company: $('f-hp').value // honeypot
      })
    });
    const result = await res.json();
    if (!result.ok) throw new Error(result.error || "Send failed");
    $('form-wrap').style.display = 'none';
    okBox.style.display = 'block';
    okBox.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
  } catch (e) {
    errBox.textContent = "Something went wrong sending your info. Please try again in a moment.";
    errBox.style.display = 'block';
  } finally {
    sending = false;
    btn.disabled = false; btn.classList.remove('loading');
    $('btn-text').textContent = "Send";
  }
});

/* ════════════════════════════════════════════
   PHONE POP-UP
   ════════════════════════════════════════════ */
const phOverlay = $('phone-overlay');
const phCopyBtn = $('phone-copy');
let lastFocus = null;
function openPhone(number){
  lastFocus = document.activeElement;
  $('phone-num').textContent = number;
  $('phone-call').href = 'tel:' + number.replace(/[^\d+]/g,'');
  phCopyBtn.textContent = 'Copy number';
  phOverlay.hidden = false;
  phCopyBtn.focus();
}
function closePhone(){ phOverlay.hidden = true; if (lastFocus) lastFocus.focus(); }
phCopyBtn.addEventListener('click', async () => {
  const number = $('phone-num').textContent;
  try { await navigator.clipboard.writeText(number); phCopyBtn.textContent = '✓ Copied'; }
  catch (e) { prompt('Copy the number:', number); }
});
$('phone-close').addEventListener('click', closePhone);
phOverlay.addEventListener('click', ev => { if (ev.target === phOverlay) closePhone(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !phOverlay.hidden) closePhone(); });

/* ════════════════════════════════════════════
   3-SECOND INTRO LOADER
   ════════════════════════════════════════════ */
function runLoader(){
  const root = document.documentElement;
  const start = () => window.SITE && window.SITE.start();
  if (!root.classList.contains('has-loader')){ return; }
  const loader = $('loader'), count = $('loader-count');
  const DURATION = 3000;
  const t0 = performance.now();
  (function tick(now){
    const p = Math.min(1, (now - t0) / DURATION);
    const eased = 1 - Math.pow(1 - p, 3);
    count.textContent = String(Math.round(eased * 100)).padStart(2, '0');
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
  setTimeout(() => {
    try { sessionStorage.setItem('ea-intro', '1'); } catch(e){}
    window.scrollTo(0, 0);
    loader.classList.add('is-done');
    root.classList.add('loader-out');
    setTimeout(start, 250);                       // hero animates in as the curtain lifts
    setTimeout(() => { loader.remove(); root.classList.remove('has-loader', 'loader-out'); }, 1100);
  }, DURATION);
}

populate();
renderEvents();
renderResources();
applyComingSoon();
statementScroll();
runLoader();
})();

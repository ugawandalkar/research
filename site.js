// Light/dark switch, remembered in this browser.
const root = document.documentElement;
const themeBtn = document.getElementById('theme');
const label = () => { themeBtn.textContent = root.dataset.theme === 'light' ? 'dark' : 'light'; };
label();
themeBtn.hidden = false;
themeBtn.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  label();
};

// Clips play only while on screen. Each gets a pause button.
// Visitors who ask for reduced motion see a still until they press Play.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const seen = new IntersectionObserver(entries => {
  for (const { target: v, isIntersecting } of entries) {
    v.onScreen = isIntersecting;
    if (isIntersecting && !v.stopped) v.play().catch(() => {});
    else v.pause();
  }
}, { threshold: 0.15 });
for (const v of document.querySelectorAll('video')) {
  v.controls = false;
  v.stopped = still;
  const b = document.createElement('button');
  b.className = 'pause';
  const show = () => { b.textContent = v.stopped ? 'Play' : 'Pause'; b.setAttribute('aria-pressed', v.stopped); };
  b.onclick = () => { v.stopped = !v.stopped; v.stopped ? v.pause() : v.play().catch(() => {}); show(); };
  show();
  v.after(b);
  seen.observe(v);
}

// Field switch on the research page: swaps the clip but keeps the moment in time.
const field = document.getElementById('field');
if (field) for (const b of document.querySelectorAll('.fields button')) b.onclick = () => {
  const t = field.currentTime;
  for (const o of document.querySelectorAll('.fields button')) o.setAttribute('aria-pressed', o === b);
  field.poster = `media/field-${b.value}.jpg`;
  field.src = `media/field-${b.value}.mp4`;
  field.onloadedmetadata = () => { field.currentTime = t; if (!field.stopped) field.play().catch(() => {}); };
  field.load();
  document.getElementById('field-note').textContent = b.dataset.note;
};

// Publications: abstract and BibTeX panels, author lists, copy, search.
for (const b of document.querySelectorAll('.btns button')) b.onclick = () => {
  const open = b.getAttribute('aria-expanded') !== 'true';
  for (const o of b.parentElement.querySelectorAll('button')) {
    o.setAttribute('aria-expanded', 'false');
    document.getElementById(o.getAttribute('aria-controls')).hidden = true;
  }
  b.setAttribute('aria-expanded', open);
  document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
};
for (const b of document.querySelectorAll('.others')) b.onclick = () => {
  b.previousElementSibling.hidden = false;
  b.previousSibling.remove();
  b.remove();
};
for (const b of document.querySelectorAll('.copy')) b.onclick = async () => {
  try { await navigator.clipboard.writeText(b.previousElementSibling.textContent); b.textContent = 'Copied'; }
  catch { b.textContent = 'Select and copy'; }
  setTimeout(() => { b.textContent = 'Copy'; }, 1800);
};
const filter = document.getElementById('filter');
if (filter) filter.oninput = () => {
  const q = filter.value.trim().toLowerCase();
  let shown = 0;
  for (const ul of document.querySelectorAll('#paperlist .pubs')) {
    let n = 0;
    for (const li of ul.children) {
      const text = (li.textContent + ' ' + li.dataset.year).toLowerCase();
      const hit = q.split(/\s+/).every(w => text.includes(w));
      li.hidden = !hit; n += hit;
    }
    shown += n;
  }
  document.getElementById('nomatch').hidden = shown > 0;
};

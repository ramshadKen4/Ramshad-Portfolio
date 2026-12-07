const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};

/* Theme toggle */
const themeBtn = $('#theme');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const labelTheme = () => { themeBtn.textContent = isDark() ? 'Light' : 'Dark'; };
if (store.get('theme')) root.dataset.theme = store.get('theme');
labelTheme();
themeBtn.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  store.set('theme', root.dataset.theme);
  labelTheme();
});

/* Mobile menu */
const menu = $('#menu'), burger = $('#burger');
const setMenu = (open) => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Close' : 'Menu'; };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* Smooth scrolling for in-page links */
$$('a[href^="#"]:not(#open-mail)').forEach((a) => a.addEventListener('click', (e) => {
  const target = $(a.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  setMenu(false);
  target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
}));

/* Scroll progress and active nav link */
const sections = $$('main section');
function onScroll() {
  const max = root.scrollHeight - innerHeight;
  $('#progress').style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
  let current = sections[0].id;
  sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) current = s.id; });
  if (max > 0 && scrollY >= max - 4) current = sections[sections.length - 1].id;
  $$('#menu a').forEach((a) => a.classList.toggle('active', a.hash === '#' + current));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Typing animation */
const words = ['full stack web apps', 'React interfaces', 'Node.js APIs', 'MERN products'];
let w = 0, n = words[0].length, deleting = true;
function type() {
  n += deleting ? -1 : 1;
  $('#typed').textContent = words[w].slice(0, n);
  let wait = deleting ? 35 : 75;
  if (!deleting && n === words[w].length) { deleting = true; wait = 1800; }
  else if (deleting && n === 0) { deleting = false; w = (w + 1) % words.length; wait = 300; }
  setTimeout(type, wait);
}
if (!calm) setTimeout(type, 2000);

/* API console: dynamic content */
const data = {
  me: { name: 'Ramshad T P', role: 'Full stack developer', focus: 'MERN', experience: '3 years', city: 'Calicut' },
  stack: { frontend: ['React', 'Redux'], backend: ['Node.js', 'Express'], database: ['MongoDB', 'PostgreSQL', 'MySQL'], deploy: ['AWS', 'Docker', 'Heroku'] },
  contact: { email: 'ramshadken@gmail.com', github: 'ramshadKen4', linkedin: 'ramshad-ken' }
};
$$('.tabs button').forEach((b) => b.addEventListener('click', () => {
  $$('.tabs button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  $('#path').textContent = '/api/' + b.dataset.ep;
  $('#response').textContent = JSON.stringify(data[b.dataset.ep], null, 2);
}));

/* Project filter */
$$('.filters button').forEach((b) => b.addEventListener('click', () => {
  $$('.filters button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  $$('.project').forEach((p) => { p.hidden = b.dataset.filter !== 'all' && !p.dataset.tags.includes(b.dataset.filter); });
}));

/* Reveal on scroll */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: 0.1 });
  $$('.reveal').forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) io.observe(el); });
}

/* Copy buttons */
function copy(text, btn) {
  const label = btn.textContent;
  const done = (msg) => { btn.textContent = msg; setTimeout(() => { btn.textContent = label; }, 2000); };
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
    .then(() => done('Copied'), () => done('Copy failed, select the text'));
}
$$('.copy').forEach((b) => b.addEventListener('click', () => copy(b.dataset.copy, b)));

/* Form validation. There is no server, so a valid form prepares an email. */
const rules = {
  name: (v) => v.length >= 2 ? '' : 'Enter your name (at least 2 characters).',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email, like you@example.com.',
  message: (v) => v.length >= 10 ? '' : 'Write a message of at least 10 characters.'
};
function check(id) {
  const el = $('#' + id), error = rules[id](el.value.trim());
  $('#' + id + '-err').textContent = error;
  el.setAttribute('aria-invalid', !!error);
  el.setAttribute('aria-describedby', id + '-err');
  return !error;
}
let prepared = '';
Object.keys(rules).forEach((id) => {
  const el = $('#' + id);
  el.addEventListener('blur', () => { if (el.value) check(id); });
  el.addEventListener('input', () => {
    $('#result').hidden = true;
    if (el.getAttribute('aria-invalid') === 'true') check(id);
    if (id === 'message') $('#count').textContent = el.value.length + ' / 1000';
  });
});
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = Object.keys(rules).filter((id) => !check(id));
  $('#result').hidden = bad.length > 0;
  if (bad.length) return $('#' + bad[0]).focus();
  const [name, email, message] = Object.keys(rules).map((id) => $('#' + id).value.trim());
  const subject = 'Portfolio message from ' + name;
  prepared = `${message}\n\n${name}\n${email}`;
  $('#open-mail').href = `mailto:ramshadken@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(prepared)}`;
});
$('#copy-msg').addEventListener('click', (e) => copy(prepared, e.currentTarget));

$('#year').textContent = new Date().getFullYear();

/* Motion effects (skipped when the visitor prefers reduced motion) */
$$('.chips').forEach((list) => [...list.children].forEach((li, i) => li.style.setProperty('--i', i)));

const timeline = $('.timeline');
function fillTimeline() {
  const r = timeline.getBoundingClientRect();
  timeline.style.setProperty('--fill', Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height)));
}
addEventListener('scroll', fillTimeline, { passive: true });
fillTimeline();

if (!calm && 'IntersectionObserver' in window) {
  /* Count up numbers when they appear */
  $$('[data-count]').forEach((el) => {
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const end = +el.dataset.count, t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, Math.max(0, (t - t0) / 1200));
        el.textContent = Math.round(end * k);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    io.observe(el);
  });

  /* Floating network of connected dots behind the hero */
  const canvas = $('#net'), ctx = canvas.getContext('2d');
  let dots = [], W = 0, H = 0, visible = true, frame = 0;
  const mouse = { x: -999, y: -999 };
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    const ratio = devicePixelRatio || 1;
    canvas.width = W * ratio; canvas.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    dots = Array.from({ length: Math.min(70, Math.round(W / 18)) }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4
    }));
  }
  function line(a, b, reach) {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > reach) return;
    ctx.globalAlpha = (1 - d / reach) * 0.35;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = ctx.strokeStyle = getComputedStyle(root).getPropertyValue('--accent').trim();
    dots.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
      for (let j = i + 1; j < dots.length; j++) line(p, dots[j], 110);
      line(p, mouse, 170);
    });
    frame = visible ? requestAnimationFrame(draw) : 0;
  }
  size();
  addEventListener('resize', size);
  $('#home').addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  $('#home').addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }).observe($('#home'));
}

/* Mouse-only effects: card spotlight, 3D tilt, magnetic buttons */
if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const follow = (el, move, reset) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      move(e.clientX - r.left, e.clientY - r.top, r);
    });
    el.addEventListener('pointerleave', reset);
  };
  $$('.card').forEach((c) => follow(c, (x, y) => {
    c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
  }, () => c.style.setProperty('--mx', '-999px')));
  $$('.project, .console').forEach((c) => follow(c, (x, y, r) => {
    c.style.transform = `perspective(800px) rotateX(${(0.5 - y / r.height) * 7}deg) rotateY(${(x / r.width - 0.5) * 7}deg)`;
  }, () => { c.style.transform = ''; }));
  $$('.hero .btn').forEach((b) => follow(b, (x, y, r) => {
    b.style.translate = `${(x - r.width / 2) * 0.15}px ${(y - r.height / 2) * 0.25}px`;
  }, () => { b.style.translate = ''; }));
}

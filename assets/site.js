const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const all = (sel) => [...document.querySelectorAll(sel)];

if (!still) {
  // Name: each letter rises in turn. The full name stays readable to screen readers.
  const name = document.querySelector('h1');
  const words = name.textContent.trim().split(' ');
  name.setAttribute('aria-label', words.join(' '));
  name.textContent = '';
  let n = 0;
  words.forEach((word, w) => {
    if (w) name.append(' ');
    const box = document.createElement('span');
    box.className = 'word';
    box.ariaHidden = 'true';
    for (const letter of word) {
      const ch = document.createElement('span');
      ch.className = 'ch';
      ch.style.setProperty('--i', n++);
      ch.textContent = letter;
      box.append(ch);
    }
    name.append(box);
  });

  // The poem line arrives word by word
  const quote = document.querySelector('blockquote');
  const line = quote.textContent.trim().split(' ');
  quote.textContent = '';
  line.forEach((word, i) => {
    const w = document.createElement('span');
    w.className = 'w';
    w.style.setProperty('--i', i);
    w.textContent = word;
    quote.append(w, ' ');
  });

  all('.steps').forEach((list) => [...list.children].forEach((el, i) => el.style.setProperty('--i', i)));

  // Show things as they scroll into view
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      seen.unobserve(e.target);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  all('.reveal, .steps, blockquote').forEach((el) => seen.observe(el));

  // The hands lean a little toward or away from each other as the cursor moves
  const stage = document.querySelector('header');
  const [left, right] = all('.reach img');
  let at = [0, 0], to = [0, 0], moving = false;
  const step = () => {
    at = at.map((v, i) => v + (to[i] - v) * 0.07);
    left.style.setProperty('--gx', `${(-at[0]).toFixed(2)}px`);
    right.style.setProperty('--gx', `${at[0].toFixed(2)}px`);
    left.style.setProperty('--gy', `${at[1].toFixed(2)}px`);
    right.style.setProperty('--gy', `${(-at[1]).toFixed(2)}px`);
    moving = Math.abs(to[0] - at[0]) + Math.abs(to[1] - at[1]) > 0.05;
    if (moving) requestAnimationFrame(step);
  };
  const aim = (point) => {
    to = point;
    if (!moving) { moving = true; requestAnimationFrame(step); }
  };
  if (matchMedia('(hover: hover)').matches) {
    stage.addEventListener('pointermove', (e) => {
      aim([Math.abs(e.clientX / innerWidth - 0.5) * 26, (e.clientY / innerHeight - 0.5) * 12]);
    });
    stage.addEventListener('pointerleave', () => aim([0, 0]));
  }
}

// Red thread along the top shows how far down the page you are
const thread = document.querySelector('.thread');
const progress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  thread.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
addEventListener('scroll', progress, { passive: true });
progress();

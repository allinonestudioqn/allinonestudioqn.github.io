const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Header: which section is on screen, and how far the page has been read.
{
  const nav = document.querySelector('.top nav'), pill = nav.querySelector('.pill'), read = document.querySelector('.read');
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const targets = links.map(a => document.querySelector(a.hash));
  let current, held = false;

  const place = () => {
    pill.style.width = current ? current.offsetWidth + 'px' : 0;
    if (current) pill.style.transform = `translateX(${current.offsetLeft}px)`;
  };
  const mark = a => {
    if (a === current) return;
    current = a;
    links.forEach(l => { l.classList.toggle('on', l === a); l === a ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); });
    place();
    if (a) nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  };
  const spot = () => {
    const end = document.documentElement.scrollHeight - innerHeight;
    read.style.transform = `scaleX(${end > 0 ? Math.min(1, scrollY / end) : 0})`;
    if (held) return;
    const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 60;
    let i = -1;
    targets.forEach((t, k) => { if (t.getBoundingClientRect().top < line) i = k; });
    if (scrollY >= end - 4) i = targets.length - 1;
    mark(links[i]);
  };
  // A clicked link stays lit, even if its section is too short to reach the top, until the reader scrolls.
  links.forEach(a => a.addEventListener('click', () => { mark(a); held = true; }));
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, () => { held = false; }, { passive: true }));
  addEventListener('scroll', spot, { passive: true });
  addEventListener('resize', place);
  document.fonts?.ready.then(place);
  spot();
}

// Phones rise as they come into view. Without this script they are simply there.
{
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in-view'); seen.unobserve(e.target); }
  }), { threshold: .15 });
  document.querySelectorAll('.step .phone, .four li').forEach(p => {
    if (p.getBoundingClientRect().top > innerHeight) { p.classList.add('up'); seen.observe(p); }
  });
}

// The road winds past every step, and Sóc Bi walks it as the page scrolls.
{
  const box = document.querySelector('.road>.in');
  if (box) {
    const way = box.querySelector('.way'), walker = box.querySelector('.walker'), steps = [...box.querySelectorAll('.step')];
    const lines = [...way.querySelectorAll('path')], done = way.querySelector('.done');
    let points = [], at = 0, frame = 0;

    const build = () => {
      points = [];
      if (getComputedStyle(way).display === 'none') return;
      const mid = box.clientWidth / 2, first = steps[0].offsetTop;
      let d = `M${mid} ${first}`, y = first;
      steps.forEach((s, i) => {
        const end = s.offsetTop + s.offsetHeight, h = (end - y) / 3, side = i % 2 ? -62 : 62;
        d += `C${mid + side} ${y + h} ${mid + side} ${end - h} ${mid} ${end}`;
        y = end;
      });
      lines.forEach(p => p.setAttribute('d', d));
      const total = done.getTotalLength();
      done.style.strokeDasharray = total;
      for (let i = 0; i <= 400; i++) { const p = done.getPointAtLength(total * i / 400); points.push([p.x, p.y, total * i / 400]); }
      at = goal();
      draw();
    };
    // Where on the road the reader is: the point level with a line a little below the middle of the screen.
    const goal = () => {
      const y = innerHeight * .6 - box.getBoundingClientRect().top;
      let i = points.findIndex(p => p[1] >= y);
      if (i < 0) return points[points.length - 1][2];
      if (i === 0) return 0;
      const [a, b] = [points[i - 1], points[i]];
      return a[2] + (b[2] - a[2]) * (y - a[1]) / (b[1] - a[1]);
    };
    const draw = () => {
      const total = points[points.length - 1][2], p = done.getPointAtLength(at);
      done.style.strokeDashoffset = total - at;
      const hop = calm ? 0 : Math.abs(Math.sin(at / 26)) * 9;
      walker.style.transform = `translate(${p.x}px,${p.y - hop}px)`;
    };
    const tick = () => {
      const left = goal() - at;
      at = calm || Math.abs(left) < .5 ? goal() : at + left * .14;
      draw();
      frame = Math.abs(goal() - at) >= .5 ? requestAnimationFrame(tick) : 0;
    };
    addEventListener('scroll', () => { if (points.length && !frame) frame = requestAnimationFrame(tick); }, { passive: true });
    new ResizeObserver(build).observe(box);
  }
}

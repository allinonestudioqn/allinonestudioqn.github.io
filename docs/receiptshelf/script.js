{
  const nav = document.querySelector('.top nav'), pill = nav.querySelector('.pill');
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const targets = links.map(a => document.querySelector(a.hash));
  let current, held = false;

  const mark = a => {
    if (a === current) return;
    current = a;
    links.forEach(l => { l.classList.toggle('on', l === a); l === a ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); });
    place();
    if (a) nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
  };
  const place = () => {
    pill.style.width = current ? current.offsetWidth + 'px' : 0;
    if (current) pill.style.transform = `translateX(${current.offsetLeft}px)`;
  };
  // The section that has passed under the header is the current one.
  const spot = () => {
    if (held) return;
    const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 60;
    let i = -1;
    targets.forEach((t, k) => { if (t.getBoundingClientRect().top < line) i = k; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = targets.length - 1;
    mark(links[i]);
  };
  // A clicked link stays lit, even if its section is too short to reach the top, until the reader scrolls.
  links.forEach(a => a.addEventListener('click', () => { mark(a); held = true; }));
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, () => { held = false; }, { passive: true }));
  addEventListener('scroll', spot, { passive: true });
  addEventListener('resize', place);
  document.fonts?.ready.then(place);
  spot();

  // Phones rise as they come into view. Without this script they are simply there.
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in-view'); seen.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.step .phone').forEach(p => {
    if (p.getBoundingClientRect().top > innerHeight) { p.classList.add('up'); seen.observe(p); }
  });
}

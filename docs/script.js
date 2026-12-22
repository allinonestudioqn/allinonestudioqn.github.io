(function(){
  var d=document,root=d.documentElement,rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.remove('no-js');
  // Mobile menu
  var btn=d.querySelector('.menu-btn'),nav=d.getElementById('nav');
  if(btn&&nav){
    btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
    nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'){nav.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
  }
  // Header state + scroll progress (one rAF-throttled handler)
  var header=d.querySelector('header.site'),bar=d.querySelector('.progress'),ticking=false;
  function onScroll(){
    ticking=false;
    var y=window.scrollY,h=root.scrollHeight-window.innerHeight;
    if(header)header.classList.toggle('scrolled',y>12);
    if(bar)bar.style.transform='scaleX('+(h>0?Math.min(1,y/h):0)+')';
  }
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
  onScroll();
  // Staggered reveal
  var els=[].slice.call(d.querySelectorAll('.reveal'));
  els.forEach(function(el){
    var sib=el.parentElement?[].slice.call(el.parentElement.children).filter(function(c){return c.classList.contains('reveal')}):[];
    el.style.setProperty('--d',(Math.max(0,sib.indexOf(el))*0.09)+'s');
  });
  if('IntersectionObserver' in window&&!rm){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el){io.observe(el)});
  }else{els.forEach(function(el){el.classList.add('in')})}
  // Card spotlight follows the pointer
  d.querySelectorAll('.card').forEach(function(c){
    c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
  });
  // Phone tilt (fine pointers only)
  var phone=d.querySelector('.phone');
  if(phone&&!rm&&window.matchMedia('(hover: hover) and (pointer: fine)').matches){
    var hero=d.querySelector('.hero');
    hero.addEventListener('pointermove',function(e){
      var r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      phone.style.setProperty('--ry',(x*14).toFixed(2)+'deg');phone.style.setProperty('--rx',(-y*10).toFixed(2)+'deg');
    });
    hero.addEventListener('pointerleave',function(){phone.style.setProperty('--ry','0deg');phone.style.setProperty('--rx','0deg')});
  }
  // Count-up
  var num=d.querySelector('[data-count]');
  if(num&&!rm){
    var to=parseFloat(num.getAttribute('data-count')),t0=null;
    (function step(t){t0=t0||t;var p=Math.min(1,(t-t0-500)/2200);if(p>0)num.textContent=(to*(1-Math.pow(1-p,3))).toFixed(1);if(p<1)requestAnimationFrame(step)})(performance.now());
  }
  // Policy table of contents highlight
  var links=d.querySelectorAll('.toc a[href^="#"]');
  if(links.length&&'IntersectionObserver' in window){
    var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
    var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.remove('active')});var a=map[e.target.id];if(a)a.classList.add('active')}})},{rootMargin:'-20% 0px -70% 0px'});
    d.querySelectorAll('.doc h2[id]').forEach(function(h){so.observe(h)});
  }
  var y=d.getElementById('year');if(y)y.textContent=new Date().getFullYear();
})();

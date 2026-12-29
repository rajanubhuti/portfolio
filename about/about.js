/* About page: reveal sections as they scroll into view. */
(function () {
  var els = document.querySelectorAll('[data-rv]');
  if (!document.documentElement.classList.contains('motion') || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('rv-in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); } });
  }, { threshold: 0, rootMargin: '0px 0px 10% 0px' }); /* start just before it scrolls in, so big blocks like the desk never wait */
  els.forEach(function (el) { io.observe(el); });
})();

/* How I work: tabs, with arrow keys moving between them. */
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.ab-tabs [role="tab"]'));
  if (!tabs.length) return;
  function select(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
    t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
    });
  });
})();

/* Skills: number the chips in each row so they can pop in one after another. */
(function () {
  document.querySelectorAll('.ab-chips').forEach(function (ul) {
    Array.prototype.forEach.call(ul.children, function (li, i) { li.style.setProperty('--i', i); });
  });
})();


/* Where I've been: one ball glides along the line, following the scroll smoothly. */
(function () {
  var ol = document.querySelector('.ab-time');
  if (!ol || !document.documentElement.classList.contains('motion')) return;
  var items = Array.prototype.slice.call(ol.children);
  if (items.length < 2) return;
  var bead = document.createElement('span'), rail = document.createElement('span');
  bead.className = 'ab-bead'; rail.className = 'ab-rail';
  bead.setAttribute('aria-hidden', 'true'); rail.setAttribute('aria-hidden', 'true');
  ol.appendChild(rail); ol.appendChild(bead); ol.classList.add('has-bead');
  var stops = [], y = null, raf = 0, visible = false;
  function measure() { stops = items.map(function (li) { return li.offsetTop + 4; }); }
  function target() {
    var t = window.innerHeight * 0.45 - ol.getBoundingClientRect().top - 10;
    return Math.max(stops[0], Math.min(stops[stops.length - 1], t));
  }
  function paint() {
    bead.style.transform = 'translateY(' + y.toFixed(2) + 'px)';
    rail.style.height = Math.max(0, y - stops[0] + 4) + 'px';
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('is-past', stops[i] < y - 2);
  }
  function tick() {
    var t = target();
    y = y === null ? t : y + (t - y) * 0.12; /* ease toward where the scroll says it should be */
    paint();
    raf = (visible || Math.abs(t - y) > 0.3) ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  measure(); y = target(); paint();
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', function () { measure(); wake(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) wake(); }).observe(ol);
  } else { visible = true; wake(); }
  /* the reveal animation shifts items a little at first, so measure again once things settle */
  setTimeout(function () { measure(); wake(); }, 900);
})();

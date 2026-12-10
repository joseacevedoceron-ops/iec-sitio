/* IEC Advisory · v11 · js del molde (piezas 1, 2, 6, 11, 12, 16 y reveals) */
(function () {
  'use strict';
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var d = document;

  /* ---------- Pieza 16 · intro de carga (una por sesión, nunca con reduced-motion) */
  (function () {
    var intro = d.querySelector('.m-intro');
    if (!intro) return;
    var seen = false;
    try { seen = !!sessionStorage.getItem('iec-intro'); } catch (e) {}
    if (REDUCED || seen) { intro.remove(); return; }
    try { sessionStorage.setItem('iec-intro', '1'); } catch (e) {}
    var out = function () {
      intro.classList.add('is-out');
      setTimeout(function () { intro.remove(); }, 500);
    };
    if (d.readyState === 'complete' || d.readyState === 'interactive') setTimeout(out, 250);
    else d.addEventListener('DOMContentLoaded', function () { setTimeout(out, 250); });
    setTimeout(out, 600); /* retardo máximo 600 ms */
  })();

  /* ---------- Pieza 1 · sombra de cabecera al pasar 8 px */
  (function () {
    var hdr = d.querySelector('.m-hdr');
    if (!hdr) return;
    var on = function () { hdr.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', on, { passive: true });
    on();
  })();

  /* ---------- Pieza 1 · desplegables (click + hover con retardo 150 ms, Esc, click fuera) */
  (function () {
    var items = [].slice.call(d.querySelectorAll('.m-ni'));
    if (!items.length) return;
    var timers = new Map();
    function close(it) {
      it.classList.remove('is-open');
      var b = it.querySelector('.m-nb'); if (b) b.setAttribute('aria-expanded', 'false');
    }
    function closeAll(except) { items.forEach(function (it) { if (it !== except) close(it); }); }
    function open(it) {
      closeAll(it);
      it.classList.add('is-open');
      var b = it.querySelector('.m-nb'); if (b) b.setAttribute('aria-expanded', 'true');
    }
    items.forEach(function (it) {
      var btn = it.querySelector('.m-nb');
      if (!btn) return;
      btn.addEventListener('click', function () {
        it.classList.contains('is-open') ? close(it) : open(it);
      });
      it.addEventListener('mouseenter', function () {
        clearTimeout(timers.get(it));
        timers.set(it, setTimeout(function () { open(it); }, 150));
      });
      it.addEventListener('mouseleave', function () {
        clearTimeout(timers.get(it));
        timers.set(it, setTimeout(function () { close(it); }, 150));
      });
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
    d.addEventListener('click', function (e) {
      if (!e.target.closest('.m-ni')) closeAll();
    });
  })();

  /* ---------- Pieza 11 · menú móvil pantalla completa */
  (function () {
    var mob = d.querySelector('.m-mob');
    var burger = d.querySelector('.m-burger');
    if (!mob || !burger) return;
    var closeBtn = mob.querySelector('.m-mob-x');
    var lastFocus = null;
    function setOpen(openIt) {
      mob.classList.toggle('is-open', openIt);
      burger.setAttribute('aria-expanded', openIt ? 'true' : 'false');
      d.body.style.overflow = openIt ? 'hidden' : '';
      if (openIt) { lastFocus = d.activeElement; (closeBtn || mob).focus(); }
      else if (lastFocus) lastFocus.focus();
    }
    burger.addEventListener('click', function () { setOpen(true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
    d.addEventListener('keydown', function (e) {
      if (!mob.classList.contains('is-open')) return;
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key !== 'Tab') return;
      var f = mob.querySelectorAll('a[href], button:not([disabled])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && d.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && d.activeElement === last) { first.focus(); e.preventDefault(); }
    });
    /* grupos con hijos: tap despliega la sub-lista */
    [].slice.call(mob.querySelectorAll('.m-mob-g')).forEach(function (g) {
      g.addEventListener('click', function () {
        var sub = g.nextElementSibling;
        if (!sub) return;
        var isOpen = sub.classList.toggle('is-open');
        g.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    });
  })();

  /* ---------- Pieza 12 · buscador (overlay, datos IEC_SEARCH/IEC_POP/IEC_START del v10) */
  (function () {
    var srch = d.querySelector('.m-srch');
    if (!srch) return;
    var input = srch.querySelector('input');
    var res = srch.querySelector('.m-srch-res');
    var xBtn = srch.querySelector('.m-srch-x');
    var lastFocus = null;
    function esc(s) { var t = d.createElement('span'); t.textContent = s; return t.innerHTML; }
    function render(list, empty) {
      var byG = {};
      (list || []).forEach(function (r) { (byG[r.g || ''] = byG[r.g || ''] || []).push(r); });
      var html = '';
      Object.keys(byG).forEach(function (g) {
        if (g) html += '<p class="g">' + esc(g) + '</p>';
        byG[g].forEach(function (r) {
          html += '<a href="' + esc(r.u) + '">' + esc(r.t) + '</a>';
        });
      });
      if (!html && empty) html = '<p class="none">' + esc(empty) + '</p>';
      res.innerHTML = html;
    }
    function starter() {
      var s = (window.IEC_START || []).concat(window.IEC_POP || []);
      var seen = {}, out = [];
      s.forEach(function (r) { if (!seen[r.u]) { seen[r.u] = 1; out.push(r); } });
      render(out.slice(0, 10), '');
    }
    function search(q) {
      q = q.trim().toLowerCase();
      if (!q) { starter(); return; }
      var hits = (window.IEC_SEARCH || []).filter(function (r) {
        return ((r.t || '') + ' ' + (r.d || '') + ' ' + (r.k || '')).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 14);
      render(hits, d.documentElement.lang === 'en' ? 'No results.' : 'Sin resultados.');
    }
    function setOpen(openIt) {
      srch.classList.toggle('is-open', openIt);
      srch.toggleAttribute('hidden', !openIt);
      d.body.style.overflow = openIt ? 'hidden' : '';
      if (openIt) { lastFocus = d.activeElement; starter(); input.value = ''; input.focus(); }
      else if (lastFocus) lastFocus.focus();
    }
    srch.removeAttribute('hidden'); srch.setAttribute('hidden', '');
    [].slice.call(d.querySelectorAll('.m-sb')).forEach(function (b) {
      b.addEventListener('click', function () { setOpen(true); });
    });
    if (xBtn) xBtn.addEventListener('click', function () { setOpen(false); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && srch.classList.contains('is-open')) setOpen(false);
    });
    input.addEventListener('input', function () { search(input.value); });
  })();

  /* ---------- Reveals (.rv con stagger, .rv-fade) */
  (function () {
    var rv = [].slice.call(d.querySelectorAll('.rv, .fx'));
    var rf = [].slice.call(d.querySelectorAll('.rv-fade'));
    if (REDUCED || !('IntersectionObserver' in window)) {
      rv.concat(rf).forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var mobile = window.matchMedia('(max-width: 640px)').matches;
    var stag = mobile ? 40 : 80;
    if (mobile) rv.forEach(function (el) { el.style.transform = 'translateY(12px)'; });
    function io(els, threshold) {
      var o = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          var sibs = [].slice.call(el.parentNode.children).filter(function (c) {
            return c.classList && (c.classList.contains('rv') || c.classList.contains('fx'));
          });
          var i = sibs.indexOf(el);
          el.style.transitionDelay = (i > 0 ? i * stag : 0) + 'ms';
          el.classList.add('is-in');
          o.unobserve(el);
        });
      }, { threshold: threshold, rootMargin: '15%' });
      els.forEach(function (el) { o.observe(el); });
    }
    io(rv, 0.05);
    var o2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); o2.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '15%' });
    rf.forEach(function (el) { o2.observe(el); });
    /* fallback: nada queda en blanco pasados 1.5 s */
    setTimeout(function () {
      rv.concat(rf).forEach(function (el) { el.classList.add('is-in'); });
    }, 1500);
  })();

  /* ---------- Pieza 10 · tabs ancla: resaltar la sección visible */
  (function () {
    var tabs = [].slice.call(d.querySelectorAll('.nd-tabs a'));
    if (!tabs.length) return;
    var secs = tabs.map(function (a) {
      var h = a.getAttribute('href') || '';
      return h.charAt(0) === '#' ? d.getElementById(h.slice(1)) : null;
    });
    function upd() {
      var y = window.scrollY + 170, cur = -1;
      secs.forEach(function (s, i) {
        if (s && s.getBoundingClientRect().top + window.scrollY <= y) cur = i;
      });
      tabs.forEach(function (a, i) { a.classList.toggle('is-on', i === cur); });
    }
    window.addEventListener('scroll', upd, { passive: true });
    upd();
  })();

  /* ---------- Pieza 6 · contadores de cifras (900 ms, una vez) */
  (function () {
    var nums = [].slice.call(d.querySelectorAll('.m-nums .num'));
    if (!nums.length || REDUCED || !('IntersectionObserver' in window)) return;
    var o = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; o.unobserve(el);
        var full = el.textContent;
        var m = full.match(/^(\d[\d,.]*)(.*)$/);
        if (!m) return;
        var target = parseFloat(m[1].replace(/,/g, '')), suffix = m[2];
        var t0 = null;
        function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / 900, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(step); else el.textContent = full;
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    nums.forEach(function (el) { o.observe(el); });
  })();
})();

(function () {
  var root = document.documentElement;

  /* ---------- theme ---------- */
  var themeBtn = document.getElementById('theme-toggle');
  var stored = null;
  try { stored = localStorage.getItem('ms-theme'); } catch (e) {}
  if (stored === 'dark' || stored === 'light') root.setAttribute('data-theme', stored);
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('ms-theme', t); } catch (e) {}
    if (themeBtn) themeBtn.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
  }
  setTheme(root.getAttribute('data-theme') || 'light');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ---------- language ---------- */
  var langBtn = document.getElementById('lang-toggle');
  var enCache = {};
  var nodes = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < nodes.length; i++) {
    enCache[nodes[i].getAttribute('data-i18n')] = nodes[i].innerHTML;
  }
  var DICT = window.MS_AR || {};
  function applyLang(lang) {
    var ar = lang === 'ar';
    root.setAttribute('lang', ar ? 'ar' : 'en');
    root.setAttribute('dir', ar ? 'rtl' : 'ltr');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i], k = el.getAttribute('data-i18n');
      if (ar) {
        if (Object.prototype.hasOwnProperty.call(DICT, k)) el.innerHTML = DICT[k];
      } else if (Object.prototype.hasOwnProperty.call(enCache, k)) {
        el.innerHTML = enCache[k];
      }
    }
    document.title = ar ? 'ميري سفين — مهندسة اختبار برمجيات' : 'Merry Sefain — Software QA Engineer';
    try { localStorage.setItem('ms-lang', lang); } catch (e) {}
    if (langBtn) langBtn.setAttribute('aria-label', ar ? 'Switch to English' : 'التبديل إلى العربية');
  }
  var savedLang = 'en';
  try { savedLang = localStorage.getItem('ms-lang') || 'en'; } catch (e) {}
  if (langBtn) langBtn.addEventListener('click', function () {
    applyLang(root.getAttribute('lang') === 'ar' ? 'en' : 'ar');
  });
  if (savedLang === 'ar') applyLang('ar');

  /* ---------- intro curtain ---------- */
  var intro = document.querySelector('.intro');
  if (intro) {
    var played = false;
    try { played = sessionStorage.getItem('ms-intro') === '1'; } catch (e) {}
    if (played) { intro.remove(); }
    else {
      intro.setAttribute('data-intro', 'play');
      setTimeout(function () { intro.setAttribute('data-intro', 'open'); }, 620);
      setTimeout(function () {
        intro.remove();
        try { sessionStorage.setItem('ms-intro', '1'); } catch (e) {}
      }, 1800);
    }
  }

  /* ---------- reveals ---------- */
  var reveal = document.querySelectorAll('[data-reveal], [data-split]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.setAttribute('data-in', ''); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    reveal.forEach(function (el) { io.observe(el); });
  } else {
    reveal.forEach(function (el) { el.setAttribute('data-in', ''); });
  }

  /* ---------- nav: active section + mobile sheet ---------- */
  var sheet = document.getElementById('mobile-navigation');
  var toggle = document.querySelector('.nav__toggle');
  if (toggle && sheet) {
    toggle.addEventListener('click', function () {
      var open = sheet.hasAttribute('data-open');
      if (open) { sheet.removeAttribute('data-open'); toggle.setAttribute('aria-expanded', 'false'); }
      else { sheet.setAttribute('data-open', ''); toggle.setAttribute('aria-expanded', 'true'); }
    });
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('a')) { sheet.removeAttribute('data-open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__links a'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });

  /* ---------- accordions ---------- */
  function wireAccordion(btn) {
    btn.addEventListener('click', function () {
      var host = btn.closest('.job, .answer');
      var open = host.hasAttribute('data-open');
      if (open) { host.removeAttribute('data-open'); btn.setAttribute('aria-expanded', 'false'); }
      else { host.setAttribute('data-open', ''); btn.setAttribute('aria-expanded', 'true'); }
    });
  }
  document.querySelectorAll('.job > h3 > button, .answer > h3 > button').forEach(wireAccordion);

  /* ---------- toolkit tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.panel__tabs button'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-tab-panel]'));
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      var name = t.getAttribute('data-tab');
      tabs.forEach(function (x) { if (x === t) x.setAttribute('data-active', 'true'); else x.removeAttribute('data-active'); });
      panels.forEach(function (p) {
        if (p.getAttribute('data-tab-panel') === name) p.removeAttribute('hidden');
        else p.setAttribute('hidden', '');
      });
    });
  });

  /* ---------- scroll driven states ---------- */
  var indexRows = Array.prototype.slice.call(document.querySelectorAll('.index__row'));
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var mid = window.innerHeight * 0.45;
      var best = null, bestD = 1e9;
      indexRows.forEach(function (r) {
        var b = r.getBoundingClientRect();
        var c = b.top + b.height / 2;
        var d = Math.abs(c - mid);
        if (b.bottom > 60 && b.top < window.innerHeight - 60 && d < bestD) { bestD = d; best = r; }
      });
      indexRows.forEach(function (r) {
        if (r === best) r.setAttribute('data-active', ''); else r.removeAttribute('data-active');
      });
      var active = null;
      sections.forEach(function (s, i) {
        if (!s) return;
        var b = s.getBoundingClientRect();
        if (b.top <= 140 && b.bottom > 140) active = i;
      });
      navLinks.forEach(function (a, i) {
        if (i === active) a.setAttribute('data-active', ''); else a.removeAttribute('data-active');
      });
      var navEl = document.querySelector('.nav');
      if (navEl) {
        if (window.scrollY > 32) navEl.setAttribute('data-compact', ''); else navEl.removeAttribute('data-compact');
      }
      var hero = document.querySelector('.hero');
      if (hero) {
        var y = window.scrollY;
        var person = hero.querySelector('.hero__person');
        if (person && y < window.innerHeight * 1.2) {
          person.style.transform = 'translateY(' + (y * 0.08) + 'px)';
        }
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- contact form ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var ar = root.getAttribute('lang') === 'ar';
      var text = (ar ? 'الاسم: ' : 'Name: ') + (d.get('name') || '') + '\n' +
                 (ar ? 'البريد: ' : 'Email: ') + (d.get('email') || '') + '\n\n' +
                 (d.get('message') || '');
      window.open('https://wa.me/201123832633?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }

  /* ---------- year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();

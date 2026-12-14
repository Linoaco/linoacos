/* ==========================================================================
   Lino Aços — scripts do site (vanilla JS, sem dependências)
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     CONFIGURAÇÃO GERAL — edite aqui
     ------------------------------------------------------------------ */
  var CONFIG = {
    whatsapp: '5512991821983',            // DDI + DDD + número, só dígitos
    whatsappMsg: 'Olá! Vim pelo site da Lino Aços e gostaria de um orçamento.',
    cookieKey: 'lino_cookie_consent_v1',  // mude a versão para pedir novo consentimento
    cookieDays: 180
  };

  var doc = document.documentElement;
  doc.classList.remove('no-js');

  /* ---------- Fallback de imagens externas ---------- */
  function markBroken(img) {
    if (!img.getAttribute('src') || img.closest('.lightbox')) return;
    img.classList.add('is-broken');
    if (img.parentElement) img.parentElement.classList.add('img-fallback');
  }
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG') markBroken(t);
  }, true);
  Array.prototype.forEach.call(document.images, function (img) {
    if (img.complete && img.naturalWidth === 0 && img.src) markBroken(img);
  });

  /* ---------- Header: sombra ao rolar ---------- */
  var header = document.querySelector('.header');
  var toTop = document.querySelector('.to-top');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 10);
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- Menu mobile ---------- */
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  document.querySelectorAll('.nav__item--mega > .nav__link').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (window.matchMedia('(max-width:1080px)').matches) {
        e.preventDefault();
        var item = link.parentElement;
        var open = item.classList.toggle('is-open');
        link.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.body.classList.remove('nav-open');
      if (burger) burger.setAttribute('aria-expanded', 'false');
      closeLightbox(); closeWaCard();
    }
  });

  /* ---------- Hero slider ---------- */
  var slides = document.querySelectorAll('.hero__slide');
  var dots = document.querySelectorAll('.hero__dot');
  if (slides.length > 1) {
    var current = 0, timer;
    var go = function (i) {
      slides[current].classList.remove('is-active');
      if (dots[current]) dots[current].classList.remove('is-active');
      current = (i + slides.length) % slides.length;
      slides[current].classList.add('is-active');
      if (dots[current]) dots[current].classList.add('is-active');
    };
    var start = function () { timer = setInterval(function () { go(current + 1); }, 6500); };
    dots.forEach(function (d, i) { d.addEventListener('click', function () { clearInterval(timer); go(i); start(); }); });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Lightbox da galeria ---------- */
  var lb = document.querySelector('.lightbox');
  var lbImg = lb ? lb.querySelector('img') : null;
  function closeLightbox() { if (lb) lb.classList.remove('is-open'); }
  document.querySelectorAll('[data-lightbox]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!lb) return;
      e.preventDefault();
      lbImg.src = a.getAttribute('href');
      lbImg.alt = (a.querySelector('img') || {}).alt || '';
      lb.classList.add('is-open');
    });
  });
  if (lb) lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('.lightbox__close')) closeLightbox(); });

  /* ---------- WhatsApp flutuante ---------- */
  var waLink = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(CONFIG.whatsappMsg);
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    var msg = a.getAttribute('data-wa');
    a.setAttribute('href', 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg || CONFIG.whatsappMsg));
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
  });
  var waBtn = document.querySelector('.wa-float__btn');
  var waCard = document.querySelector('.wa-card');
  function closeWaCard() { if (waCard) { waCard.classList.remove('is-open'); if (waBtn) waBtn.setAttribute('aria-expanded', 'false'); } }
  if (waBtn && waCard) {
    waBtn.addEventListener('click', function () {
      var open = waCard.classList.toggle('is-open');
      waBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var c = waCard.querySelector('.wa-card__close');
    if (c) c.addEventListener('click', closeWaCard);
    var go2 = waCard.querySelector('.wa-card__go');
    if (go2) go2.setAttribute('href', waLink);
    setTimeout(function () {
      var f = document.querySelector('.wa-float');
      if (f) { f.classList.add('show-label'); setTimeout(function () { f.classList.remove('show-label'); }, 5000); }
    }, 4000);
  }

  /* ---------- Formulários (orçamento / contato) ----------
     Sem back-end: valida, mostra confirmação e abre o WhatsApp com os dados.
     No GoHighLevel, você pode substituir o <form> pelo embed de um formulário
     nativo do GHL (veja README.md) para os leads caírem direto no CRM.       */
  document.querySelectorAll('form[data-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      if (form.getAttribute('action') && form.getAttribute('action') !== '#') return; // envio real configurado
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var data = new FormData(form);
      var lines = ['*' + (form.getAttribute('data-form') || 'Contato pelo site') + '*'];
      data.forEach(function (v, k) {
        if (k === 'consentimento' || !String(v).trim()) return;
        lines.push('• ' + k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' ') + ': ' + v);
      });
      var ok = form.querySelector('.form-success');
      if (ok) ok.classList.add('is-visible');
      window.open('https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      form.reset();
    });
  });

  /* ---------- Mapa só carrega com consentimento (LGPD) ---------- */
  function loadMaps() {
    document.querySelectorAll('[data-map-src]').forEach(function (box) {
      if (box.querySelector('iframe')) return;
      var f = document.createElement('iframe');
      f.src = box.getAttribute('data-map-src');
      f.title = 'Mapa de localização da Lino Aços';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      box.innerHTML = '';
      box.appendChild(f);
    });
  }
  document.querySelectorAll('[data-map-load]').forEach(function (b) { b.addEventListener('click', loadMaps); });

  /* ==================================================================
     CONSENTIMENTO DE COOKIES — LGPD (Lei 13.709/2018)
     Categorias: necessarios (sempre ativos), funcionais, analiticos, marketing.
     Scripts de terceiros devem ser inseridos assim (não executam sem aceite):
       <script type="text/plain" data-cookie-category="analiticos"> ... (fecha a tag script)
     ================================================================== */
  var banner = document.querySelector('.cookie-banner');
  var modal = document.querySelector('.cookie-modal');
  var CATS = ['funcionais', 'analiticos', 'marketing'];

  function readConsent() {
    try { var c = JSON.parse(localStorage.getItem(CONFIG.cookieKey)); if (c && c.expira > Date.now()) return c; } catch (e) {}
    return null;
  }
  function saveConsent(prefs) {
    var c = { necessarios: true, data: new Date().toISOString(), expira: Date.now() + CONFIG.cookieDays * 864e5 };
    CATS.forEach(function (k) { c[k] = !!prefs[k]; });
    try { localStorage.setItem(CONFIG.cookieKey, JSON.stringify(c)); } catch (e) {}
    applyConsent(c);
    hideBanner(); closeModal();
    document.dispatchEvent(new CustomEvent('lino:consent', { detail: c }));
  }
  function applyConsent(c) {
    document.querySelectorAll('script[type="text/plain"][data-cookie-category]').forEach(function (s) {
      var cat = s.getAttribute('data-cookie-category');
      if (c[cat] && !s.dataset.loaded) {
        var n = document.createElement('script');
        Array.prototype.forEach.call(s.attributes, function (a) { if (a.name !== 'type' && a.name !== 'data-cookie-category') n.setAttribute(a.name, a.value); });
        n.text = s.text;
        s.dataset.loaded = '1';
        s.parentNode.insertBefore(n, s.nextSibling);
      }
    });
    if (c.funcionais) loadMaps();
  }
  function showBanner() { if (banner) banner.classList.add('is-visible'); }
  function hideBanner() { if (banner) banner.classList.remove('is-visible'); }
  function openModal() {
    if (!modal) return;
    var c = readConsent() || {};
    CATS.forEach(function (k) { var i = modal.querySelector('[name="' + k + '"]'); if (i) i.checked = !!c[k]; });
    modal.classList.add('is-open');
    var first = modal.querySelector('input:not([disabled]),button');
    if (first) first.focus();
  }
  function closeModal() { if (modal) modal.classList.remove('is-open'); }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-cookie]');
    if (!t) return;
    var act = t.getAttribute('data-cookie');
    if (act === 'accept') saveConsent({ funcionais: 1, analiticos: 1, marketing: 1 });
    else if (act === 'reject') saveConsent({});
    else if (act === 'prefs') { e.preventDefault(); openModal(); }
    else if (act === 'save') {
      var p = {}; CATS.forEach(function (k) { var i = modal.querySelector('[name="' + k + '"]'); p[k] = i && i.checked; });
      saveConsent(p);
    } else if (act === 'close') closeModal();
  });
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  var existing = readConsent();
  if (existing) applyConsent(existing); else setTimeout(showBanner, 900);

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

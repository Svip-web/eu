/* Європейський університет — скрипти головної сторінки (без бібліотек) */
(function () {
  'use strict';

  /* Бігучий рядок: текст повторюється, щоб стрічка йшла без розривів */
  var TICKER_TEXT = 'Курси підготовки до НМТ-2027';
  var STAR = '<img class="ticker__star" src="assets/icons/ticker-star.svg" alt="" width="18" height="17">';
  document.querySelectorAll('.ticker__track').forEach(function (track) {
    var html = '';
    for (var i = 0; i < 16; i++) {
      html += '<span class="ticker__item">' + TICKER_TEXT + '</span>' + STAR;
    }
    track.innerHTML = html;
  });

  /* Фіксована шапка: при прокручуванні стає компактнішою і з тінню */
  var header = document.querySelector('.site-header');
  if (header) {
    // висота шапки, щоб вміст сторінки не ховався під нею
    var setH = function () {
      if (!header.classList.contains('is-scrolled')) {
        document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
      }
    };
    setH();
    window.addEventListener('resize', setH);
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 10); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Мобільне меню */
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('mobile-menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        burger.setAttribute('aria-expanded', 'false');
        menu.hidden = true;
      }
    });
  }

  /* Слайдери: стрілки гортають на одну картку; ряд рівнів можна тягнути мишкою */
  document.querySelectorAll('[data-slider]').forEach(function (box) {
    var track = box.querySelector('[data-slider-track]') ||
      (box.nextElementSibling && box.nextElementSibling.matches('[data-slider-track]') ? box.nextElementSibling : null);
    if (!track) return;
    var prev = box.querySelector('[data-slider-prev]');
    var next = box.querySelector('[data-slider-next]');
    var step = function () {
      var card = track.firstElementChild;
      return card ? card.getBoundingClientRect().width + 16 : 300;
    };
    var update = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
    };
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();

    if (track.getAttribute('data-slider-track') === 'levels') {
      var startX = 0, startLeft = 0, down = false, moved = false;
      track.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse') return;
        down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
      });
      window.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - startX;
        if (Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); }
        if (moved) track.scrollLeft = startLeft - dx;
      });
      window.addEventListener('pointerup', function () {
        if (!down) return;
        down = false;
        if (moved) {
          track.classList.remove('is-dragging');
          var s = step();
          track.scrollTo({ left: Math.round(track.scrollLeft / s) * s, behavior: 'smooth' });
        }
      });
    }
  });

  /* Форма консультації: поки сайт статичний, лише показуємо підтвердження */
  var form = document.querySelector('.consult-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.textContent = 'Дякуємо! Ми зв’яжемося з вами'; btn.disabled = true; }
    });
  }
})();

/* Поява блоків під час прокручування */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) { document.documentElement.classList.remove('js'); return; }

  var groups = [
    ['.section-head', 'up'],
    ['.level-card', 'up', true],
    ['.program-card', 'up', true],
    ['.field-card', 'up', true],
    ['.programs__more', 'up'],
    ['.promo', 'zoom'],
    ['.map-placeholder', 'zoom'],
    ['.reviews__intro', 'left'],
    ['.reviews__slider', 'right'],
    ['.faq-item', 'right', true],
    ['.consult-form', 'left'],
    ['.consult__visual', 'right'],
    ['.site-footer__top', 'up']
  ];
  groups.forEach(function (g) {
    document.querySelectorAll(g[0]).forEach(function (el, i) {
      el.setAttribute('data-reveal', g[1]);
      if (g[2]) el.style.setProperty('--reveal-delay', (i % 4) * 0.12 + 's');
    });
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add('is-visible');
      io.unobserve(el);
      // коли поява завершилась, прибираємо затримку, щоб наведення спрацьовувало одразу
      setTimeout(function () {
        el.style.removeProperty('--reveal-delay');
        el.removeAttribute('data-reveal');
        el.classList.remove('is-visible');
      }, 1600);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });
})();

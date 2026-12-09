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

/* ==========================================================================
   Обрані програми (поки зберігаються в браузері відвідувача;
   у WordPress це замінить особистий кабінет)
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'eu-favorites';
  var ICON_OFF = 'assets/icons/heart-circle.svg';
  var ICON_ON = 'assets/icons/heart-filled.svg';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* приватний режим */ }
  }
  function has(id) { return load().some(function (p) { return p.id === id; }); }

  function readCard(card) {
    var q = function (sel) { var el = card.querySelector(sel); return el ? el.textContent.trim() : ''; };
    var img = card.querySelector('.program-card__media > img');
    return {
      id: card.getAttribute('data-program-id'),
      title: q('.program-card__title'),
      desc: q('.program-card__desc'),
      code: card.querySelector('.program-card__code') ? card.querySelector('.program-card__code').innerHTML : '',
      price: q('.program-card__price'),
      img: img ? img.getAttribute('src') : '',
      tags: [].map.call(card.querySelectorAll('.tags li'), function (li) { return li.textContent.trim(); })
    };
  }

  function setBtn(btn, on) {
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Прибрати з обраного' : 'Додати в обране');
    var img = btn.querySelector('img');
    if (img) img.src = on ? ICON_ON : ICON_OFF;
  }

  function updateCount() {
    var n = load().length;
    document.querySelectorAll('[data-fav-count]').forEach(function (el) {
      el.textContent = n;
      el.hidden = n === 0;
    });
  }

  var toastTimer;
  function toast(text) {
    var t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.innerHTML = text;
    t.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-shown'); }, 2600);
  }

  function toggle(card, btn) {
    var id = card.getAttribute('data-program-id');
    var list = load();
    var on = !has(id);
    if (on) {
      list.push(readCard(card));
      toast('Програму додано в обране. <a href="favorites.html">Переглянути</a>');
    } else {
      list = list.filter(function (p) { return p.id !== id; });
      toast('Програму прибрано з обраного');
    }
    save(list);
    setBtn(btn, on);
    btn.classList.remove('is-pop'); void btn.offsetWidth; btn.classList.add('is-pop');
    updateCount();
    return on;
  }

  /* Картки на головній */
  document.querySelectorAll('.program-card[data-program-id]').forEach(function (card) {
    var btn = card.querySelector('[data-fav-toggle]');
    if (!btn) return;
    setBtn(btn, has(card.getAttribute('data-program-id')));
    btn.addEventListener('click', function () { toggle(card, btn); });
  });

  /* Сторінка «Обрані програми» */
  var box = document.querySelector('[data-favorites-list]');
  if (box) {
    var empty = document.querySelector('[data-favorites-empty]');
    var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
    var render = function () {
      var list = load();
      box.innerHTML = list.map(function (p) {
        return '<article class="program-card" data-program-id="' + esc(p.id) + '">' +
          '<div class="program-card__media">' +
            '<img src="' + esc(p.img) + '" alt="" width="328" height="240">' +
            '<span class="rating"><img src="assets/icons/star.svg" alt="" width="17" height="16"> 5.0</span>' +
            '<div class="program-card__actions">' +
              '<button class="round-btn round-btn--fav" type="button" data-fav-toggle><img src="' + ICON_ON + '" alt="" width="34" height="34"></button>' +
            '</div>' +
          '</div>' +
          '<p class="program-card__code">' + p.code + '</p>' +
          '<h3 class="program-card__title">' + esc(p.title) + '</h3>' +
          '<p class="program-card__desc">' + esc(p.desc) + '</p>' +
          '<ul class="tags">' + p.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
          '<p class="program-card__price">' + esc(p.price) + '</p>' +
          '<div class="program-card__buttons">' +
            '<a class="btn btn--red btn--wide" href="index.html#contacts">Подати заявку <img src="assets/icons/document.svg" alt="" width="16" height="16"></a>' +
            '<a class="btn btn--outline btn--wide" href="dev.html?p=program">Детальніше <img src="assets/icons/info.svg" alt="" width="16" height="16"></a>' +
          '</div>' +
        '</article>';
      }).join('');
      box.querySelectorAll('.program-card').forEach(function (card) {
        var btn = card.querySelector('[data-fav-toggle]');
        setBtn(btn, true);
        btn.addEventListener('click', function () {
          var id = card.getAttribute('data-program-id');
          save(load().filter(function (p) { return p.id !== id; }));
          card.classList.add('is-removing');
          updateCount();
          toast('Програму прибрано з обраного');
          setTimeout(render, 300);
        });
      });
      if (empty) empty.hidden = list.length > 0;
      box.hidden = list.length === 0;
    };
    render();
  }

  updateCount();
  window.addEventListener('storage', updateCount);
})();

/* Сторінка «Розділ у розробці»: назва розділу з посилання */
(function () {
  var els = document.querySelectorAll('[data-dev-title]');
  if (!els.length) return;
  var names = {
    about: 'Про університет', legal: 'Правова інформація', compare: 'Порівняння програм',
    catalog: 'Каталог програм', program: 'Сторінка програми', discounts: 'Знижки і пільги',
    openday: 'День відкритих дверей', search: 'Пошук програм'
  };
  var p = new URLSearchParams(location.search).get('p');
  if (p && names[p]) {
    els.forEach(function (el) { el.textContent = names[p]; });
    document.title = names[p] + ' — розділ у розробці — Європейський університет';
  }
})();

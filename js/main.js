/* Общее для всех страниц: карточки, бронь, шапка, подсказки, появление блоков.
   Данные — js/data.js. Каталог — js/katalog.js, оформление — js/oformlenie.js. */
(() => {
  'use strict';

  const root = document.documentElement;
  const still = location.search.includes('still');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');
  if (still) root.classList.add('still');

  const { PRODUCTS, POINTS, LOW, SHIPMENT } = window.SHOP;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const rub = (n) => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽';
  const packs = (n) => {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return 'упаковка';
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return 'упаковки';
    return 'упаковок';
  };
  const product = (id) => PRODUCTS.find((p) => p.id === id);

  const PETAL = 'M12 10.2c-1.7-1.5-2.4-3.400-1.700-5 .5-1.200 1.500-1.900 1.700-1.900s1.200.7 1.700 1.900c.7 1.600 0 3.500-1.700 5z';
  const flowerSvg = (cls) => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${[0, 72, 144, 216, 288]
    .map((r) => `<path pathLength="1" d="${PETAL}" transform="rotate(${r} 12 12)"/>`).join('')}<circle pathLength="1" cx="12" cy="12" r="1.700"/></svg>`;

  /* ---------- Карточка банча ---------- */
  const cardHtml = (p, i = 0, animate = true) => {
    const pre = p.group === 'preorder';
    const out = p.left === 0;
    const low = !out && p.left <= LOW;
    const badge = out ? ['Разобрали', 'card__badge--out']
      : low ? [`Осталось ${p.left} уп.`, 'card__badge--low']
      : [pre ? 'Предзаказ' : 'В наличии', ''];
    const meta = out
      ? `<span>${p.qty} шт. в упаковке</span><span>бронь закрыта</span>`
      : `<span>${p.qty} шт. в упаковке</span><b>осталось ${p.left} уп.</b>`;
    const buy = out
      ? `<button class="buy buy--quiet" type="button" data-soon="Уведомления о поступлении появятся после подключения склада">Сообщить о поступлении</button>`
      : `<div class="stepper" role="group" aria-label="Количество упаковок">
           <button type="button" data-step="-1" aria-label="Меньше" disabled><svg class="icon"><use href="#i-minus"/></svg></button>
           <output aria-live="polite">1 уп.</output>
           <button type="button" data-step="1" aria-label="Больше"${p.left <= 1 ? ' disabled' : ''}><svg class="icon"><use href="#i-plus"/></svg></button>
         </div>
         <button class="buy" type="button" data-add>${flowerSvg('buy__flower')}<span>${pre ? 'Забронировать' : 'Купить'}</span></button>`;
    return `<article class="card${animate ? ' reveal' : ''}${out ? ' is-out' : ''}" data-id="${p.id}" style="--i:${i % 4}">
      <div class="ph card__photo"><span class="card__badge ${badge[1]}">${badge[0]}</span>
        <img src="assets/img/${p.img}.jpg" alt="${p.alt}" loading="lazy" width="960" height="1200"></div>
      <p class="card__price">${rub(p.price)}<small>за упаковку</small></p>
      <h3 class="card__name">${p.name}</h3>
      <p class="card__meta">${meta}</p>
      <div class="card__buy">${buy}</div>
    </article>`;
  };

  /* Главная: по четыре позиции из поставки и из наличия */
  const homeGrid = (group, el) => { if (el) el.innerHTML = PRODUCTS.filter((p) => p.group === group).slice(0, 4).map((p, i) => cardHtml(p, i)).join(''); };
  homeGrid('preorder', $('#gridPreorder'));
  homeGrid('stock', $('#gridStock'));

  /* ---------- Бронь: хранится в браузере, чтобы не теряться между страницами ---------- */
  const KEY = 'cvetochny-bron';
  const cart = new Map();
  let pickup = '1';
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    (saved.items || []).forEach(([id, n]) => { const p = product(id); if (p && p.left > 0) cart.set(id, Math.min(n, p.left)); });
    if (POINTS[saved.pickup]) pickup = saved.pickup;
  } catch (e) { /* хранилище недоступно: бронь живёт до перезагрузки */ }
  const listeners = [];
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify({ items: [...cart], pickup })); } catch (e) { /* см. выше */ }
    listeners.forEach((fn) => fn());
  };

  const dialog = $('#cart');
  const cartBody = $('#cartBody');
  const cartBtn = $('#cartBtn');
  const cartCount = $('#cartCount');
  const totalQty = () => [...cart.values()].reduce((a, b) => a + b, 0);
  const totalSum = () => [...cart].reduce((s, [id, n]) => s + product(id).price * n, 0);

  const syncCount = () => {
    const n = totalQty();
    cartCount.textContent = n;
    cartBtn.toggleAttribute('data-empty', n === 0);
    cartBtn.setAttribute('aria-label', `Бронь, упаковок: ${n}`);
  };

  const itemHtml = ([id, n]) => {
    const p = product(id);
    return `<div class="cart-item" data-id="${id}">
      <div class="ph"><img src="assets/img/${p.img}.jpg" alt=""></div>
      <p class="cart-item__name">${p.name}<small>${p.group === 'preorder' ? `поставка ${SHIPMENT.date}` : 'в наличии'} · ${p.qty} шт. в упаковке</small></p>
      <p class="cart-item__sum">${rub(p.price * n)}</p>
      <div class="stepper" role="group" aria-label="Количество упаковок">
        <button type="button" data-cart-step="-1" aria-label="Меньше"><svg class="icon"><use href="#i-minus"/></svg></button>
        <output>${n} уп.</output>
        <button type="button" data-cart-step="1" aria-label="Больше"${n >= p.left ? ' disabled' : ''}><svg class="icon"><use href="#i-plus"/></svg></button>
      </div>
      <button class="cart-item__remove" type="button" data-remove>Убрать</button>
    </div>`;
  };

  const renderCart = () => {
    if (!cart.size) {
      cartBody.innerHTML = `<div class="cart__empty"><p>В брони пока пусто. Выберите позиции из поставки или из наличия.</p>
        <a class="btn btn--solid" href="katalog.html">Открыть каталог</a></div>`;
      return;
    }
    const n = totalQty();
    cartBody.innerHTML = `${[...cart].map(itemHtml).join('')}
      <fieldset class="pickup"><legend>Где заберёте</legend>
        ${Object.entries(POINTS).map(([k, v]) => `<label><input type="radio" name="pickup" value="${k}"${k === pickup ? ' checked' : ''}>
          <span>${v}<small>Ежедневно 10:00–20:00</small></span></label>`).join('')}
      </fieldset>
      <div class="cart__total">
        <div><span>Итого</span><span>${rub(totalSum())}</span></div>
        <small>${n} ${packs(n)}. Предоплата и контакты — на следующем шаге.</small>
        <a class="btn btn--solid" href="oformlenie.html">Оформить бронь</a>
      </div>`;
  };

  /* Изменение количества и удаление: общий обработчик для панели и для страницы оформления */
  const onItemClick = (e) => {
    const t = e.target.closest('button');
    const row = t && t.closest('.cart-item');
    if (!row) return false;
    const id = row.dataset.id;
    if (t.dataset.cartStep) {
      const next = cart.get(id) + Number(t.dataset.cartStep);
      if (next <= 0) cart.delete(id); else cart.set(id, Math.min(next, product(id).left));
    } else if ('remove' in t.dataset) {
      cart.delete(id);
    } else return false;
    syncCount();
    save();
    return true;
  };

  const openCart = () => { renderCart(); if (!dialog.open) dialog.showModal(); };
  const closeCart = () => dialog.close();
  cartBtn.addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeCart(); });
  cartBody.addEventListener('click', (e) => { if (onItemClick(e)) renderCart(); });
  cartBody.addEventListener('change', (e) => { if (e.target.name === 'pickup') { pickup = e.target.value; save(); markPoint(); } });
  syncCount();

  /* Количество в карточке */
  document.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]');
    if (!step) return;
    const card = step.closest('.card');
    const p = product(card.dataset.id);
    const out = $('output', card);
    const n = Math.max(1, Math.min(p.left, parseInt(out.textContent, 10) + Number(step.dataset.step)));
    out.textContent = `${n} уп.`;
    $('[data-step="-1"]', card).disabled = n <= 1;
    $('[data-step="1"]', card).disabled = n >= p.left;
  });

  /* Кнопка с цветком: цветок улетает в бронь */
  const fly = (from) => {
    if (reduced || still) return;
    const a = from.getBoundingClientRect();
    const b = cartBtn.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'fly';
    el.innerHTML = flowerSvg('');
    $$('path, circle', el).forEach((n) => n.removeAttribute('pathLength'));
    document.body.append(el);
    const x0 = a.left + a.width / 2 - 15, y0 = a.top + a.height / 2 - 15;
    const x1 = b.left + b.width / 2 - 15, y1 = b.top + b.height / 2 - 15;
    const lift = Math.min(160, Math.abs(y1 - y0) * 0.35 + 60);
    el.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(.6) rotate(0deg)`, opacity: 0 },
      { transform: `translate(${x0 + (x1 - x0) * 0.25}px, ${y0 - lift}px) scale(1.5) rotate(120deg)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${x1}px, ${y1}px) scale(.5) rotate(320deg)`, opacity: 0.9 },
    ], { duration: 800, easing: 'cubic-bezier(.16, 1, .3, 1)' }).onfinish = () => {
      el.remove();
      cartBtn.classList.remove('is-bump');
      void cartBtn.offsetWidth;
      cartBtn.classList.add('is-bump');
    };
  };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const card = btn.closest('.card');
    const p = product(card.dataset.id);
    const n = parseInt($('output', card).textContent, 10);
    const had = cart.get(p.id) || 0;
    cart.set(p.id, Math.min(p.left, had + n));
    syncCount();
    save();
    if (had + n > p.left) toast(`В брони весь остаток: ${p.left} уп.`);
    fly(btn);
    const label = $('span', btn);
    btn.dataset.label = btn.dataset.label || label.textContent;
    btn.classList.add('is-added');
    label.textContent = 'В брони';
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.classList.remove('is-added'); label.textContent = btn.dataset.label; }, 1800);
  });

  /* Пункты выдачи на главной */
  function markPoint() {
    $$('[data-pickup]').forEach((b) => {
      const on = b.dataset.pickup === pickup && b.dataset.touched;
      b.closest('.point').classList.toggle('is-chosen', !!on);
      b.textContent = on ? 'Выбран для брони' : 'Забрать здесь';
    });
  }
  $$('[data-pickup]').forEach((b) => b.addEventListener('click', () => {
    pickup = b.dataset.pickup;
    $$('[data-pickup]').forEach((x) => { x.dataset.touched = '1'; });
    save();
    markPoint();
    toast(`${POINTS[pickup]} выбран для брони`);
  }));

  /* ---------- Сообщения ---------- */
  const toastEl = $('#toast');
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-on'), 3600);
  }
  document.addEventListener('click', (e) => {
    const s = e.target.closest('[data-soon]');
    if (s) toast(s.dataset.soon);
  });

  /* ---------- Шапка и меню ---------- */
  const header = $('#header');
  const burger = $('#burger');
  const menu = $('#mobileMenu');
  const onScroll = () => header.classList.toggle('is-solid', scrollY > 24 || !menu.hidden);
  const setMenu = (open) => {
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', open);
    $('use', burger).setAttribute('href', open ? '#i-close' : '#i-menu');
    onScroll();
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  burger.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* Выпадающие списки меню: открываются наведением и фокусом (CSS), а по клику и на тач-экранах — отсюда */
  const subs = $$('.has-sub > .nav__link');
  const closeSubs = (except) => subs.forEach((b) => { if (b !== except) b.setAttribute('aria-expanded', 'false'); });
  subs.forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = b.getAttribute('aria-expanded') === 'true';
    closeSubs(b);
    b.setAttribute('aria-expanded', String(!open));
  }));
  document.addEventListener('click', (e) => { if (!e.target.closest('.has-sub') || e.target.closest('.sub a')) closeSubs(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSubs(); });

  /* ---------- Проверка полей: общая для заявки и оформления ---------- */
  const check = (input, ok) => {
    const field = input.closest('.field');
    const err = $('.field__error', field);
    field.classList.toggle('is-invalid', !ok);
    err.hidden = ok;
    input.setAttribute('aria-invalid', !ok);
    if (!ok) input.setAttribute('aria-describedby', err.id); else input.removeAttribute('aria-describedby');
    return ok;
  };
  const validName = (input) => check(input, input.value.trim().length > 1);
  const validPhone = (input) => check(input, input.value.replace(/\D/g, '').length === 11);

  /* Заявка на главной */
  const form = $('#leadForm');
  if (form) {
    $$('[data-topic]').forEach((a) => a.addEventListener('click', () => { $('#fTopic').value = a.dataset.topic; }));
    form.name.addEventListener('blur', () => form.name.value && validName(form.name));
    form.phone.addEventListener('blur', () => form.phone.value && validPhone(form.phone));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const okName = validName(form.name), okPhone = validPhone(form.phone);
      const doneEl = $('#formDone');
      if (!okName || !okPhone) { doneEl.hidden = true; (okName ? form.phone : form.name).focus(); return; }
      doneEl.hidden = false;
      doneEl.textContent = `${form.name.value.trim()}, форма заполнена верно. Это макет: заявка никуда не отправлена.`;
    });
  }

  /* ---------- Видео-петли: грузятся только на широких экранах и без режима «меньше движения» ---------- */
  $$('video[data-src]').forEach((v) => {
    const wide = !v.dataset.wide || matchMedia('(min-width: 761px)').matches;
    if (reduced || still || !wide) return;
    v.addEventListener('playing', () => v.classList.add('is-on'), { once: true });
    v.src = v.dataset.src;
    v.play().catch(() => { /* автозапуск запрещён: остаётся фото */ });
  });
  /* ---------- Появление при скролле ---------- */
  /* Считаем по геометрии блока: так появление не зависит от клипов и высоты элемента.
     Блок показывается, как только его верх поднялся выше 92% высоты окна. */
  let pending = $$('.reveal, .reveal-wipe');
  if (still || reduced) {
    pending.forEach((el) => el.classList.add('is-in'));
  } else {
    const reveal = () => {
      const line = innerHeight * 0.92;
      pending = pending.filter((el) => {
        if (el.getBoundingClientRect().top > line) return true;
        el.classList.add('is-in');
        return false;
      });
      if (!pending.length) { removeEventListener('scroll', reveal); removeEventListener('resize', reveal); }
    };
    addEventListener('scroll', reveal, { passive: true });
    addEventListener('resize', reveal);
    addEventListener('load', reveal);
    reveal();
  }

  /* Для страничных скриптов */
  window.Shop = {
    $, $$, rub, packs, product, cardHtml, itemHtml, onItemClick, toast, validName, validPhone,
    cart, totalQty, totalSum, syncCount, save,
    get pickup() { return pickup; },
    set pickup(v) { pickup = v; save(); },
    onChange: (fn) => listeners.push(fn),
    clear: () => { cart.clear(); syncCount(); save(); },
  };
})();

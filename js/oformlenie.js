/* Оформление брони: состав, получение, контакты, предоплата, экран «Бронь принята». */
(() => {
  'use strict';
  const S = window.Shop;
  const { $, $$, rub, packs } = S;
  const { POINTS, SHIPMENT } = window.SHOP;
  const form = $('#checkout');
  const emptyEl = $('#coEmpty');
  const doneEl = $('#coDone');
  let finished = false;

  $$('[name="receive"]', form).forEach((r) => { r.checked = r.value === S.pickup; });

  const receive = () => (form.querySelector('[name="receive"]:checked') || {}).value || '1';
  const prepay = () => Number((form.querySelector('[name="prepay"]:checked') || {}).value || 1);
  const whereText = () => (receive() === 'delivery' ? 'Доставка по адресу' : POINTS[receive()]);
  const hasPreorder = () => [...S.cart.keys()].some((id) => S.product(id).group === 'preorder');
  const whenText = () => (hasPreorder() ? `с ${SHIPMENT.pickupFrom}` : 'сегодня, до 20:00');

  const render = () => {
    if (finished) return;
    const has = S.cart.size > 0;
    form.hidden = !has;
    emptyEl.hidden = has;
    if (!has) return;

    $('#coItems').innerHTML = [...S.cart].map(S.itemHtml).join('');
    $('#coSummaryItems').innerHTML = [...S.cart].map(([id, n]) => {
      const p = S.product(id);
      return `<li><span>${p.name} <b>× ${n}</b></span><span>${rub(p.price * n)}</span></li>`;
    }).join('');

    const total = S.totalSum();
    const now = total * prepay();
    $('#coTotal').textContent = rub(total);
    $('#coNow').textContent = rub(now);
    $('#coLater').textContent = rub(total - now);
    $('#coLaterRow').hidden = total - now === 0;

    const delivery = receive() === 'delivery';
    $('#addressField').hidden = !delivery;
    $('#receiveHint').textContent = hasPreorder()
      ? `В брони есть позиции из поставки ${SHIPMENT.date}: всё вместе можно забрать ${whenText()}.`
      : 'Все позиции в наличии: забрать можно сегодня.';
    const n = S.totalQty();
    $('#coWhere').textContent = `${n} ${packs(n)} · ${whereText()} · ${whenText()}`;
  };

  S.onChange(render);
  $('#coItems').addEventListener('click', (e) => { S.onItemClick(e); });
  form.addEventListener('change', (e) => {
    if (e.target.name === 'receive' && POINTS[e.target.value]) S.pickup = e.target.value;
    render();
  });

  const name = form.name, phone = form.phone, address = form.address;
  const validAddress = () => {
    if (receive() !== 'delivery') return true;
    const ok = address.value.trim().length > 5;
    const field = address.closest('.field');
    field.classList.toggle('is-invalid', !ok);
    $('.field__error', field).hidden = ok;
    address.setAttribute('aria-invalid', !ok);
    return ok;
  };
  name.addEventListener('blur', () => name.value && S.validName(name));
  phone.addEventListener('blur', () => phone.value && S.validPhone(phone));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const okAddress = validAddress(), okName = S.validName(name), okPhone = S.validPhone(phone);
    if (!okAddress || !okName || !okPhone) {
      const first = !okAddress ? address : !okName ? name : phone;
      first.focus();
      first.scrollIntoView({ block: 'center' });
      return;
    }
    const total = S.totalSum();
    const now = total * prepay();
    const n = S.totalQty();
    const rows = [
      ['Упаковок', n],
      ['Сумма брони', rub(total)],
      ['Оплачено', rub(now)],
      ...(total - now ? [['Доплата при получении', rub(total - now)]] : []),
      ['Где забрать', receive() === 'delivery' ? `Доставка: ${address.value.trim()}` : POINTS[receive()]],
      ['Когда', whenText()],
      ['Сообщим в', form.messenger.value],
    ];
    $('#coReceipt').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('#coDoneLead').textContent = `${name.value.trim()}, спасибо. Позиции в резерве; когда всё будет готово к выдаче, напишем в ${form.messenger.value}.`;
    finished = true;
    form.hidden = true;
    doneEl.hidden = false;
    S.clear();
    doneEl.focus();
    scrollTo({ top: 0 });
  });

  render();
})();

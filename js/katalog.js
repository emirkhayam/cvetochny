/* Каталог: вид (фото-кружки), раздел, цвет, сортировка. Состояние фильтров хранится в адресе страницы. */
(() => {
  'use strict';
  const { $, $$, cardHtml } = window.Shop;
  const { PRODUCTS, KINDS, COLORS } = window.SHOP;
  const form = $('#filters');
  const grid = $('#catalogGrid');
  const empty = $('#catalogEmpty');
  const count = $('#catalogCount');
  const reset = $('#filtersReset');

  const plural = (n) => {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return 'позиция';
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return 'позиции';
    return 'позиций';
  };

  /* Вид и цвет строятся из данных: показываем только то, что есть в каталоге.
     Фото вида — первая позиция этого вида. */
  const firstOf = (kind) => PRODUCTS.find((p) => p.kind === kind);
  $('#kindPicks').insertAdjacentHTML('beforeend', Object.entries(KINDS).filter(([k]) => firstOf(k)).map(([k, label]) =>
    `<label class="kind"><input type="radio" name="kind" value="${k}"><span class="kind__pic" aria-hidden="true"><img src="assets/img/${firstOf(k).img}.jpg" alt="" width="96" height="120" loading="lazy"></span><span class="kind__name">${label}</span></label>`).join(''));

  const hasColor = new Set(PRODUCTS.map((p) => p.color));
  $('#colorPicks').insertAdjacentHTML('beforeend', Object.entries(COLORS).filter(([k]) => hasColor.has(k)).map(([k, [label, hex]]) =>
    `<label class="swatch" title="${label}"><input type="checkbox" name="color" value="${k}"><span class="swatch__dot${hex ? '' : ' swatch__dot--mix'}"${hex ? ` style="--c:${hex}"` : ''}></span><span class="sr-only">${label}</span></label>`).join('')
    + '<span class="swatches__label" id="colorLabel" aria-hidden="true"></span>');
  const colorLabel = $('#colorLabel');

  $('[data-count="all"]').textContent = PRODUCTS.length;
  $('[data-count="preorder"]').textContent = PRODUCTS.filter((p) => p.group === 'preorder').length;
  $('[data-count="stock"]').textContent = PRODUCTS.filter((p) => p.group === 'stock').length;

  /* Адрес → форма */
  const params = new URLSearchParams(location.search);
  const list = (key) => (params.get(key) || '').split(',').filter(Boolean);
  const pick = (name, value) => $$(`[name="${name}"]`, form).forEach((r) => { r.checked = r.value === value; });
  pick('group', params.get('group') || '');
  pick('kind', list('kind')[0] || '');
  $$('[name="color"]', form).forEach((c) => { c.checked = list('color').includes(c.value); });
  form.sort.value = params.get('sort') || '';

  const read = () => ({
    group: form.querySelector('[name="group"]:checked')?.value || '',
    kind: form.querySelector('[name="kind"]:checked')?.value || '',
    color: $$('[name="color"]:checked', form).map((c) => c.value),
    sort: form.sort.value,
  });

  /* Разобранные позиции всегда уходят в конец списка */
  const soldLast = (a, b) => (a.left === 0) - (b.left === 0);
  const SORTS = {
    '': () => 0,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    left: (a, b) => a.left - b.left,
  };

  const render = () => {
    const f = read();
    const items = PRODUCTS.filter((p) => (!f.group || p.group === f.group)
      && (!f.kind || p.kind === f.kind)
      && (!f.color.length || f.color.includes(p.color)))
      .sort((a, b) => soldLast(a, b) || (SORTS[f.sort] || SORTS[''])(a, b));

    grid.innerHTML = items.map((p, i) => cardHtml(p, i, false)).join('');
    grid.hidden = !items.length;
    empty.hidden = !!items.length;
    count.textContent = items.length ? `${items.length} ${plural(items.length)}` : '';
    colorLabel.textContent = f.color.map((c) => COLORS[c][0].toLowerCase()).join(', ');
    reset.hidden = !(f.kind || f.color.length || f.group || f.sort);

    const q = new URLSearchParams();
    if (f.group) q.set('group', f.group);
    if (f.kind) q.set('kind', f.kind);
    if (f.color.length) q.set('color', f.color.join(','));
    if (f.sort) q.set('sort', f.sort);
    if (params.has('still')) q.set('still', '');
    const s = q.toString().replace(/still=$/, 'still');
    try { history.replaceState(null, '', s ? `?${s}` : location.pathname); } catch (e) { /* file:// в некоторых браузерах не даёт менять адрес */ }
  };

  form.addEventListener('change', render);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(render));
  $('#emptyReset').addEventListener('click', () => form.reset());
  render();
})();

/* Демонстрационные данные. В рабочей версии позиции, цены и остатки приходят из складской программы. */
window.SHOP = {
  LOW: 6, // с какого остатка показываем «осталось N уп.»
  SHIPMENT: { date: '30 ноября', bookUntil: '27 ноября', pickupFrom: '1 декабря' },
  POINTS: { 1: 'Пункт выдачи № 1', 2: 'Пункт выдачи № 2' },
  KINDS: { rose: 'Розы', chrys: 'Хризантемы', peony: 'Пионы', tulip: 'Тюльпаны', dahlia: 'Георгины', eustoma: 'Эустома', calla: 'Каллы' },
  COLORS: {
    white: ['Белый', '#F6F1E4'], pink: ['Розовый', '#E3A9B4'], red: ['Бордовый', '#7A1F2E'],
    orange: ['Оранжевый', '#D98A3D'], lilac: ['Сиреневый', '#A98BB5'], green: ['Зелёный', '#A9B88A'], mix: ['Микс', null],
  },
  PRODUCTS: [
    { id: 'chrys', group: 'preorder', kind: 'chrys', color: 'red', name: 'Хризантема «Бигуди»', img: 'cat-chrysanthemum', alt: 'Хризантема «Бигуди»: упаковка в крафте на бордовом фоне', price: 1450, qty: 25, left: 38 },
    { id: 'peony', group: 'preorder', kind: 'peony', color: 'pink', name: 'Пион «Сара Бернар»', img: 'cat-peony', alt: 'Пион «Сара Бернар»: упаковка в крафте на бордовом фоне', price: 2900, qty: 10, left: 6 },
    { id: 'tulip', group: 'preorder', kind: 'tulip', color: 'mix', name: 'Тюльпан, микс', img: 'cat-tulip', alt: 'Тюльпан, микс: упаковка в крафте на бордовом фоне', price: 1900, qty: 50, left: 52 },
    { id: 'rose-pink', group: 'preorder', kind: 'rose', color: 'pink', name: 'Роза пионовидная розовая', img: 'cat-rose-pink', alt: 'Роза пионовидная розовая: упаковка в крафте на бордовом фоне', price: 1700, qty: 20, left: 0 },
    { id: 'peony-2', group: 'preorder', kind: 'peony', color: 'white', name: 'Пион «Ширли Темпл»', img: 'cat-peony-2', alt: 'Пион «Ширли Темпл»: упаковка в крафте на бордовом фоне', price: 3100, qty: 10, left: 14 },
    { id: 'tulip-orange', group: 'preorder', kind: 'tulip', color: 'orange', name: 'Тюльпан оранжевый', img: 'cat-tulip-orange', alt: 'Тюльпан оранжевый: упаковка в крафте на бордовом фоне', price: 1750, qty: 50, left: 30 },
    { id: 'tulip-lilac', group: 'preorder', kind: 'tulip', color: 'lilac', name: 'Тюльпан пионовидный сиреневый', img: 'cat-tulip-lilac', alt: 'Тюльпан пионовидный сиреневый: упаковка в крафте на бордовом фоне', price: 2200, qty: 25, left: 3 },
    { id: 'rose-mix', group: 'preorder', kind: 'rose', color: 'mix', name: 'Роза, микс', img: 'cat-rose-mix', alt: 'Роза, микс: упаковка в крафте на бордовом фоне', price: 1850, qty: 25, left: 22 },
    { id: 'chrys-white', group: 'preorder', kind: 'chrys', color: 'white', name: 'Хризантема ромашковая', img: 'cat-chrys-white', alt: 'Хризантема ромашковая: упаковка в крафте на бордовом фоне', price: 1300, qty: 25, left: 41 },
    { id: 'calla', group: 'preorder', kind: 'calla', color: 'orange', name: 'Калла оранжевая', img: 'cat-calla', alt: 'Калла оранжевая: упаковка в крафте на бордовом фоне', price: 2600, qty: 10, left: 8 },
    { id: 'rose-white', group: 'stock', kind: 'rose', color: 'white', name: 'Роза белая', img: 'cat-rose-white', alt: 'Роза белая: упаковка в крафте на бордовом фоне', price: 2100, qty: 25, left: 12 },
    { id: 'eustoma', group: 'stock', kind: 'eustoma', color: 'white', name: 'Эустома белая', img: 'cat-eustoma', alt: 'Эустома белая: упаковка в крафте на бордовом фоне', price: 1200, qty: 10, left: 4 },
    { id: 'dahlia', group: 'stock', kind: 'dahlia', color: 'mix', name: 'Георгин, микс', img: 'cat-dahlia', alt: 'Георгин, микс: упаковка в крафте на бордовом фоне', price: 1600, qty: 15, left: 9 },
    { id: 'rose-green', group: 'stock', kind: 'rose', color: 'green', name: 'Роза зелёная «Лимбо»', img: 'cat-green', alt: 'Роза зелёная «Лимбо»: упаковка в крафте на бордовом фоне', price: 1950, qty: 25, left: 15 },
    { id: 'rose-magenta', group: 'stock', kind: 'rose', color: 'pink', name: 'Роза малиновая', img: 'cat-rose-magenta', alt: 'Роза малиновая: упаковка в крафте на бордовом фоне', price: 1900, qty: 25, left: 7 },
    { id: 'dahlia-cream', group: 'stock', kind: 'dahlia', color: 'white', name: 'Георгин кремовый', img: 'cat-dahlia-cream', alt: 'Георгин кремовый: упаковка в крафте на бордовом фоне', price: 1800, qty: 15, left: 2 },
  ],
};

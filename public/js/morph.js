// Yengil DOM yangilash: butun ekranni qayta chizish o'rniga faqat o'zgargan joylarni almashtiradi.
// Natija: tugmalar "yo'qolib qolmaydi" (bosish yo'qolmaydi), animatsiyalar qayta boshlanmaydi,
// rasmlar qayta yuklanmaydi, brauzer kamroq ishlaydi va xotira kamroq sarflanadi.
//  data-keep — element ichini skript o'zi boshqaradi (figuralar, banner): faqat yaratilganda chiziladi
//  data-k    — kalit: kalit o'zgarsa element yangidan yaratiladi (masalan, boshqa oyna ochilganda)

const tpl = document.createElement('template');

function same(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return false;
  if (a.nodeType === 1) {
    const ka = a.getAttribute('data-k'), kb = b.getAttribute('data-k');
    if (ka !== kb) return false;
  }
  return true;
}

function attrs(a, b, keep) {
  if (!keep) {
    for (let i = a.attributes.length - 1; i >= 0; i--) {
      const n = a.attributes[i].name;
      if (!b.hasAttribute(n)) a.removeAttribute(n);
    }
  }
  for (const { name, value } of b.attributes) {
    if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  }
  // input qiymati: foydalanuvchi yozayotgan bo'lsa tegmaymiz
  if ((a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && document.activeElement !== a) {
    const v = b.tagName === 'TEXTAREA' ? b.textContent : (b.getAttribute('value') ?? '');
    if (a.value !== v) a.value = v;
  }
}

function children(a, b) {
  const an = Array.from(a.childNodes), bn = Array.from(b.childNodes);
  for (let i = 0; i < bn.length; i++) {
    const x = an[i], y = bn[i];
    if (!x) { a.appendChild(y); continue; }
    // data-keep elementi faqat yangi HTMLda ham data-keep (va o'sha data-fill) bo'lsa saqlanadi — aks holda almashtiriladi
    if (!same(x, y) || (x.nodeType === 1 && x.hasAttribute('data-keep') && (!y.hasAttribute('data-keep') || x.getAttribute('data-fill') !== y.getAttribute('data-fill') && !x.hasAttribute('data-fill') !== !y.hasAttribute('data-fill')))) { a.replaceChild(y, x); continue; }
    if (x.nodeType !== 1) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; continue; }
    const keep = x.hasAttribute('data-keep');
    attrs(x, y, keep);
    if (keep || x.tagName === 'TEXTAREA') continue;
    children(x, y);
  }
  for (let i = an.length - 1; i >= bn.length; i--) a.removeChild(an[i]);
}

//  data-fill — katta o'zgarmas ichki HTML (masalan, o'yin taxtasi SVG): har safar qayta tahlil qilinmaydi,
//               faqat kalit o'zgarganda FILL dan olib qo'yiladi (element data-keep bo'lishi kerak)
export const FILL = new Map();
export function morph(root, html) {
  tpl.innerHTML = html;
  children(root, tpl.content);
  tpl.innerHTML = '';
  for (const el of root.querySelectorAll('[data-fill]')) {
    const k = el.getAttribute('data-fill');
    if (el.getAttribute('data-filled') === k) continue;
    const h = FILL.get(k);
    if (h == null) continue;
    el.innerHTML = h;
    el.setAttribute('data-filled', k);
  }
}

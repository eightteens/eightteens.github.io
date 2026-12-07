/* Перевод встроенных страниц (игра, 3D-робот, форма, Aquajenix) без переписывания их кода.
   Язык берётся из ?lang= или из выбора на сайте (localStorage et_lang). Тексты в страницах написаны
   по-русски; словарь window.I18N = { en: {...}, kk: {...}, re: [[/шаблон/, {en: fn, kk: fn}], ...] }
   переводит текстовые узлы и подписи (title, aria-label, placeholder, alt) целиком, по точному совпадению,
   в том числе те, что страница дописывает позже. */
(function(){
  let lang = new URLSearchParams(location.search).get("lang");
  if(!lang){ try{ lang = JSON.parse(localStorage.getItem("et_lang") || "null"); }catch{ lang = null; } }
  if(!["en", "kk"].includes(lang)) return;
  document.documentElement.lang = lang;
  const D = () => (window.I18N && window.I18N[lang]) || {};
  const RE = () => (window.I18N && window.I18N.re) || [];
  const tr = s => {
    const core = s.trim(); if(!core || !/[А-Яа-яЁё]/.test(core)) return null;
    let v = D()[core];
    if(v == null) for(const [re, f] of RE()){ const m = core.match(re); if(m && f[lang]){ v = f[lang](m, x => D()[x] || x); break; } }
    if(v == null) return null;
    const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0];
    return lead + v + tail;
  };
  const ATTRS = ["title", "aria-label", "placeholder", "alt"];
  const doNode = n => {
    if(n.nodeType === 3){ const v = tr(n.nodeValue); if(v != null && v !== n.nodeValue) n.nodeValue = v; return; }
    if(n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName)) return;
    ATTRS.forEach(a => { const o = n.getAttribute(a); if(o){ const v = tr(o); if(v != null && v !== o) n.setAttribute(a, v); } });
    for(const c of n.childNodes) doNode(c);
  };
  const run = () => {
    doNode(document.body);
    const tt = tr(document.title); if(tt) document.title = tt;
    new MutationObserver(ms => ms.forEach(m => {
      if(m.type === "characterData") doNode(m.target);
      else if(m.type === "attributes") doNode(m.target);
      else m.addedNodes.forEach(doNode);
    })).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();

/* EightTeens — визуальные эффекты и плавность.
   Инерционная прокрутка, курсор, магнитные кнопки, наклон и подсветка карточек, рябь от клика,
   сеть частиц на первом экране, индикатор раздела в меню, кнопка «наверх», заставка.
   app.js после каждой перерисовки шлёт событие et:paint — здесь всё перепривязывается.
   При prefers-reduced-motion почти всё отключено; на сенсорных экранах нет курсора и инерции. */
(function(){
"use strict";
const root = document.documentElement;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;

/* ---------- заставка (раз за сессию) ---------- */
(function intro(){
  let seen = false; try{ seen = sessionStorage.getItem("et_intro") === "1"; sessionStorage.setItem("et_intro", "1"); }catch{}
  if(seen || reduced()) return;
  const n = document.createElement("div"); n.className = "intro"; n.setAttribute("aria-hidden", "true");
  n.innerHTML = `<div class="intro-in"><img src="images/logo.svg" alt="" width="96" height="96"><b>${"EightTeens".split("").map((c, i) => `<span style="--i:${i}">${c}</span>`).join("")}</b><i class="intro-bar"></i></div>`;
  document.body.appendChild(n);
  root.classList.add("intro-run"); // анимации первого экрана ждут конца заставки
  const done = () => { n.classList.add("out"); setTimeout(() => root.classList.remove("intro-run"), 250); setTimeout(() => n.remove(), 900); };
  setTimeout(done, 1250);
})();

/* ---------- инерционная прокрутка ---------- */
const SM = { y: scrollY, target: scrollY, raf: 0, active: false, anim: null, vel: 0 };
const maxY = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
function smLoop(){
  SM.raf = 0;
  const prev = SM.y;
  if(SM.anim){
    const a = SM.anim, k = clamp((performance.now() - a.t0) / a.dur, 0, 1);
    const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    SM.y = a.from + (a.to - a.from) * e; SM.target = SM.y;
    if(k >= 1){ SM.anim = null; }
  }else{
    const now = performance.now(), dt = Math.min(64, now - (SM.t || now)); SM.t = now;
    SM.y = lerp(SM.y, SM.target, 1 - Math.pow(.9, dt / 16.7 || 1));
    if(Math.abs(SM.target - SM.y) < .4) SM.y = SM.target;
  }
  window.scrollTo({ top: SM.y, behavior: "instant" });
  SM.vel = lerp(SM.vel, SM.y - prev, .3);
  setVel(SM.vel);
  if(SM.anim || SM.y !== SM.target){ SM.raf = requestAnimationFrame(smLoop); }
  else { SM.active = false; SM.vel = 0; SM.t = 0; setVel(0); }
}
let tickerEl = null;
function setVel(v){ if(tickerEl) tickerEl.style.setProperty("--vel", Math.abs(v) < .05 ? "0" : v.toFixed(2)); }
function smStart(){ SM.active = true; if(!SM.raf) SM.raf = requestAnimationFrame(smLoop); }
// колесо мыши прокручивает страницу нативно: перехват прокрутки давал задержку и рывки.
// Если человек сам крутит во время перехода по якорю — отдаём ему прокрутку.
["wheel", "touchstart", "keydown"].forEach(ev => addEventListener(ev, () => { if(SM.anim){ SM.anim = null; cancelAnimationFrame(SM.raf); SM.raf = 0; SM.active = false; } }, { passive: true }));
// плавный переход по якорям: сначала разгон, потом торможение
function scrollToY(y){
  y = clamp(y, 0, maxY());
  if(reduced()){ window.scrollTo({ top: y, behavior: "instant" }); return; }
  const from = scrollY, dist = Math.abs(y - from);
  SM.anim = { from, to: y, t0: performance.now(), dur: clamp(500 + dist * .25, 650, 1500) };
  smStart();
}
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if(!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  const id = a.getAttribute("href").slice(1);
  e.preventDefault();
  // меню на телефоне перерисовывает страницу — ищем цель после перерисовки
  requestAnimationFrame(() => {
    const t = id === "top" || !id ? null : document.getElementById(id);
    scrollToY(t ? t.getBoundingClientRect().top + scrollY - 88 : 0);
    try{ history.replaceState(null, "", id ? "#" + id : location.pathname); }catch{}
  });
});

/* ---------- прогресс, параллакс, кнопка «наверх» ---------- */
const topBtn = document.createElement("button");
topBtn.className = "totop"; topBtn.type = "button"; topBtn.setAttribute("aria-label", "Up");
topBtn.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" class="tt-bg"/><circle cx="24" cy="24" r="21" class="tt-ring" pathLength="100"/><path d="M24 31V17m-6 6 6-6 6 6" class="tt-ar"/></svg>`;
topBtn.addEventListener("click", () => scrollToY(0));
document.body.appendChild(topBtn);
const PX = { els: [], h: 0, raf: 0, shown: null };
function scrollFx(){
  PX.raf = 0;
  const y = scrollY, show = y > 700;
  if(show !== PX.shown){ PX.shown = show; topBtn.classList.toggle("show", show); }
  if(reduced() || y > PX.h + 200) return; // первый экран уже не виден — не трогаем
  for(const [el, k] of PX.els) el.style.translate = `0 ${(y * k).toFixed(1)}px`;
}
addEventListener("scroll", () => { if(!PX.raf) PX.raf = requestAnimationFrame(scrollFx); }, { passive: true });

/* ---------- курсор ---------- */
const C = { x: innerWidth / 2, y: innerHeight / 2, rx: innerWidth / 2, ry: innerHeight / 2, on: false, raf: 0 };
let dot, ring, ringLbl;
if(fine && !reduced()){
  root.classList.add("cur-on");
  dot = document.createElement("div"); dot.className = "cur-dot";
  ring = document.createElement("div"); ring.className = "cur-ring";
  ringLbl = document.createElement("span"); ring.appendChild(ringLbl);
  document.body.append(ring, dot);
  const LBL = { play: "▶", view: "↗", drag: "⟲" };
  addEventListener("mousemove", e => {
    C.x = e.clientX; C.y = e.clientY;
    if(!C.on){ C.on = true; C.rx = C.x; C.ry = C.y; root.classList.add("cur-in"); }
    dot.style.transform = `translate(${C.x}px,${C.y}px)`;
    if(!C.raf) C.raf = requestAnimationFrame(curLoop);
  }, { passive: true });
  document.addEventListener("mouseleave", () => { C.on = false; root.classList.remove("cur-in"); });
  addEventListener("blur", () => { C.on = false; root.classList.remove("cur-in"); });
  document.addEventListener("mouseover", e => {
    const t = e.target;
    const txt = t.closest("input, textarea, select, [contenteditable]");
    const frame = t.closest("iframe");
    const hov = t.closest("a, button, label, summary, [data-zoom], [data-act], .porthole");
    const lbl = t.closest("[data-cursor]");
    ring.classList.toggle("hov", !!hov && !txt);
    root.classList.toggle("cur-txt", !!txt || !!frame);
    const k = lbl && !hov ? lbl.dataset.cursor : "";
    ringLbl.textContent = LBL[k] || "";
    ring.classList.toggle("lbl", !!LBL[k]);
  });
  addEventListener("mousedown", () => ring.classList.add("down"));
  addEventListener("mouseup", () => ring.classList.remove("down"));
  function curLoop(){
    C.rx = lerp(C.rx, C.x, .2); C.ry = lerp(C.ry, C.y, .2);
    if(Math.abs(C.rx - C.x) < .1 && Math.abs(C.ry - C.y) < .1){ C.rx = C.x; C.ry = C.y; C.raf = 0; }
    else C.raf = requestAnimationFrame(curLoop);
    ring.style.transform = `translate(${C.rx.toFixed(1)}px,${C.ry.toFixed(1)}px)`;
  }
}

/* ---------- магнитные кнопки, наклон и подсветка карточек ---------- */
const MAG = ".btn, .iconbtn, .lang button, nav.links a, .totop, .porthole, .seg button, .cart-fab";
const TILT = ".badge, .robot-pic, .tl-card, .rcard, .facts > div, .about article, .feat li";
const GLOW = ".badge, .tl-card, .rcard, .sp-card, .pcard, .first-card, .facts > div, .about article, form.box, .feat li, .plist li, .titleblock .tb-c, .contacts a, .contacts .mailpill";
let magEl = null, tiltEl = null, glowEl = null;
if(fine && !reduced()){
  document.addEventListener("pointermove", e => {
    const t = e.target;
    const m = t.closest && t.closest(MAG);
    if(magEl && magEl !== m){ magEl.style.removeProperty("--mgx"); magEl.style.removeProperty("--mgy"); }
    magEl = m;
    if(m){
      const r = m.getBoundingClientRect(), s = m.matches(".btn-xl, .porthole") ? .22 : .3;
      m.style.setProperty("--mgx", ((e.clientX - r.left - r.width / 2) * s).toFixed(1) + "px");
      m.style.setProperty("--mgy", ((e.clientY - r.top - r.height / 2) * s * 1.2).toFixed(1) + "px");
    }
    const g = t.closest && t.closest(GLOW);
    if(glowEl && glowEl !== g){ glowEl.style.removeProperty("--px"); glowEl.style.removeProperty("--py"); }
    glowEl = g;
    if(g){ const r = g.getBoundingClientRect(); g.style.setProperty("--px", (e.clientX - r.left) + "px"); g.style.setProperty("--py", (e.clientY - r.top) + "px"); }
    const tl = t.closest && t.closest(TILT);
    if(tiltEl && tiltEl !== tl){ tiltEl.style.removeProperty("--rx"); tiltEl.style.removeProperty("--ry"); }
    tiltEl = tl;
    if(tl){
      const r = tl.getBoundingClientRect(), k = tl.matches(".robot-pic") ? 8 : 5;
      tl.style.setProperty("--ry", (((e.clientX - r.left) / r.width - .5) * k).toFixed(2) + "deg");
      tl.style.setProperty("--rx", ((.5 - (e.clientY - r.top) / r.height) * k).toFixed(2) + "deg");
    }
    const hero = t.closest && t.closest(".hero");
    if(hero){ const r = hero.getBoundingClientRect(); hero.style.setProperty("--hx", (e.clientX - r.left) + "px"); hero.style.setProperty("--hy", (e.clientY - r.top) + "px"); }
  }, { passive: true });
}

/* ---------- рябь по воде от клика ---------- */
if(!reduced()){
  document.addEventListener("pointerdown", e => {
    if(e.button !== 0 || (e.target.closest && e.target.closest("input, textarea, select, .drawer, iframe"))) return;
    const w = document.createElement("i"); w.className = "ripple";
    w.style.left = e.clientX + "px"; w.style.top = e.clientY + "px";
    document.body.appendChild(w); setTimeout(() => w.remove(), 900);
  });
}

/* ---------- сеть частиц на первом экране ---------- */
const NET = { cv: null, ctx: null, pts: [], w: 0, h: 0, dpr: 1, vis: true, raf: 0, mx: -9999, my: -9999 };
function heroNet(){
  const hero = document.querySelector(".hero");
  if(!hero || reduced()) return;
  if(NET.cv && hero.contains(NET.cv)) return;
  const cv = document.createElement("canvas"); cv.className = "hero-net"; cv.setAttribute("aria-hidden", "true");
  hero.prepend(cv);
  NET.cv = cv; NET.ctx = cv.getContext("2d");
  const size = () => {
    NET.dpr = Math.min(fine ? 1.5 : 1, devicePixelRatio || 1);
    NET.w = hero.clientWidth; NET.h = hero.clientHeight;
    cv.width = NET.w * NET.dpr; cv.height = NET.h * NET.dpr;
    const n = Math.round(clamp(NET.w * NET.h / 20000, 20, fine ? 60 : 30));
    NET.pts = Array.from({ length: n }, () => ({ x: Math.random() * NET.w, y: Math.random() * NET.h, vx: (Math.random() - .5) * .25, vy: -.08 - Math.random() * .25, r: .8 + Math.random() * 1.8, b: Math.random() < .18 }));
  };
  size();
  new ResizeObserver(size).observe(hero);
  hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); NET.mx = e.clientX - r.left; NET.my = e.clientY - r.top; });
  hero.addEventListener("pointerleave", () => { NET.mx = NET.my = -9999; });
  new IntersectionObserver(es => { NET.vis = es[0].isIntersecting; if(NET.vis && !NET.raf) NET.raf = requestAnimationFrame(netDraw); }).observe(hero);
  if(!NET.raf) NET.raf = requestAnimationFrame(netDraw);
}
function netDraw(){
  NET.raf = 0;
  if(!NET.vis || document.hidden || !NET.cv || !NET.cv.isConnected) return;
  const { ctx, pts, w, h, dpr } = NET, dark = true;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  for(const p of pts){
    const dx = p.x - NET.mx, dy = p.y - NET.my, d2 = dx * dx + dy * dy;
    if(d2 < 22000){ const f = (1 - d2 / 22000) * .6; p.x += dx / Math.sqrt(d2 + 1) * f; p.y += dy / Math.sqrt(d2 + 1) * f; }
    p.x += p.vx; p.y += p.vy;
    if(p.y < -10){ p.y = h + 10; p.x = Math.random() * w; }
    if(p.x < -10) p.x = w + 10; if(p.x > w + 10) p.x = -10;
  }
  ctx.lineWidth = 1;
  for(let i = 0; i < pts.length; i++){
    const a = pts[i];
    for(let j = i + 1; j < pts.length; j++){
      const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
      if(d2 < 13000){ ctx.strokeStyle = `rgba(125,178,255,${(1 - d2 / 13000) * .22})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    const mx = a.x - NET.mx, my = a.y - NET.my, md = mx * mx + my * my;
    if(md < 30000){ ctx.strokeStyle = `rgba(255,201,40,${(1 - md / 30000) * .45})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(NET.mx, NET.my); ctx.stroke(); }
  }
  for(const p of pts){
    ctx.fillStyle = p.b ? "rgba(63,209,193,.85)" : dark ? "rgba(191,214,255,.7)" : "#7DB2FF";
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  NET.raf = requestAnimationFrame(netDraw);
}
document.addEventListener("visibilitychange", () => { if(!document.hidden && NET.vis && !NET.raf && NET.cv) NET.raf = requestAnimationFrame(netDraw); });

/* ---------- заголовок первого экрана: слова выезжают по очереди ---------- */
function splitHero(){
  const h = document.querySelector(".hero h1");
  if(!h || h.dataset.split || reduced()) return;
  h.dataset.split = "1";
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(c => {
      if(c.nodeType === 3){
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(part => {
          if(!part) return;
          if(/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("span"); w.className = "w";
          const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--wi", i++);
          w.appendChild(s); frag.appendChild(w);
        });
        c.replaceWith(frag);
      }else if(c.nodeType === 1) walk(c);
    });
  };
  walk(h);
}

/* ---------- меню: пилюля под активным разделом; сегменты команды ---------- */
let spyIO = null;
function navSpy(){
  const nav = document.querySelector("nav.links"); if(!nav) return;
  const pill = nav.querySelector(".nav-pill");
  const move = a => {
    nav.querySelectorAll("a").forEach(x => x.classList.toggle("on", x === a));
    if(!pill) return;
    if(!a){ pill.style.opacity = "0"; return; }
    pill.style.opacity = "1";
    pill.style.width = a.offsetWidth + "px";
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  spyIO?.disconnect();
  const vis = new Map();
  spyIO = new IntersectionObserver(es => {
    es.forEach(e => vis.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
    let best = null, bv = 0;
    vis.forEach((v, id) => { if(v > bv){ bv = v; best = id; } });
    move(best ? nav.querySelector(`a[href="#${best}"]`) : null);
  }, { rootMargin: "-35% 0px -55% 0px", threshold: [0, .01, .5, 1] });
  document.querySelectorAll("main section[id]").forEach(s => spyIO.observe(s));
}
function segPill(){
  const seg = document.querySelector("#team .seg"); if(!seg) return;
  const pill = seg.querySelector(".seg-pill"), b = seg.querySelector('button[aria-pressed="true"]');
  if(!pill || !b) return;
  pill.style.width = b.offsetWidth + "px"; pill.style.height = b.offsetHeight + "px";
  pill.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`;
}
document.addEventListener("et:seg", segPill);
addEventListener("resize", segPill);

/* ---------- после каждой перерисовки ---------- */
let animIO = null;
function onPaint(){
  NET.cv = null;
  const hero = document.querySelector(".hero");
  PX.h = hero ? hero.offsetHeight : 0;
  PX.els = [[".hero-grid", .22], [".hero-art", -.1], [".hero-text", .08]].map(([s, k]) => [document.querySelector(s), k]).filter(x => x[0]);
  tickerEl = document.querySelector(".ticker");
  animIO?.disconnect();
  animIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("on", e.isIntersecting)));
  document.querySelectorAll(".band.deep, .ticker-wrap").forEach(n => animIO.observe(n));
  PX.shown = null; scrollFx();
  heroNet(); splitHero(); navSpy();
  requestAnimationFrame(() => { segPill(); document.querySelector("#team .seg")?.classList.add("ready"); });
  if(!SM.active){ SM.y = SM.target = scrollY; }
}
document.addEventListener("et:paint", onPaint);
if(document.querySelector("#app > *")) onPaint();
document.fonts?.ready.then(() => { segPill(); navSpy(); });
})();

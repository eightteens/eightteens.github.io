(function(){
"use strict";

/* ================= data & state ================= */
const DEFAULT = window.SITE_DEFAULT;
const SCRIPT_URL = String(window.EIGHTTEENS_SCRIPT_URL || "").trim();
const DEMO = !SCRIPT_URL;
const LS = {
  get(k){ try{ return localStorage.getItem(k); }catch{ return null; } },
  set(k,v){ try{ localStorage.setItem(k,v); return true; }catch{ return false; } },
  del(k){ try{ localStorage.removeItem(k); }catch{} }
};
const SS = {
  get(k){ try{ return sessionStorage.getItem(k); }catch{ return null; } },
  set(k,v){ try{ sessionStorage.setItem(k,v); }catch{} },
  del(k){ try{ sessionStorage.removeItem(k); }catch{} }
};
let SAVED = structuredClone(DEFAULT);
let D = structuredClone(DEFAULT);
const S = {
  lang: pickLang(), elang: "ru", filter: "all", faqOpen: 0, rating: 5,
  reviews: [], reviewMsg: null, contactMsg: null, sending: false,
  token: SS.get("et_token") || "", admin: false, editorOpen: false, tab: "main",
  dirty: false, saving: false, saveMsg: null, inbox: null, inboxMsg: null, menu: false,
  tipIdx: 0, tipOn: false, cheer: 0, taps: 0
};
S.admin = !!S.token || (DEMO && LS.get("et_demo_admin") === "1");

function pickLang(){
  const q = new URLSearchParams(location.search).get("lang");
  const saved = LS.get("et_lang");
  const nav = (navigator.language || "en").slice(0,2).toLowerCase();
  const cand = q || saved || (nav === "kk" ? "kk" : nav === "ru" ? "ru" : "en");
  return ["en","ru","kk"].includes(cand) ? cand : "en";
}

/* ================= helpers ================= */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const isLoc = v => v && typeof v === "object" && !Array.isArray(v) && ("en" in v || "ru" in v || "kk" in v);
const t = v => isLoc(v) ? (v[S.lang] || v.en || v.ru || v.kk || "") : (v ?? "");
const T0 = performance.now();
const el = () => ((performance.now() - T0) / 1000).toFixed(2) + "s";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function getPath(obj, path){ return path.split(".").reduce((o,k) => o == null ? o : o[k], obj); }
function setPath(obj, path, val){ const ks = path.split("."); const last = ks.pop(); const o = ks.reduce((o,k) => o[k], obj); o[last] = val; }
const loc = (en, ru, kk) => ({ en, ru, kk: kk ?? ru });

/* ================= UI strings ================= */
const UI = {
  nav: { about: loc("About","О нас","Біз туралы"), team: loc("Team","Команда","Команда"), project: loc("Project","Проект","Жоба"), game: loc("Mini-game","Игра","Ойын"), studio: loc("Route Studio","Route Studio","Route Studio"), guide: loc("All about FLL","Всё о FLL","FLL туралы"), kit: loc("Team kit","Форма","Форма"), pit: loc("Pit area","Питзона","Питзона"), robot: loc("Robot","Робот","Робот"), season: loc("Season","Сезон","Маусым"), gallery: loc("Gallery","Галерея","Галерея"), shop: loc("Shop","Магазин","Дүкен"), first: loc("FIRST","FIRST","FIRST"), faq: loc("FAQ","Вопросы","Сұрақтар"), reviews: loc("Feedback","Отзывы","Пікірлер"), contact: loc("Contact","Контакты","Байланыс") },
  writeUs: loc("Write to us","Написать нам","Бізге жазу"),
  heroCta: loc("Our project","Наш проект","Біздің жоба"),
  playGame: loc("Play the mini-game","Сыграть в мини-игру","Шағын ойынды ойнау"),
  openStudio: loc("Open Route Studio","Открыть Route Studio","Route Studio ашу"),
  meet: loc("Meet the team","Познакомиться","Танысу"),
  next: loc("Next","Далее","Келесі"),
  today: loc("today!","сегодня!","бүгін!"),
  inDays: n => ({ en: `in ${n} day${n === 1 ? "" : "s"}`, ru: `через ${n} ${ruPlural(n,"день","дня","дней")}`, kk: `${n} күннен кейін` }),
  all: loc("All","Все","Барлығы"),
  date: loc("Date","Дата","Күні"), event: loc("Stage","Этап","Кезең"), place: loc("City","Город","Қала"), status: loc("Status","Статус","Мәртебе"),
  done: loc("Done ✓","Пройден ✓","Өтті ✓"), now: loc("Now","Сейчас","Қазір"), soon: loc("Next","Следующий","Келесі"), later: loc("Upcoming","Впереди","Алда"),
  approx: loc("(date TBC)","(дата уточняется)","(күні нақтыланады)"),
  toolTitle: loc("FLL Route Studio","FLL Route Studio","FLL Route Studio"),
  toolText: loc("Our own 3D app: we plan routes on the BIOGLOW table and generate robot code.","Наше собственное 3D-приложение: планируем маршруты на поле BIOGLOW и генерируем код робота.","Өз 3D қосымшамыз: BIOGLOW алаңында маршрут жоспарлап, робот кодын жасаймыз."),
  photoSoon: loc("Photo coming soon","Фото скоро будет","Сурет жақында"),
  galleryTitle: loc("Gallery","Галерея","Галерея"),
  fullScreen: loc("Open full screen","Открыть на весь экран","Толық экранда ашу"),
  askBot: loc("I am Segiz, the EightTeens robot. Tap me for a fact about FLL and Mangystau!","Я Сегиз, робот EightTeens. Нажми на меня — расскажу факт про FLL и Мангыстау!","Мен Сегізбін, EightTeens роботы. Мені бас — FLL мен Маңғыстау туралы дерек айтамын!"),
  rvName: loc("Your name or team *","Ваше имя или команда *","Атыңыз немесе команда *"),
  rvRole: loc("Who are you?","Кто вы?","Сіз кімсіз?"),
  roles: { expert: loc("Expert","Эксперт","Сарапшы"), judge: loc("Judge","Судья","Төреші"), team: loc("FLL team","Команда FLL","FLL командасы"), parent: loc("Parent / guest","Родитель / гость","Ата-ана / қонақ") },
  rating: loc("Rating","Оценка","Баға"),
  rvText: loc("Your feedback *","Ваш отзыв *","Пікіріңіз *"),
  rvSend: loc("Send feedback","Отправить отзыв","Пікір жіберу"),
  rvNone: loc("No feedback yet. Be the first!","Отзывов пока нет. Будьте первыми!","Әзірге пікір жоқ. Бірінші болыңыз!"),
  rvCount: (n, avg) => ({ en: `${n} review${n === 1 ? "" : "s"} · ★ ${avg}`, ru: `${n} ${ruPlural(n,"отзыв","отзыва","отзывов")} · ★ ${avg}`, kk: `${n} пікір · ★ ${avg}` }),
  rvThanks: loc("Thank you! Your feedback will appear after moderation.","Спасибо! Отзыв появится после проверки.","Рахмет! Пікір тексерілгеннен кейін шығады."),
  cName: loc("Name *","Имя *","Аты *"),
  cEmail: loc("Email *","Email *","Email *"),
  cTopic: loc("Topic","Тема","Тақырып"),
  topics: { sponsor: loc("Sponsorship","Спонсорство","Демеушілік"), expert: loc("Expert help","Помощь эксперта","Сарапшы көмегі"), scrimmage: loc("Friendly scrimmage","Тренировка с командой","Достық жаттығу"), other: loc("Other","Другое","Басқа") },
  cText: loc("Message *","Сообщение *","Хабарлама *"),
  cSend: loc("Send message","Отправить","Жіберу"),
  cThanks: loc("Message sent! We will reply by email.","Сообщение отправлено! Ответим на email.","Хабарлама жіберілді! Email арқылы жауап береміз."),
  sending: loc("Sending…","Отправляем…","Жіберілуде…"),
  errShort: loc("Please write at least one full sentence.","Напишите хотя бы одно полное предложение.","Кем дегенде бір толық сөйлем жазыңыз."),
  errName: loc("Please enter your name.","Введите имя.","Атыңызды жазыңыз."),
  errEmail: loc("Please check your email address.","Проверьте email.","Email-ді тексеріңіз."),
  errFast: loc("Please take a moment to fill in the form.","Пожалуйста, заполните форму внимательно.","Форманы асықпай толтырыңыз."),
  errNet: loc("Could not send. Please try again or write to us directly.","Не получилось отправить. Попробуйте ещё раз или напишите нам напрямую.","Жіберу мүмкін болмады. Қайталап көріңіз немесе тікелей жазыңыз."),
  demoNote: loc("Preview mode: forms start working after the site is connected to Google Sheets.","Режим превью: формы заработают после подключения к Google Таблице.","Алдын ала қарау режимі: формалар Google Кестеге қосылғаннан кейін жұмыс істейді."),
  contactUs: loc("Contacts","Контакты","Байланыс"),
  copy: loc("Copy","Копировать","Көшіру"),
  copied: loc("Email copied","Email скопирован","Email көшірілді"),
  orgLogin: loc("Team login","Вход для команды","Команда кіруі"),
  logout: loc("Log out","Выйти","Шығу"),
  theme: loc("Switch theme","Сменить тему","Тақырыпты ауыстыру"),
  menu: loc("Menu","Меню","Мәзір"),
  evOpen: loc("Schedule & countdown","Расписание и таймер","Кесте және таймер"),
  shopOpen: loc("Open the shop","Открыть магазин","Дүкенді ашу"),
  free: loc("Free","Бесплатно","Тегін"),
  shopNote: loc("Digital files arrive by email. Merch: pick-up in Aktau.","Цифровые файлы приходят на почту. Мерч — самовывоз в Актау.","Цифрлық файлдар поштаға келеді. Мерч — Ақтауда алып кету."),
  inDev: loc("In development","В разработке","Әзірленуде"),
  youHere: loc("You are here","Вы здесь","Сіз осындасыз"),
  firstSite: loc("Our site about all FIRST categories","Наш сайт обо всех категориях FIRST","Барлық FIRST санаттары туралы сайтымыз"),
  soonSite: loc("Coming soon","Скоро","Жақында")
};
function ruPlural(n,a,b,c){ const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; }
const MONTHS = { en:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], ru:["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"], kk:["қаңтар","ақпан","наурыз","сәуір","мамыр","маусым","шілде","тамыз","қыркүйек","қазан","қараша","желтоқсан"] };
const MONTHS_N = { en:["January","February","March","April","May","June","July","August","September","October","November","December"], ru:["январь","февраль","март","апрель","май","июнь","июль","август","сентябрь","октябрь","ноябрь","декабрь"], kk: MONTHS.kk };

/* ================= dates (Aktau, UTC+5) ================= */
const todayISO = () => new Date(Date.now() + 5 * 3600000).toISOString().slice(0,10);
const dayNum = iso => Math.round(Date.parse(iso + "T00:00:00Z") / 86400000);
function fmtDate(ev){
  const p = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? { y:+m[1], mo:+m[2]-1, d:+m[3] } : null; };
  const a = p(ev.date); if(!a) return esc(ev.date || "");
  if(ev.approx) return `${MONTHS_N[S.lang][a.mo]} ${a.y}`;
  const b = p(ev.end);
  if(S.lang === "en"){
    if(b && b.mo === a.mo) return `${a.d}–${b.d} ${MONTHS.en[a.mo]} ${a.y}`;
    if(b) return `${a.d} ${MONTHS.en[a.mo]} – ${b.d} ${MONTHS.en[b.mo]} ${b.y}`;
    return `${a.d} ${MONTHS.en[a.mo]} ${a.y}`;
  }
  const M = MONTHS[S.lang];
  if(b && b.mo === a.mo) return `${a.d}–${b.d} ${M[a.mo]} ${a.y}`;
  if(b) return `${a.d} ${M[a.mo]} – ${b.d} ${M[b.mo]} ${b.y}`;
  return `${a.d} ${M[a.mo]} ${a.y}`;
}
function eventsInfo(){
  const today = todayISO();
  const evs = (D.season.events || []).filter(e => e.date).slice().sort((x,y) => x.date.localeCompare(y.date));
  let nextIdx = -1;
  const list = evs.map((e,i) => {
    const end = e.end || e.date;
    let st = end < today ? "done" : (e.date <= today ? "now" : "later");
    if(st !== "done" && nextIdx < 0){ nextIdx = i; if(st === "later") st = "soon"; }
    return { e, st };
  });
  return { list, next: nextIdx >= 0 ? list[nextIdx].e : null, doneCount: list.filter(x => x.st === "done").length };
}

/* ================= API ================= */
async function api(action, payload){
  const r = await fetch(SCRIPT_URL, { method:"POST", body: JSON.stringify({ action, ...payload }) });
  const j = await r.json();
  if(j && j.error === "auth"){ S.token = ""; S.admin = false; SS.del("et_token"); }
  return j;
}
async function loadRemote(){
  try{
    const r = await fetch(SCRIPT_URL + "?action=content");
    const j = await r.json();
    if(j && j.content){ SAVED = mergeDefaults(j.content); if(!S.dirty) D = structuredClone(SAVED); }
    if(j && Array.isArray(j.reviews)) S.reviews = j.reviews;
    render();
  }catch{}
}
// fills keys that were added to the template later, so old saved content keeps working
function mergeDefaults(c){
  c = window.SITE_MIGRATE(c);
  const out = structuredClone(DEFAULT);
  (function walk(dst, src){
    Object.keys(src || {}).forEach(k => {
      if(src[k] && typeof src[k] === "object" && !Array.isArray(src[k]) && dst[k] && typeof dst[k] === "object" && !Array.isArray(dst[k])) walk(dst[k], src[k]);
      else dst[k] = src[k];
    });
  })(out, c);
  window.SITE_AFTER_MERGE(out);
  return out;
}

/* ================= SVG pieces ================= */
const ICONS = {
  mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2.4V17h16V7.4l-8 5.3-8-5.3zM5.6 7l6.4 4.2L18.4 7H5.6z"/></svg>',
  tg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.9 4.3 18.8 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.9 13 2.3 11.6c-1-.3-1-1 .2-1.5L20.5 3c.8-.3 1.6.2 1.4 1.3z"/></svg>',
  tt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .8.1V9a6.3 6.3 0 1 0 5.4 6.2V8.6a8 8 0 0 0 4.4 1.4V6.7a4.5 4.5 0 0 1-4.4-4.7z"/></svg>',
  ig:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 3.7c2.7 0 3 0 4.1.1 2.7.1 4 1.4 4.1 4.1.1 1.1.1 1.4.1 4.1s0 3-.1 4.1c-.1 2.7-1.4 4-4.1 4.1-1.1.1-1.4.1-4.1.1s-3 0-4.1-.1c-2.7-.1-4-1.4-4.1-4.1C3.7 15 3.7 14.7 3.7 12s0-3 .1-4.1C3.9 5.2 5.2 3.9 7.9 3.8 9 3.7 9.3 3.7 12 3.7zM12 2c-2.7 0-3.1 0-4.1.1C4.2 2.2 2.2 4.2 2.1 7.9 2 8.9 2 9.3 2 12s0 3.1.1 4.1c.1 3.7 2.1 5.7 5.8 5.8 1 .1 1.4.1 4.1.1s3.1 0 4.1-.1c3.7-.1 5.7-2.1 5.8-5.8.1-1 .1-1.4.1-4.1s0-3.1-.1-4.1C21.8 4.2 19.8 2.2 16.1 2.1 15.1 2 14.7 2 12 2z"/></svg>',
  sun:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5 1.2 3h-2.4L12 2zm0 20-1.2-3h2.4L12 22zM2 12l3-1.2v2.4L2 12zm20 0-3 1.2v-2.4l3 1.2zM4.9 4.9l3 1.3-1.7 1.7-1.3-3zm14.2 14.2-3-1.3 1.7-1.7 1.3 3zM4.9 19.1l1.3-3 1.7 1.7-3 1.3zM19.1 4.9l-1.3 3-1.7-1.7 3-1.3z"/></svg>',
  moon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 14.3A8.5 8.5 0 0 1 9.7 3.3a8.5 8.5 0 1 0 11 11z"/></svg>',
  menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg>'
};
const PART_ICONS = {
  problem:'<svg viewBox="0 0 24 24"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/></svg>',
  capsule:'<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-35 12 12)"/><path d="m10 6.5 4.5 6.5"/></svg>',
  stake:'<svg viewBox="0 0 24 24"><path d="M12 3v15M9 18l3 4 3-4"/><rect x="8" y="5" width="8" height="6" rx="1.5"/><path d="M5 6a8 8 0 0 0 0 4M19 6a8 8 0 0 1 0 4"/></svg>',
  boat:'<svg viewBox="0 0 24 24"><path d="M3 16h18l-2 4H5z"/><path d="M7 16V9l7-4v11"/><path d="m10 9 6 5"/><path d="M2 21c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1"/></svg>',
  wifi:'<svg viewBox="0 0 24 24"><rect x="7" y="13" width="10" height="8" rx="1.5"/><path d="M10 17h4M4.5 9.5a11 11 0 0 1 15 0M7.5 12a6.5 6.5 0 0 1 9 0"/><circle cx="12" cy="4" r="1"/></svg>',
  impact:'<svg viewBox="0 0 24 24"><path d="M12 21v-8"/><path d="M12 13c0-4 3-7 8-7 0 4-3 7-8 7zM12 15c0-3-2.5-5.5-7-5.5 0 3 2.5 5.5 7 5.5z"/></svg>'
};

function studs(x,y,w,n,fill,shade){
  const gap = w / n; let o = "";
  for(let i = 0; i < n; i++){ const cx = x + gap * (i + .5); o += `<rect x="${(cx-8).toFixed(1)}" y="${y-8}" width="16" height="9" rx="2" fill="${shade}"/><ellipse cx="${cx.toFixed(1)}" cy="${y-8}" rx="8" ry="3" fill="${fill}"/><ellipse cx="${(cx-2.5).toFixed(1)}" cy="${y-8.6}" rx="3.2" ry="1.1" fill="#FFF" opacity=".55"/>`; }
  return o;
}
const tbrick = (x,y,w,h,f,s,n) => `${n ? studs(x,y,w,n,f,s) : ""}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${f}"/><rect x="${x}" y="${y+h-7}" width="${w}" height="7" rx="4" fill="${s}"/><rect x="${x+4}" y="${y+4}" width="${Math.max(4,w*.35)}" height="4" rx="2" fill="#FFF" opacity=".45"/>`;
function tbeam(x,y,w,h,holes,f,s){
  const r = h / 2; let hs = "";
  for(let i = 0; i < holes; i++){ const cx = x + r + (w - 2*r) * (holes > 1 ? i/(holes-1) : .5); hs += `<circle cx="${cx.toFixed(1)}" cy="${y+r}" r="${(r*.52).toFixed(1)}" fill="${s}"/><circle cx="${cx.toFixed(1)}" cy="${y+r+1}" r="${(r*.36).toFixed(1)}" fill="#3B4250" opacity=".55"/>`; }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/><rect x="${x+r*.6}" y="${y+2}" width="${w-r*1.2}" height="3" rx="1.5" fill="#FFF" opacity=".45"/>${hs}`;
}
const MTX = { eight:[".###.","#...#",".###.","#...#",".###."], heart:[".#.#.","#####","#####",".###.","..#.."], smile:[".....",".#.#.",".....","#...#",".###."] };
function matrix(x,y,c,g){
  let off = "", fr = "";
  for(let r = 0; r < 5; r++) for(let k = 0; k < 5; k++) off += `<rect x="${x+k*(c+g)}" y="${y+r*(c+g)}" width="${c}" height="${c}" rx="3" fill="#E3E8F0"/>`;
  Object.keys(MTX).forEach((n,fi) => { let px = ""; MTX[n].forEach((row,r) => [...row].forEach((ch,k) => { if(ch === "#") px += `<rect x="${x+k*(c+g)}" y="${y+r*(c+g)}" width="${c}" height="${c}" rx="3"/>`; })); fr += `<g class="mf" data-fi="${fi}" style="--fi:${fi}" fill="${fi === 1 ? "#E5352B" : "#1B3A8F"}">${px}</g>`; });
  return off + fr;
}
function botSVG(){
  const P = (d, inner) => `<g class="pc" style="--d:${d}s">${inner}</g>`;
  const Y="#FFC928", YS="#E0A800", R="#E5352B", RS="#B8241C", G="#A9B1BC", GS="#8A929E", W="#FFFFFF", WS="#DCE2EA", A="#2BB0E8", NV="#1B3A8F";
  const wheel = cx => `<g><circle cx="${cx}" cy="264" r="44" fill="#262A31"/><circle class="tread" cx="${cx}" cy="264" r="40" fill="none" stroke="#1A1D22" stroke-width="6" stroke-dasharray="10 8"/><circle cx="${cx}" cy="264" r="29" fill="${W}"/><circle cx="${cx}" cy="264" r="29" fill="none" stroke="${WS}" stroke-width="4"/>
    <g class="spin" style="transform-origin:${cx}px 264px">${[0,90,180,270].map(a => { const r = a*Math.PI/180; return `<circle cx="${(cx+16*Math.cos(r)).toFixed(1)}" cy="${(264+16*Math.sin(r)).toFixed(1)}" r="5" fill="${WS}"/>`; }).join("")}
    <circle cx="${cx}" cy="264" r="9" fill="${A}"/><rect x="${cx-1.8}" y="258" width="3.6" height="12" rx="1" fill="#0B1430"/><rect x="${cx-6}" y="262.2" width="12" height="3.6" rx="1" fill="#0B1430"/></g></g>`;
  const motor = x => `<rect x="${x}" y="228" width="38" height="54" rx="16" fill="${W}"/><rect x="${x}" y="268" width="38" height="14" rx="7" fill="${WS}"/><circle cx="${x+19}" cy="250" r="12" fill="${A}"/><circle cx="${x+19}" cy="250" r="5.5" fill="#FFF" opacity=".9"/>`;
  return `<svg class="bot" viewBox="0 0 340 330" style="--el:${el()}" role="img" aria-label="EightTeens LEGO robot">
  <ellipse cx="150" cy="314" rx="126" ry="10" fill="rgb(0 0 0 / .25)"/>
  <ellipse class="cbeam" cx="150" cy="312" rx="16" ry="4" fill="#7DD3FC"/>
  <g class="body">
    ${P(0, wheel(60) + wheel(240))}
    ${P(.25, tbeam(38,204,224,24,9,G,GS) + motor(74) + motor(188))}
    ${P(.5, `<rect x="113" y="234" width="74" height="44" rx="18" fill="${W}"/><rect x="113" y="266" width="74" height="12" rx="6" fill="${WS}"/><g class="eyes"><circle cx="131" cy="255" r="14" fill="#16191F"/><circle cx="169" cy="255" r="14" fill="#16191F"/><circle cx="131" cy="255" r="9.5" fill="none" stroke="${A}" stroke-width="3.5"/><circle cx="169" cy="255" r="9.5" fill="none" stroke="${A}" stroke-width="3.5"/><circle cx="127" cy="250" r="3.4" fill="#FFF"/><circle cx="165" cy="250" r="3.4" fill="#FFF"/></g><rect x="137" y="281" width="26" height="16" rx="6" fill="${W}"/><circle class="led" cx="150" cy="290" r="4.5" fill="#22C55E"/>`)}
    ${P(.75, `${tbrick(40,150,44,56,R,RS,2)}${tbrick(216,168,40,38,"#2F6BFF","#1E4FD0",2)}${tbrick(84,84,132,124,NV,"#10265F",4)}<rect x="97" y="98" width="106" height="98" rx="14" fill="${W}"/><rect x="97" y="186" width="106" height="10" rx="5" fill="${WS}"/>${matrix(112.5,104,11,5)}<circle cx="150" cy="188" r="6.5" fill="${Y}" stroke="${YS}" stroke-width="2" class="btnring"/>`)}
    ${P(1.0, `<rect x="104" y="50" width="92" height="18" rx="9" fill="#FFC928"/><text x="150" y="63" text-anchor="middle" font-family="Unbounded,Segoe UI,sans-serif" font-weight="800" font-size="10" letter-spacing="1.2" fill="#0A1A45">EIGHTTEENS</text>`)}
    ${P(1.25, `<g class="arm">${tbeam(220,138,90,20,6,Y,YS)}<circle cx="230" cy="148" r="6" fill="${R}"/><circle cx="230" cy="148" r="2.2" fill="${RS}"/><rect x="297" y="56" width="6" height="96" rx="3" fill="${G}"/><g class="flag"><rect x="303" y="58" width="36" height="24" rx="2" fill="#00AFCA"/><circle cx="321" cy="69" r="5" fill="#F5C518"/><path d="M314 76.5 q7 3.5 14 0" stroke="#F5C518" stroke-width="1.8" fill="none"/><rect x="305" y="60" width="2.4" height="20" fill="#F5C518" opacity=".7"/></g></g>`)}
  </g></svg>`;
}
function mascotSVG(){
  return `<svg class="mascot" viewBox="0 0 200 180" aria-hidden="true">
    <line x1="100" y1="30" x2="100" y2="10" stroke="#A9B1BC" stroke-width="5" stroke-linecap="round"/><circle class="ant" cx="100" cy="9" r="7" fill="#FFC928"/>
    <rect x="22" y="70" width="22" height="46" rx="11" fill="#1B3A8F"/><rect x="156" y="70" width="22" height="46" rx="11" fill="#1B3A8F"/>
    <rect x="36" y="28" width="128" height="104" rx="34" fill="#1B3A8F"/>
    <rect x="36" y="118" width="128" height="14" rx="7" fill="#10265F"/>
    <rect x="50" y="42" width="100" height="62" rx="22" fill="#0A1230"/>
    <g class="eyes"><rect x="72" y="58" width="14" height="24" rx="7" fill="#7DD3FC"/><rect x="114" y="58" width="14" height="24" rx="7" fill="#7DD3FC"/></g>
    <g class="happy" fill="none" stroke="#7DD3FC" stroke-width="5" stroke-linecap="round"><path d="M70 72 q9 -12 18 0"/><path d="M112 72 q9 -12 18 0"/></g>
    <ellipse class="cheek" cx="64" cy="90" rx="7" ry="4" fill="#FF5C7A"/><ellipse class="cheek" cx="136" cy="90" rx="7" ry="4" fill="#FF5C7A"/>
    <path d="M88 90 q12 9 24 0" stroke="#7DD3FC" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="44" y="36" width="34" height="6" rx="3" fill="#FFF" opacity=".18"/>
    <rect x="80" y="112" width="40" height="22" rx="7" fill="#FFC928"/><text x="100" y="129" text-anchor="middle" font-family="Unbounded,Segoe UI,sans-serif" font-weight="800" font-size="17" fill="#0A1A45">8</text>
    <rect x="30" y="150" width="140" height="30" fill="transparent"/>
  </svg>`;
}
/* ================= page ================= */
const initials = n => String(n || "").split(/\s+/).filter(Boolean).slice(0,2).map(w => w[0].toUpperCase()).join("");
const groupOf = id => (D.team.groups || []).find(g => g.id === id) || { name: "", color: "coach" };
function contactsHtml(big){
  const b = D.brand, out = [];
  const pill = (url, icon, label, handle) => `<a href="${esc(url || "#contact")}" ${url ? 'target="_blank" rel="noopener"' : ""}>${icon}<span class="cl">${label}</span><span class="ch">${esc(handle)}</span></a>`;
  if(b.instagram) out.push(pill(b.instagramUrl, ICONS.ig, "Instagram", b.instagram));
  if(b.telegram) out.push(pill(b.telegramUrl, ICONS.tg, "Telegram", b.telegram));
  if(b.tiktok) out.push(pill(b.tiktokUrl, ICONS.tt, "TikTok", b.tiktok));
  if(b.email) out.push(`<button type="button" class="mailpill" data-copymail="${esc(b.email)}">${ICONS.mail}<span class="cl">Email</span><span class="ch">${esc(b.email)}</span><span class="tip">${esc(t(UI.copy))}</span></button>`);
  return `<div class="contacts${big ? " big" : ""}">${out.join("")}</div>`;
}
const navItems = () => ["about","team","project","game","studio","guide","robot","season","kit","pit","shop","gallery","first","faq","contact"];
const navHref = k => k === "guide" ? "fll.html" : "#" + k;
// заголовок раздела: номер листа, метка и заголовок слева, пояснение справа
let secN = 0;
const secHead = (id, title, lead) => `<header class="sh"><div class="sh-l"><span class="sh-n mono">${String(++secN).padStart(2,"0")}</span><span class="sh-k mono">${esc(t(UI.nav[id]) || id)}</span><h2>${esc(title)}</h2></div>${lead ? `<p class="sh-r">${lead}</p>` : ""}</header>`;

/* технический рисунок Aquajenix: вид сбоку с размерами, линии прорисовываются при загрузке (масштаб 2 px = 1 мм) */
function drawingSVG(){
  return `<svg class="draw" viewBox="0 0 560 360" role="img" aria-label="${esc(t(loc("Aquajenix: hydrogel dispensing robot, side view","Aquajenix: робот с дозатором гидрогеля, вид сбоку","Aquajenix: гидрогель мөлшерлегіші бар робот, бүйірден көрініс")))}" style="--el:${el()}">
    <defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="currentColor"/></marker></defs>
    <g class="ln water"><path d="M20 290H262c4 0 6 12 18 12s14-12 18-12H545"/></g>
    <g class="ln hull">
      <path d="M110 258V150h340v108H314M246 258H110"/>
      <rect x="106" y="142" width="348" height="8" rx="2"/>
      <path d="M208 128h144M208 128l38 130M352 128l-38 130"/>
      <rect x="242" y="246" width="80" height="12" rx="2"/><rect x="266" y="246" width="30" height="12" class="thin"/>
      <path d="M322 262l124 24M322 276l124 22M446 286v12" />
      <rect x="264" y="228" width="34" height="10" rx="3"/><rect x="270" y="210" width="34" height="10" rx="3"/><rect x="262" y="192" width="34" height="10" rx="3"/>
      <rect x="430" y="300" width="22" height="8" rx="3"/>
      <circle cx="220" cy="225" r="65"/><circle cx="220" cy="225" r="40" class="thin"/><circle cx="220" cy="225" r="6"/>
      <rect x="128" y="168" width="104" height="10" rx="2"/>
      <rect x="150" y="196" width="46" height="44" rx="3"/><path d="M196 206h20M216 206l30 52" class="thin"/>
      <rect x="360" y="226" width="80" height="26" rx="3"/>
      <path d="M400 258v14"/><circle cx="400" cy="278" r="12"/>
      <path d="M428 142v-10h8v10M440 142v-8" class="thin"/>
    </g>
    <g class="ln dim">
      <path d="M110 328h340" marker-start="url(#ar)" marker-end="url(#ar)"/><path d="M110 300v36M450 300v36" class="thin"/>
      <path d="M506 290V128" marker-start="url(#ar)" marker-end="url(#ar)"/><path d="M352 128h162M460 290h54" class="thin"/>
    </g>
    <g class="lbl mono">
      <text x="280" y="350" text-anchor="middle">170 ${esc(t(loc("mm","мм","мм")))}</text>
      <text x="520" y="209" transform="rotate(90 520 209)" text-anchor="middle">81</text>
      <text x="220" y="316" text-anchor="middle">⌀65</text>
      <text x="280" y="120" text-anchor="middle">${esc(t(loc("CONTAINER","КОНТЕЙНЕР","КОНТЕЙНЕР")))}</text>
      <text x="180" y="164" text-anchor="middle">ESP32</text>
      <text x="173" y="222" text-anchor="middle" class="sm">SG90</text>
      <text x="400" y="243" text-anchor="middle" class="sm">${esc(t(loc("BATTERY","БАТАРЕЯ","БАТАРЕЯ")))}</text>
      <text x="282" y="272" text-anchor="middle" class="sm">${esc(t(loc("1 DOSE","1 ПОРЦИЯ","1 ҮЛЕС")))}</text>
      <text x="392" y="268" class="sm">${esc(t(loc("CHUTE","НАУА","НАУА")))}</text>
      
    </g>
    <g class="stamp mono"><rect x="20" y="20" width="148" height="44"/><path d="M20 38h148M98 20v18"/><text x="26" y="33">AQUAJENIX</text><text x="104" y="33">v1</text><text x="26" y="55">EightTeens · 2:1</text></g>
  </svg>`;
}

function heroHtml(){
  const info = eventsInfo(), nx = info.next;
  const title = esc(t(D.hero.title)).replace(/\*(.+?)\*/g, "<em>$1</em>");
  const d = nx ? dayNum(nx.date) - dayNum(todayISO()) : null;
  const cells = (D.stats || []).slice(0,3).map(s => `<div class="tb-c"><span class="mono tb-k">${esc(t(s.label))}</span><b class="tb-v" ${/^\d+$/.test(String(s.value)) ? `data-count="${esc(s.value)}"` : ""}>${esc(s.value)}</b></div>`).join("");
  const cd = nx ? `<div class="tb-c tb-next"><span class="mono tb-k">${esc(t(UI.next))} · ${esc(t(nx.name))}</span><b class="tb-v">${d <= 0 ? esc(t(UI.today)) : nx.approx ? esc(fmtDate(nx)) : esc(t(UI.inDays(d)))}</b></div>` : "";
  return `<section class="hero"${D.hero.bg ? ` style="--hero-img:url('${esc(D.hero.bg)}')"` : ""}>
    <div class="hero-grid" aria-hidden="true"></div>
    <img class="hero-fox" src="images/fox-white.svg" alt="" aria-hidden="true">
    <div class="wrap hero-in" style="--el:${el()}">
      <div class="hero-text">
        <p class="mono hero-k"><span>${esc(D.brand.name)}</span><span>${esc(t(D.hero.eyebrow))}</span><span>${esc(t(D.brand.city))}</span></p>
        <h1>${title}</h1>
        <p class="lead">${esc(t(D.hero.lead))}</p>
        <div class="cta"><a class="btn btn-sun" href="#project">${esc(t(UI.heroCta))} <span aria-hidden="true">→</span></a><a class="btn btn-line" href="#game">${esc(t(UI.playGame))}</a></div>
      </div>
      <div class="hero-art">${D.hero.bg ? `<img class="hero-photo" src="${esc(D.hero.bg)}" alt="">` : drawingSVG()}</div>
    </div>
    <div class="wrap"><div class="titleblock">${cells}${cd}</div></div>
    <svg class="wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 C120 10 240 50 360 30 S600 10 720 30 960 50 1080 30 1320 10 1440 30 V60 H0Z"/></svg>
  </section>`;
}
function aboutHtml(){
  return `<section class="band" id="about"><div class="wrap">
    ${secHead("about", t(D.about.title))}
    <div class="about">${D.about.items.map((it,k) => `<article><span class="mono ab-n">${String(k+1).padStart(2,"0")}</span><h3>${esc(t(it.title))}</h3><p>${esc(t(it.text))}</p></article>`).join("")}</div>
  </div></section>`;
}
// участник может входить в две группы: group — основная (цвет карточки), also — вторая
const inGroup = (m, id) => m.group === id || m.also === id;
const mName = m => (S.lang === "en" && m.nameEn) || m.name || "";
function badgesHtml(){
  return D.team.members.filter(m => S.filter === "all" || inGroup(m, S.filter)).map(m => { const g = groupOf(m.group), g2 = m.also ? groupOf(m.also) : null, bio = t(m.bio); return `<article class="badge" style="--cc:var(--c-${esc(g.color)})">
      <span class="av">${m.photo ? `<img src="${esc(m.photo)}" alt="" loading="lazy">` : esc(initials(mName(m)))}</span>
      <div class="bd"><span class="mono bd-g">${esc(t(g.name))}${g2 ? ` · ${esc(t(g2.name))}` : ""}</span><h3>${esc(mName(m))}</h3><p class="bd-r">${esc(t(m.role))}</p>${bio ? `<p class="bd-b">${esc(bio)}</p>` : ""}</div></article>`; }).join("");
}
function teamHtml(){
  const used = (D.team.groups || []).filter(g => D.team.members.some(m => inGroup(m, g.id)));
  return `<section class="band alt" id="team"><div class="wrap">
    ${secHead("team", t(D.team.title), esc(t(D.team.lead)))}
    <div class="seg" role="group"><span class="seg-pill" aria-hidden="true"></span><button data-filter="all" aria-pressed="${S.filter === "all"}">${esc(t(UI.all))}</button>${used.map(g => `<button data-filter="${esc(g.id)}" aria-pressed="${S.filter === g.id}">${esc(t(g.name))}</button>`).join("")}</div>
    <div class="badges">${badgesHtml()}</div>
  </div></section>`;
}
// Тяжёлые 3D-окна (игра, Route Studio, робот, форма) работают в том же потоке, что и страница,
// поэтому до клика показываем картинку-заставку: страница прокручивается плавно и на телефоне.
const withLang = u => u + (u.includes("?") ? "&" : "?") + "lang=" + S.lang;
const embed = (src, title, poster, label) => `<div class="emb" data-src="${esc(withLang(src))}" data-title="${esc(title)}">${poster ? `<img src="${esc(poster)}" alt="" loading="lazy" decoding="async">` : ""}<button type="button" class="btn btn-sun emb-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>${esc(label)}</button></div>`;
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest(".emb-go"); if(!b) return;
  const box = b.closest(".emb"), f = document.createElement("iframe");
  f.src = box.dataset.src; f.title = box.dataset.title; f.setAttribute("allow", "fullscreen");
  box.replaceWith(f);
});
function kitHtml(){
  const L = (en, ru, kk) => esc(t(loc(en, ru, kk)));
  return `<section class="band" id="kit"><div class="wrap">
    ${secHead("kit", t(loc("Our kit in 3D","Наша форма в 3D","Біздің форма 3D")), L("T-shirt, long sleeve and sweatshirt. Pick a teammate or type your own surname, role and number — the print updates on the model.","Футболка, лонгслив и свитшот. Выберите участника или впишите свою фамилию, роль и номер — принт сразу обновится на модели.","Футболка, лонгслив және свитшот. Қатысушыны таңдаңыз немесе тегіңізді, рөліңізді, нөміріңізді жазыңыз — принт модельде бірден жаңарады."))}
    <div class="win" data-cursor="drag">${winBar("eightteens-kit")}<div class="win-body kit-frame">${embed("uniform/index.html", "EightTeens kit 3D", "images/poster-kit.jpg", t(loc("Open 3D kit","Открыть форму в 3D","Форманы 3D-да ашу")))}</div></div>
    <div class="big-cta"><a class="btn btn-sun btn-xl" href="uniform/index.html" target="_blank" rel="noopener">${L("Open full screen","Открыть на весь экран","Толық экранда ашу")} ↗</a></div>
  </div></section>`;
}
function pitHtml(){
  const L = (en, ru, kk) => esc(t(loc(en, ru, kk)));
  return `<section class="band" id="pit"><div class="wrap">
    ${secHead("pit", t(loc("Our pit area in 3D","Наша питзона в 3D","Біздің питзона 3D")), L("This is how our stand looks at Batys FLL: a 3×2 m tent, backdrop, two side banners, an X-banner with the team and a table. Rotate it and switch the views.","Так выглядит наш стенд на Батыс ФЛЛ: шатёр 3×2 м, задник, два боковых баннера, X-баннер с командой и стол. Покрутите модель и переключайте ракурсы.","Батыс FLL-дегі стендіміз осындай: 3×2 м шатыр, артқы баннер, екі бүйір баннер, командасы бар X-баннер және үстел. Модельді бұрап, ракурстарды ауыстырыңыз."))}
    <div class="win" data-cursor="drag">${winBar("eightteens-pit")}<div class="win-body kit-frame">${embed("pitzone/index.html", "EightTeens pit area 3D", "images/poster-pit.jpg", t(loc("Open 3D pit area","Открыть питзону в 3D","Питзонаны 3D-да ашу")))}</div></div>
    <div class="big-cta"><a class="btn btn-sun btn-xl" href="pitzone/index.html" target="_blank" rel="noopener">${L("Open full screen","Открыть на весь экран","Толық экранда ашу")} ↗</a></div>
  </div></section>`;
}
function projectHtml(){
  const P = D.project;
  return `<section class="band" id="project"><div class="wrap">
    ${secHead("project", t(P.title), esc(t(P.lead)))}
    <div class="proj">
      <div class="proj-l">
        <p class="mono proj-k">BIOGLOW · 2026–27</p>
        <div class="proj-name">${esc(P.name)}</div>
        <div class="facts">${(P.facts || []).map(f => `<div><b>${esc(t(f.value))}</b><span>${esc(t(f.label))}</span></div>`).join("")}</div>
      </div>
      <ol class="plist">${P.parts.map((p,k) => `<li><span class="pico">${PART_ICONS[p.icon] || PART_ICONS.impact}</span><div><h3><span class="mono">${String(k+1).padStart(2,"0")}</span>${esc(t(p.title))}</h3><p>${esc(t(p.text))}</p></div></li>`).join("")}</ol>
    </div>
    <h3 class="subhead">${esc(t(P.rubricTitle))}</h3>
    <ol class="process">${P.rubric.map((r,k) => `<li><span class="node mono">${k+1}</span><h4>${esc(t(r.title))}</h4><p>${esc(t(r.text))}</p></li>`).join("")}</ol>
  </div></section>`;
}
const winBar = (path) => `<div class="win-bar"><i></i><i></i><i></i><span class="mono">eightteens / ${esc(path)}</span></div>`;
function gameHtml(){
  const G = D.game; if(!G || !G.url) return "";
  return `<section class="band deep" id="game"><div class="wrap">
    ${secHead("game", t(G.title), esc(t(G.lead)) + (isLoc(G.note) && G.note[S.lang] ? ` <span class="small">${esc(G.note[S.lang])}</span>` : ""))}
    <div class="win" data-cursor="play">${winBar("aquajenix-game")}<div class="win-body game-frame">${embed(G.url, t(G.title), "images/poster-game.jpg", t(loc("Play","Играть","Ойнау")))}</div></div>
    ${G.robotUrl ? `<div class="big-cta"><a class="btn btn-sun btn-xl" href="${esc(G.robotUrl)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/></svg>${esc(t(G.cta))} <span aria-hidden="true">→</span></a></div>` : ""}
  </div></section>`;
}
function studioHtml(){
  const R = D.studio; if(!R || !R.url) return "";
  return `<section class="band" id="studio"><div class="wrap">
    ${secHead("studio", t(R.title), esc(t(R.lead)))}
    <ul class="feat">${(R.features || []).map((f,k) => `<li><span class="mono feat-n">${String(k+1).padStart(2,"0")}</span><b>${esc(t(f.t))}</b><span>${esc(t(f.d))}</span></li>`).join("")}</ul>
    </div><div class="wrap wrap-wide">
    <div class="win" data-cursor="drag">${winBar("route-studio")}<div class="win-body studio-frame">${embed(R.url, "Route Studio", "images/poster-studio.jpg", t(loc("Launch Route Studio","Запустить Route Studio","Route Studio іске қосу")))}<a class="studio-mobile btn btn-sun" href="${esc(R.url)}">${esc(t(UI.openStudio))} →</a></div></div>
    </div><div class="wrap">
    <div class="big-cta"><a class="btn btn-line btn-xl" href="${esc(R.url)}" target="_blank" rel="noopener">${esc(t(UI.openStudio))} ↗</a> <a class="btn btn-sun btn-xl" href="fll.html#missions">${esc(t(UI.nav.guide))} →</a></div>
  </div></section>`;
}
function robotHtml(){
  const R = D.robot;
  return `<section class="band alt" id="robot"><div class="wrap">
    ${secHead("robot", t(R.title), esc(t(R.lead)))}
    <div class="robot">
      <div class="robot-pic${R.model3d ? " robot-3d" : ""}">${R.model3d ? embed(R.model3d, "3D", "images/poster-robot.jpg", t(loc("Rotate in 3D","Покрутить в 3D","3D-да айналдыру"))) : R.photo ? `<img src="${esc(R.photo)}" alt="${esc(R.name)}" loading="lazy">` : botSVG()}${R.best ? `<div class="best"><b class="mono">${esc(R.best)}</b><span>${esc(t(R.bestLabel))}</span></div>` : ""}</div>
      <div><h3 class="rname">${esc(R.name)}</h3>
        <dl class="sheet">${R.specs.map(s => `<div><dt class="mono">${esc(t(s.k))}</dt><dd>${esc(t(s.v))}</dd></div>`).join("")}</dl></div>
    </div>
  </div></section>`;
}
// id этапа: из данных, иначе по номеру в списке (как на странице этапа)
const evId = e => e.id || "e" + D.season.events.indexOf(e);
function seasonHtml(){
  const info = eventsInfo();
  const st = s => `<span class="st st-${s === "done" ? "done" : s === "soon" || s === "now" ? "next" : "later"}">${esc(t(UI[s]))}</span>`;
  return `<section class="band" id="season"><div class="wrap">
    ${secHead("season", t(D.season.title), esc(t(D.season.note)))}
    <ol class="timeline">${info.list.map(({e,st:s}) => `<li class="tl-${s}"><div class="tl-date mono">${esc(fmtDate(e))}${e.approx ? `<small>${esc(t(UI.approx))}</small>` : ""}</div><span class="tl-dot" aria-hidden="true"></span><a class="tl-card" href="event.html?id=${encodeURIComponent(evId(e))}"><h3>${esc(t(e.name))}</h3><p class="muted">${esc(t(e.place))}</p>${s === "done" && t(e.result) ? `<span class="st st-done">${esc(t(e.result))}</span>` : st(s)}<span class="tl-more mono">${e.schedule && e.schedule.url ? "PDF · " : ""}${esc(t(UI.evOpen))} →</span></a></li>`).join("")}</ol>
  </div></section>`;
}
const SHOP_ICON = {
  model: '<path d="M24 6 40 15v18L24 42 8 33V15z"/><path d="M8 15l16 9 16-9M24 24v18"/>',
  guide: '<rect x="11" y="6" width="26" height="36" rx="3"/><path d="M17 15h14M17 22h14M17 29h9"/>',
  stickers: '<path d="M8 8h22l10 10v22H8z"/><path d="M30 8v10h10"/><circle cx="19" cy="24" r="3"/><path d="M15 32q4 4 9 0"/>',
  merch: '<path d="M16 8 8 13l4 7 4-2v22h16V18l4 2 4-7-8-5q-2 4-8 4t-8-4z"/>'
};
function shopHtml(){
  const sh = D.shop; if(!sh) return "";
  const list = (sh.products || []).filter(p => !p.hidden).slice(0, 4);
  const money = n => n ? `${Number(n).toLocaleString("ru-RU")} ${sh.currency || "₸"}` : t(UI.free);
  return `<section class="band alt" id="shop"><div class="wrap">
    ${secHead("shop", t(sh.title), esc(t(sh.lead)))}
    <div class="shop-prev">${list.map(p => `<a class="sp-card" href="shop.html#p-${esc(p.id)}"><span class="sp-img c-${esc(p.cat)}">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : `<svg viewBox="0 0 48 48" aria-hidden="true">${SHOP_ICON[p.cat] || SHOP_ICON.model}</svg>`}</span><b>${esc(t(p.name))}</b><span class="sp-price${p.price ? "" : " free"}">${esc(money(p.price))}</span></a>`).join("")}</div>
    <div class="shop-cta"><a class="btn btn-sun btn-xl" href="shop.html">${esc(t(UI.shopOpen))} <span aria-hidden="true">→</span></a><span class="small muted">${esc(t(UI.shopNote))}</span></div>
  </div></section>`;
}
function firstHtml(){
  const f = D.first; if(!f) return "";
  return `<section class="band deep" id="first"><div class="wrap">
    ${secHead("first", t(f.title), esc(t(f.lead)))}
    <div class="first-grid">${(f.items || []).map(it => `<article class="first-card${it.current ? " cur" : ""}"><span class="mono fc-code">${esc(it.code)}</span><h3>${esc(t(it.name))}</h3><p>${esc(t(it.text))}</p><span class="fc-st${it.current ? " here" : ""}">${esc(t(it.current ? UI.youHere : UI.inDev))}</span></article>`).join("")}</div>
    <div class="first-cta"><a class="btn btn-sun" href="fll.html">${esc(t(UI.nav.guide))} →</a> ${f.url ? `<a class="btn btn-sun" href="${esc(f.url)}" target="_blank" rel="noopener">${esc(t(UI.firstSite))} ↗</a>` : `<span class="btn btn-line is-off" aria-disabled="true">${esc(t(UI.firstSite))} · ${esc(t(UI.soonSite))}</span>`}</div>
  </div></section>`;
}
function galleryHtml(){
  return `<section class="band alt" id="gallery"><div class="wrap">
    ${secHead("gallery", t(UI.galleryTitle))}
    <div class="gallery">${(D.gallery || []).map((g,k) => g.src
      ? `<figure tabindex="0" data-zoom="${k}" data-cursor="view"><img src="${esc(g.src)}" alt="${esc(t(g.caption) || "EightTeens")}" loading="lazy">${t(g.caption) ? `<figcaption>${esc(t(g.caption))}</figcaption>` : ""}</figure>`
      : `<figure class="ph"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/></svg><figcaption>${esc(t(g.caption) || t(UI.photoSoon))}<small>${esc(t(UI.photoSoon))}</small></figcaption></figure>`).join("")}</div>
  </div></section>`;
}
function bubbleText(){
  const tips = isLoc(D.tips) ? (D.tips[S.lang] || D.tips.en || []) : [];
  return S.tipOn && tips.length ? esc(tips[S.tipIdx % tips.length]) : esc(t(UI.askBot));
}
function faqHtml(){
  return `<section class="band" id="faq"><div class="wrap">
    ${secHead("faq", t(D.faq.title))}
    <div class="qwrap"><div class="faq">${D.faq.items.map((f,k) => { const open = S.faqOpen === k; return `<div class="faq-item${open ? " open" : ""}"><button class="faq-head" data-faq="${k}" aria-expanded="${open}"><span>${esc(t(f.q))}</span><span class="pm" aria-hidden="true"></span></button><div class="faq-body"><div><p>${esc(t(f.a))}</p></div></div></div>`; }).join("")}</div>
    <aside class="segiz"><button type="button" class="porthole" data-act="mascot" aria-label="${esc(t(UI.askBot))}">${mascotSVG()}</button><div><p class="mono segiz-k">Segiz · EightTeens</p><p class="segiz-t" aria-live="polite">${bubbleText()}</p></div></aside></div>
  </div></section>`;
}
function reviewsHtml(){
  const R = S.reviews, avg = R.length ? (R.reduce((a,r) => a + (+r.rating || 0), 0) / R.length).toFixed(1) : null;
  const msg = S.reviewMsg ? `<div class="${S.reviewMsg.ok ? "msg-ok" : "msg-err"}">${esc(S.reviewMsg.text)}</div>` : "";
  return `<section class="band alt" id="reviews"><div class="wrap">
    ${secHead("reviews", t(D.reviews.title), esc(t(D.reviews.lead)))}
    <div class="rev">
    <form class="box" id="review-form" novalidate>
      <div class="hp" aria-hidden="true"><label>Website<input name="web" tabindex="-1" autocomplete="off"></label></div>
      <div class="two"><label class="f">${esc(t(UI.rvName))}<input name="name" required maxlength="80"></label>
      <label class="f">${esc(t(UI.rvRole))}<select name="role">${Object.keys(UI.roles).map(k => `<option value="${k}">${esc(t(UI.roles[k]))}</option>`).join("")}</select></label></div>
      <div class="f">${esc(t(UI.rating))}<div class="stars" role="radiogroup">${[1,2,3,4,5].map(n => `<button type="button" role="radio" aria-checked="${S.rating === n}" aria-label="${n}" data-star="${n}" class="${n <= S.rating ? "on" : ""}">★</button>`).join("")}</div></div>
      <label class="f">${esc(t(UI.rvText))}<textarea name="text" required maxlength="1200"></textarea></label>
      ${msg}${DEMO ? `<div class="note">${esc(t(UI.demoNote))}</div>` : ""}
      <button class="btn btn-ink" type="submit" ${S.sending ? "disabled" : ""}>${esc(t(UI.rvSend))}</button>
    </form>
    <div><p class="mono rv-sum">${R.length ? esc(t(UI.rvCount(R.length, avg))) : esc(t(UI.rvNone))}</p>
      <div class="rlist">${R.map(r => `<blockquote class="rcard"><p>${esc(r.text)}</p><footer><b>${esc(r.name)}</b>${r.role && UI.roles[r.role] ? ` · ${esc(t(UI.roles[r.role]))}` : ""}<span class="stx">${"★".repeat(Math.max(0, Math.min(5, +r.rating || 0)))}</span></footer></blockquote>`).join("")}</div>
    </div></div>
  </div></section>`;
}
function contactHtml(){
  const msg = S.contactMsg ? `<div class="${S.contactMsg.ok ? "msg-ok" : "msg-err"}">${esc(S.contactMsg.text)}</div>` : "";
  return `<section class="band deep" id="contact"><div class="wrap">
    ${secHead("contact", t(D.contact.title), esc(t(D.contact.lead)))}
    <div class="contact-grid">
    ${contactsHtml(true)}
    <form class="box" id="contact-form" novalidate>
      <div class="hp" aria-hidden="true"><label>Website<input name="web" tabindex="-1" autocomplete="off"></label></div>
      <div class="two"><label class="f">${esc(t(UI.cName))}<input name="name" required maxlength="80"></label><label class="f">${esc(t(UI.cEmail))}<input name="email" type="email" required maxlength="120"></label></div>
      <label class="f">${esc(t(UI.cTopic))}<select name="topic">${Object.keys(UI.topics).map(k => `<option value="${k}">${esc(t(UI.topics[k]))}</option>`).join("")}</select></label>
      <label class="f">${esc(t(UI.cText))}<textarea name="text" required maxlength="2000"></textarea></label>
      ${msg}${DEMO ? `<div class="note">${esc(t(UI.demoNote))}</div>` : ""}
      <button class="btn btn-sun" type="submit" ${S.sending ? "disabled" : ""}>${esc(t(UI.cSend))}</button>
    </form>
  </div></div></section>`;
}

function tickerHtml(){
  const words = [D.brand.name, "BIOGLOW 2026–27", "Aquajenix", t(D.brand.city), "FIRST LEGO League", "Route Studio", "Segiz"].filter(Boolean);
  const row = words.map(w => `<span>${esc(w)}</span><i aria-hidden="true">✦</i>`).join("");
  return `<div class="ticker-wrap" aria-hidden="true"><div class="ticker"><div class="ticker-in">${row}${row}${row}${row}</div></div></div>`;
}
function paint(){
  document.documentElement.lang = S.lang === "kk" ? "kk" : S.lang;
  document.title = `${D.brand.name} · FIRST LEGO League`;
  const dark = document.documentElement.dataset.theme === "dark";
  secN = 0;
  $("#app").innerHTML = `
  <a class="skip" href="#main">Skip</a>
  ${S.admin ? `<div class="adminbar"><div class="wrap"><span>Режим редактора${DEMO ? " (превью: изменения сохраняются только в этом браузере)" : " · изменения видите только вы, пока не нажмёте «Опубликовать»"}</span><button class="btn" data-act="open-editor">Редактировать сайт</button></div></div>` : ""}
  <header class="top"><div class="capsule">
    <a class="logo" href="#top"><img class="logo-mark" src="images/logo-mark.svg" alt="" width="36" height="36"><b>${esc(D.brand.name)}</b></a>
    <nav class="links"><span class="nav-pill" aria-hidden="true"></span>${navItems().slice(0,8).map(k => `<a href="${navHref(k)}">${esc(t(UI.nav[k]))}</a>`).join("")}</nav>
    <div class="tools">
      <div class="lang" role="group" aria-label="Language">${["en","ru","kk"].map(l => `<button data-lang="${l}" aria-pressed="${S.lang === l}">${l === "kk" ? "KZ" : l.toUpperCase()}</button>`).join("")}</div>
      <button class="iconbtn" data-act="theme" aria-label="${esc(t(UI.theme))}">${dark ? ICONS.sun : ICONS.moon}</button>
      <button class="iconbtn menu-btn" data-act="menu" aria-label="${esc(t(UI.menu))}">${ICONS.menu}</button>
      <a class="btn btn-sun btn-sm hide-s" href="#contact">${esc(t(UI.writeUs))}</a>
    </div>
    <span class="progress" aria-hidden="true"></span>
  </div></header>
  <main id="main"><span id="top"></span>
  ${heroHtml()}
  ${tickerHtml()}
  ${aboutHtml()}${teamHtml()}${projectHtml()}${gameHtml()}${studioHtml()}${robotHtml()}${kitHtml()}${pitHtml()}${seasonHtml()}${shopHtml()}${galleryHtml()}${firstHtml()}${faqHtml()}${reviewsHtml()}${contactHtml()}
  </main>
  <footer class="foot"><div class="wrap">
    <div class="foot-word" aria-hidden="true">${esc(D.brand.name)}</div>
    <div class="foot-cols">
      <div><img class="foot-seal" src="images/logo.svg" alt="${esc(D.brand.name)}" width="72" height="72" loading="lazy"><b>${esc(D.brand.name)}</b>${D.brand.number && D.brand.number !== "#00000" ? ` <span class="mono">${esc(D.brand.number)}</span>` : ""}<p>${esc(t(D.footer.line1))}<br>${esc(t(D.footer.line2))}</p></div>
      <nav>${navItems().map(k => `<a href="${navHref(k)}">${esc(t(UI.nav[k]))}</a>`).join("")}</nav>
      <div>${contactsHtml(false)}</div>
    </div>
    <p class="small foot-b">© ${new Date().getFullYear()} ${esc(D.brand.name)} · ${S.admin ? `<button type="button" class="linkbtn" data-act="logout">${esc(t(UI.logout))}</button>` : `<button type="button" class="linkbtn" data-act="login">${esc(t(UI.orgLogin))}</button>`}</p>
  </div></footer>
  ${S.menu ? `<div class="mnav" data-act="menu-close"><nav>${navItems().map(k => `<a href="${navHref(k)}" data-act="menu-close">${esc(t(UI.nav[k]))}</a>`).join("")}</nav></div>` : ""}`;
  if(S.editorOpen && !$("#drawer")) renderEditor();
  applyReveal(); countUp(); onScroll();
  document.dispatchEvent(new CustomEvent("et:paint"));
}
function render(){ keepForms(paint); }
let rerenderT = 0;
const renderSoon = () => { clearTimeout(rerenderT); rerenderT = setTimeout(render, 250); };

/* ================= effects ================= */
let scrollRaf = 0;
// прогресс прокрутки пишем только в два маленьких элемента: переменная на <html> пересчитывала бы стили всей страницы каждый кадр
function onScroll(){ if(scrollRaf) return; scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; const max = Math.max(1, document.documentElement.scrollHeight - innerHeight); const sp = Math.min(1, Math.max(0, (scrollY || 0) / max)).toFixed(4); document.querySelector(".progress")?.style.setProperty("--sp", sp); document.querySelector(".totop")?.style.setProperty("--sp", sp); }); }
addEventListener("scroll", onScroll, { passive:true }); addEventListener("resize", onScroll);

const RV_SEEN = new Set(); let RVIO = null;
function applyReveal(){
  try{
    if(!("IntersectionObserver" in window) || reduced()) return;
    document.documentElement.classList.add("rv-on");
    if(!RVIO) RVIO = new IntersectionObserver(es => es.forEach(e => { if(!e.isIntersecting) return; e.target.classList.add("in"); if(e.target.dataset.rvk) RV_SEEN.add(e.target.dataset.rvk); RVIO.unobserve(e.target); }), { rootMargin:"0px 0px -6% 0px" });
    RVIO.disconnect();
    document.querySelectorAll("main section.band").forEach((sec, si) => {
      let i = 0;
      sec.querySelectorAll(".sh, .about > *, .badges > *, .proj-l, .plist > li, .process > li, .win, .feat > li, .robot-pic, .sheet, .timeline > li, .gallery > figure, .faq, .segiz, form, .rlist, .contacts").forEach(n => {
        if(n.parentElement && n.parentElement.closest(".rv")) return;
        const key = (sec.id || "s" + si) + ":" + i;
        n.classList.add("rv"); n.dataset.rvk = key;
        if(RV_SEEN.has(key)) n.classList.add("in"); else { n.style.setProperty("--i", Math.min(i, 6)); RVIO.observe(n); }
        i++;
      });
    });
  }catch{ document.documentElement.classList.remove("rv-on"); }
}
const COUNTED = new Set();
function countUp(){
  document.querySelectorAll(".tb-v[data-count]").forEach((b, i) => {
    const n = +b.dataset.count, key = i + ":" + n;
    if(COUNTED.has(key) || !(n > 0) || reduced() || !("IntersectionObserver" in window)) return;
    b.textContent = "0";
    const io = new IntersectionObserver(es => { if(!es.some(x => x.isIntersecting)) return; io.disconnect(); COUNTED.add(key); const t0 = performance.now(); const step = now => { const k = Math.min(1, (now - t0) / 1100); const live = document.querySelectorAll(".tb-v[data-count]")[i]; if(live) live.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if(k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
    io.observe(b);
  });
}
// пузырьки после отправки формы — вместо конфетти
function bubbles(x, y, count){
  if(reduced() || !document.body.animate) return;
  const box = document.createElement("div"); box.className = "bubbles"; document.body.appendChild(box);
  for(let i = 0; i < (count || 26); i++){
    const b = document.createElement("i"), r = 6 + Math.random() * 18;
    b.style.cssText = `left:${x + (Math.random() - .5) * 160}px;top:${y}px;width:${r}px;height:${r}px`;
    box.appendChild(b);
    b.animate([{ transform:"translate(-50%,0) scale(.4)", opacity:0 }, { opacity:.9, offset:.15 }, { transform:`translate(calc(-50% + ${(Math.random() - .5) * 80}px),${-180 - Math.random() * 220}px) scale(1)`, opacity:0 }], { duration:1300 + Math.random() * 900, easing:"cubic-bezier(.2,.6,.3,1)", fill:"forwards", delay: Math.random() * 200 });
  }
  setTimeout(() => box.remove(), 2600);
}
function toast(msg){ const n = document.createElement("div"); n.className = "toast"; n.textContent = msg; document.body.appendChild(n); setTimeout(() => n.remove(), 1800); }

// прогресс чтения в капсуле шапки
/* плавные переходы: язык — перетекание, тема — круг от кнопки, фильтр — карточки по очереди */
function withTransition(fn){
  if(!document.startViewTransition || reduced()) return fn();
  document.documentElement.classList.add("vt-fade");
  const tr = document.startViewTransition(fn);
  tr.finished.finally(() => document.documentElement.classList.remove("vt-fade"));
}
function themeSwitch(dark, x, y, btn){
  const apply = () => { document.documentElement.dataset.theme = dark ? "dark" : "light"; LS.set("et_theme", dark ? "dark" : "light"); if(btn) btn.innerHTML = dark ? ICONS.sun : ICONS.moon; };
  if(!document.startViewTransition || reduced()) return apply();
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.documentElement.classList.add("vt-theme");
  const tr = document.startViewTransition(apply);
  tr.ready.then(() => document.documentElement.animate({ clipPath:[`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration:700, easing:"cubic-bezier(.7,0,.2,1)", pseudoElement:"::view-transition-new(root)" })).catch(() => {});
  tr.finished.finally(() => document.documentElement.classList.remove("vt-theme"));
}
function swapBadges(){
  document.querySelectorAll("#team .seg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.filter === S.filter));
  document.dispatchEvent(new CustomEvent("et:seg"));
  const box = $("#team .badges"); if(!box) return;
  const put = () => {
    box.innerHTML = badgesHtml();
    if(reduced() || !box.animate) return;
    [...box.children].forEach((c, i) => c.animate([{ opacity:0, transform:"translateY(18px) scale(.97)" }, { opacity:1, transform:"none" }], { duration:420, delay:i * 45, easing:"cubic-bezier(.2,.8,.2,1)", fill:"backwards" }));
  };
  if(reduced() || !box.animate || !box.children.length) return put();
  const h = box.offsetHeight; box.style.minHeight = h + "px";
  const anims = [...box.children].map(c => c.animate([{ opacity:1 }, { opacity:0, transform:"translateY(-8px) scale(.98)" }], { duration:160, easing:"ease-in", fill:"forwards" }));
  Promise.all(anims.map(x => x.finished)).then(() => { put(); requestAnimationFrame(() => { box.style.minHeight = ""; }); });
}

/* ================= modal / lightbox ================= */
let modalEl = null;
function closeModal(){ modalEl?.remove(); modalEl = null; }
function openModal(html){
  closeModal(); modalEl = document.createElement("div"); modalEl.className = "overlay";
  modalEl.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(modalEl);
  modalEl.addEventListener("click", ev => { if(ev.target === modalEl) closeModal(); });
  modalEl.querySelector("input,button")?.focus();
}
function lightbox(k){
  const g = D.gallery[k]; if(!g || !g.src) return;
  const n = document.createElement("div"); n.className = "lightbox"; n.setAttribute("role","dialog");
  n.innerHTML = `<img src="${esc(g.src)}" alt=""><p>${esc(t(g.caption))}</p>`;
  n.addEventListener("click", () => n.remove()); document.body.appendChild(n);
}

/* ================= forms ================= */
const formOpened = {};
document.addEventListener("focusin", e => { const f = e.target.closest && e.target.closest("form.box"); if(f && !formOpened[f.id]) formOpened[f.id] = Date.now(); });
const junk = s => { const l = String(s || "").replace(/[^\p{L}]/gu, ""); return l.length < 12 || new Set(l.toLowerCase()).size < 5; };
async function submitForm(form){
  const v = n => (form.elements[n]?.value || "").trim();
  const isReview = form.id === "review-form";
  const key = isReview ? "reviewMsg" : "contactMsg";
  let err = "";
  if(v("web")) err = t(UI.errNet);
  else if(Date.now() - (formOpened[form.id] || 0) < 4000) err = t(UI.errFast);
  else if(v("name").replace(/[^\p{L}]/gu, "").length < 2) err = t(UI.errName);
  else if(!isReview && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email"))) err = t(UI.errEmail);
  else if(junk(v("text"))) err = t(UI.errShort);
  if(err){ S[key] = { ok:false, text:err }; render(); return; }
  if(DEMO){ S[key] = { ok:false, text:t(UI.demoNote) }; render(); return; }
  S.sending = true; S[key] = { ok:true, text:t(UI.sending) }; render();
  try{
    const payload = isReview ? { name:v("name"), role:v("role"), rating:S.rating, text:v("text") } : { name:v("name"), email:v("email"), topic:v("topic"), text:v("text"), lang:S.lang };
    const j = await api(isReview ? "review" : "message", payload);
    if(!j || !j.ok) throw new Error(j && j.error);
    S[key] = { ok:true, text:t(isReview ? UI.rvThanks : UI.cThanks) };
    CLEAR.add(form.id); delete formOpened[form.id];
    const r = form.getBoundingClientRect(); bubbles(r.left + r.width/2, r.top + r.height/2);
  }catch{ S[key] = { ok:false, text:t(UI.errNet) }; }
  S.sending = false; render();
}
// keep typed form values when the page re-renders (language switch, stars, messages)
const CLEAR = new Set();
function keepForms(fn){
  const vals = {};
  document.querySelectorAll("form.box[id]").forEach(f => { vals[f.id] = {}; [...f.elements].forEach(x => { if(x.name) vals[f.id][x.name] = x.value; }); });
  fn();
  Object.keys(vals).forEach(id => { const f = document.getElementById(id); if(!f || CLEAR.has(id)) return; Object.keys(vals[id]).forEach(n => { if(f.elements[n]) f.elements[n].value = vals[id][n]; }); });
  CLEAR.clear();
}

/* ================= events ================= */
document.addEventListener("click", async e => {
  const a = e.target.closest("[data-act],[data-lang],[data-filter],[data-faq],[data-star],[data-zoom],[data-copymail],[data-tab],[data-elang],[data-add],[data-del],[data-mv],[data-review],[data-delmsg],[data-clearimg],[data-clearfile],[data-fulfil],[data-delorder]");
  if(!a) return;
  const d = a.dataset;
  if(d.lang){ if(d.lang === S.lang) return; S.lang = d.lang; LS.set("et_lang", d.lang); withTransition(render); return; }
  if(d.filter){ if(d.filter === S.filter) return; S.filter = d.filter; swapBadges(); return; }
  if(d.faq !== undefined){ S.faqOpen = S.faqOpen === +d.faq ? -1 : +d.faq; document.querySelectorAll(".faq-item").forEach((it, k) => { const on = k === S.faqOpen; it.classList.toggle("open", on); it.querySelector(".faq-head")?.setAttribute("aria-expanded", on); }); return; }
  if(d.star){ S.rating = +d.star; document.querySelectorAll(".stars button").forEach(b => { const n = +b.dataset.star; b.classList.toggle("on", n <= S.rating); b.setAttribute("aria-checked", n === S.rating); }); a.animate?.([{ transform:"scale(1.5) rotate(-12deg)" }, { transform:"none" }], { duration:380, easing:"cubic-bezier(.3,1.6,.5,1)" }); return; }
  if(d.zoom !== undefined){ lightbox(+d.zoom); return; }
  if(d.copymail){ try{ await navigator.clipboard.writeText(d.copymail); }catch{} toast(t(UI.copied)); return; }
  if(d.tab){ S.tab = d.tab; renderEditor(true); if(d.tab === "inbox") loadInbox(); return; }
  if(d.elang){ S.elang = d.elang; renderEditor(); return; }
  if(d.add){ listAdd(d.add); return; }
  if(d.del){ const [p,i] = d.del.split("|"); getPath(D,p).splice(+i,1); changed(true); return; }
  if(d.mv){ const [p,i,dir] = d.mv.split("|"); const arr = getPath(D,p), j = +i + +dir; if(j < 0 || j >= arr.length) return; [arr[+i], arr[j]] = [arr[j], arr[+i]]; changed(true); return; }
  if(d.clearimg){ setPath(D, d.clearimg, ""); changed(true); return; }
  if(d.clearfile){ setPath(D, d.clearfile, null); changed(true); return; }
  if(d.fulfil){ if(!confirmLite("Отправить покупателю письмо с файлами?")) return; S.inboxMsg = "Отправляем…"; renderEditor(); try{ const j = await api("fulfil", { token:S.token, id:d.fulfil }); if(!j.ok) throw new Error(j.error === "no_file" ? "не загружен файл товара: " + j.detail : j.error); }catch(err){ alert("Не отправлено: " + err.message); } await loadInbox(); return; }
  if(d.delorder){ if(!confirmLite("Удалить заказ из списка?")) return; await inboxOp("deleteOrder", { id:d.delorder }); return; }
  if(d.review){ const [id, op] = d.review.split("|"); await moderate(id, op); return; }
  if(d.delmsg){ await inboxOp("deleteMessage", { id:d.delmsg }); return; }
  switch(d.act){
    case "theme": { const dark = document.documentElement.dataset.theme !== "dark"; themeSwitch(dark, e.clientX, e.clientY, a); break; }
    case "menu": S.menu = true; render(); break;
    case "menu-close": S.menu = false; render(); break;
    case "mascot": {
      S.taps++; S.tipOn = true; S.tipIdx = S.tipIdx + (S.taps > 1 ? 1 : 0);
      const b = $(".segiz-t"); if(b) b.innerHTML = bubbleText();
      a.classList.remove("blink"); void a.offsetWidth; a.classList.add("blink");
      break;
    }
    case "login": openLogin(); break;
    case "logout": S.token = ""; S.admin = false; SS.del("et_token"); LS.del("et_demo_admin"); S.editorOpen = false; $("#drawer")?.remove(); render(); break;
    case "close": closeModal(); break;
    case "open-editor": S.editorOpen = true; renderEditor(true); break;
    case "close-editor": S.editorOpen = false; $("#drawer")?.remove(); break;
    case "publish": await publish(); break;
    case "revert": D = structuredClone(SAVED); S.dirty = false; S.saveMsg = null; if(DEMO) LS.set("et_demo_content", JSON.stringify(D)); render(); renderEditor(); break;
    case "export": exportJson(); break;
  }
});
document.addEventListener("submit", e => {
  const f = e.target;
  if(f.id === "review-form" || f.id === "contact-form"){ e.preventDefault(); submitForm(f); }
  if(f.id === "login-form"){ e.preventDefault(); doLogin(f); }
});
document.addEventListener("keydown", e => {
  if(e.key === "Escape"){ document.querySelector(".lightbox")?.remove(); closeModal(); if(S.menu){ S.menu = false; render(); } }
  if((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("figure[data-zoom]")){ e.preventDefault(); lightbox(+e.target.dataset.zoom); }
});

/* ================= admin ================= */
function openLogin(){
  if(DEMO){
    openModal(`<h3>Вход для команды</h3><p class="muted">Сайт ещё не подключён к Google Apps Script, поэтому сейчас работает режим превью: правки сохраняются только в этом браузере. Их можно выгрузить кнопкой «Скачать content.js» и заменить файл в репозитории.</p><div class="row"><button class="btn btn-ghost" data-act="close">Отмена</button><button class="btn btn-primary" id="demo-go">Открыть редактор</button></div>`);
    modalEl.querySelector("#demo-go").onclick = () => { LS.set("et_demo_admin","1"); S.admin = true; S.editorOpen = true; closeModal(); render(); };
    return;
  }
  openModal(`<h3>Вход для команды</h3><form id="login-form" class="box" style="border:0;padding:0"><label class="f">Пароль<input name="pw" type="password" required autocomplete="current-password"></label><div id="lg-msg"></div><div class="row"><button type="button" class="btn btn-ghost" data-act="close">Отмена</button><button class="btn btn-primary" type="submit">Войти</button></div></form>`);
}
async function doLogin(f){
  const m = f.querySelector("#lg-msg"); m.innerHTML = `<div class="note">Проверяем…</div>`;
  try{
    const j = await api("login", { password: f.elements.pw.value });
    if(!j.ok) throw new Error(j.error || "wrong");
    S.token = j.token; SS.set("et_token", j.token); S.admin = true; S.editorOpen = true; closeModal(); render();
  }catch(err){ m.innerHTML = `<div class="msg-err">${err.message === "wrong" ? "Неверный пароль" : "Не удалось войти. Проверьте ссылку в config.js."}</div>`; }
}
function changed(rerenderEditor){
  S.dirty = true; S.saveMsg = null;
  if(DEMO) LS.set("et_demo_content", JSON.stringify(D));
  if(rerenderEditor) renderEditor(); else updateFoot();
  renderSoon();
}
async function publish(){
  if(DEMO){ LS.set("et_demo_content", JSON.stringify(D)); SAVED = structuredClone(D); S.dirty = false; S.saveMsg = { ok:true, text:"Сохранено в этом браузере. Чтобы увидели все, скачайте content.js и загрузите его в GitHub (или подключите Apps Script)." }; renderEditor(); return; }
  S.saving = true; S.saveMsg = null; renderEditor();
  try{
    const j = await api("save", { token:S.token, content:D });
    if(!j.ok) throw new Error(j.error);
    SAVED = structuredClone(D); S.dirty = false; S.saveMsg = { ok:true, text:"Опубликовано. Сайт обновился для всех." };
  }catch(err){ S.saveMsg = { ok:false, text: err.message === "auth" ? "Сессия истекла, войдите снова." : "Не удалось опубликовать: " + (err.message || "ошибка сети") }; }
  S.saving = false; if(S.admin) renderEditor(); else { $("#drawer")?.remove(); render(); }
}
function exportJson(){
  const txt = "// EightTeens — содержимое сайта (выгружено из редактора " + new Date().toISOString().slice(0,10) + ")\nwindow.SITE_DEFAULT = " + JSON.stringify(D, null, 2) + ";\n";
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type:"text/javascript" })); a.download = "content.js"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function loadInbox(){
  if(DEMO){ S.inbox = null; renderEditor(); return; }
  S.inboxMsg = "Загружаем…"; renderEditor();
  try{ const j = await api("inbox", { token:S.token }); if(!j.ok) throw new Error(j.error); S.inbox = j; S.inboxMsg = null; }
  catch(err){ S.inboxMsg = err.message === "auth" ? "Сессия истекла, войдите снова." : "Не удалось загрузить."; }
  if(S.admin) renderEditor(); else render();
}
async function moderate(id, op){
  if(op === "del" && !confirmLite("Удалить отзыв?")) return;
  await inboxOp(op === "del" ? "deleteReview" : "setReview", { id, approved: op === "ok" });
  try{ const r = await fetch(SCRIPT_URL + "?action=content"); const j = await r.json(); if(Array.isArray(j.reviews)) S.reviews = j.reviews; render(); }catch{}
}
const confirmLite = q => window.confirm(q);
async function inboxOp(action, payload){
  try{ const j = await api(action, { token:S.token, ...payload }); if(!j.ok) throw new Error(j.error); }catch{ S.inboxMsg = "Действие не выполнено."; }
  await loadInbox();
}
async function uploadImage(file, path){
  const msg = $("#up-msg"); if(msg) msg.textContent = "Загружаем фото…";
  try{
    const dataUrl = await shrink(file, 1600, .85);
    let url = dataUrl;
    if(!DEMO){ const j = await api("upload", { token:S.token, name:file.name, mime:"image/jpeg", data:dataUrl.split(",")[1] }); if(!j.ok) throw new Error(j.error); url = j.url; }
    setPath(D, path, url); changed(true);
  }catch(err){ const m = $("#up-msg"); if(m) m.textContent = "Не удалось загрузить фото: " + (err.message || ""); }
}
async function uploadFile(file, path, kind){
  const msg = $("#up-msg") || $("#drawer .dfoot");
  if(file.size > 20 * 1024 * 1024){ alert("Файл больше 20 МБ — Google не примет его через сайт. Сожмите или разделите файл."); return; }
  if(kind === "pdf" && file.type !== "application/pdf"){ alert("Нужен PDF-файл."); return; }
  S.saveMsg = { ok:true, text:"Загружаем «" + file.name + "»…" }; updateFoot();
  try{
    const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = () => rej(r.error); r.readAsDataURL(file); });
    let val;
    if(DEMO) val = kind === "pdf" ? { url:"data:application/pdf;base64," + data, name:file.name } : { id:"demo", name:file.name, size:file.size };
    else{
      const j = await api("upload", { token:S.token, name:file.name, mime: file.type || "application/octet-stream", data, private: kind === "private" });
      if(!j.ok) throw new Error(j.error);
      val = kind === "pdf" ? { url:j.url, view:j.view, id:j.id, name:file.name } : { id:j.id, name:file.name, size:j.size };
    }
    setPath(D, path, val); S.saveMsg = { ok:true, text:"Файл загружен. Нажмите «Опубликовать», чтобы сохранить." }; changed(true);
  }catch(err){ S.saveMsg = { ok:false, text:"Не удалось загрузить файл: " + (err.message === "auth" ? "сессия истекла, войдите снова" : err.message || "ошибка сети") }; updateFoot(); }
}
function shrink(file, max, q){
  return new Promise((res, rej) => {
    const img = new Image(); const u = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL("image/jpeg", q)); };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error("файл не похож на картинку")); };
    img.src = u;
  });
}

const L3 = () => ({ en:"", ru:"", kk:"" });
const TEMPLATES = {
  "stats": () => ({ value:"0", label:L3() }),
  "about.items": () => ({ title:L3(), text:L3() }),
  "team.members": () => ({ name:"Новый участник", nameEn:"", group:"robot", also:"", photo:"", role:L3(), bio:L3() }),
  "project.parts": () => ({ icon:"impact", title:L3(), text:L3() }),
  "project.rubric": () => ({ title:L3(), text:L3() }),
  "robot.specs": () => ({ k:L3(), v:L3() }),
  "project.facts": () => ({ value:L3(), label:L3() }),
  "season.events": () => ({ id:"e" + Date.now().toString(36), date:todayISO(), end:"", time:"09:00", name:L3(), place:L3(), result:L3(), schedule:null }),
  "shop.products": () => ({ id:"p" + Date.now().toString(36), cat:"model", digital:true, price:0, img:"", name:L3(), desc:L3(), file:null, hidden:false }),
  "first.items": () => ({ code:"", name:L3(), text:L3() }),
  "gallery": () => ({ src:"", caption:L3() }),
  "faq.items": () => ({ q:L3(), a:L3() }),
  "studio.features": () => ({ t:L3(), d:L3() })
};
function listAdd(p){ getPath(D,p).push(TEMPLATES[p]()); changed(true); }
const LN = { en:"EN", ru:"RU", kk:"KZ" };
function inp(label, path, o = {}){
  const raw = getPath(D, path); const locd = isLoc(raw);
  const val = locd ? (raw[S.elang] ?? "") : (raw ?? "");
  const attrs = `data-path="${esc(path)}"${locd ? ` data-loc="1"` : ""}`;
  const lbl = esc(label) + (locd ? ` <span class="small">· ${LN[S.elang]}</span>` : "");
  if(o.area) return `<label class="f">${lbl}<textarea ${attrs} rows="${o.rows || 3}">${esc(val)}</textarea></label>`;
  return `<label class="f">${lbl}<input ${attrs} type="${o.type || "text"}" value="${esc(val)}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ""}></label>`;
}
const ctl = (path, i, len) => `<span style="display:flex;gap:6px"><button class="icon-btn" aria-label="Выше" data-mv="${path}|${i}|-1" ${i === 0 ? "disabled" : ""}>↑</button><button class="icon-btn" aria-label="Ниже" data-mv="${path}|${i}|1" ${i === len - 1 ? "disabled" : ""}>↓</button><button class="icon-btn del" aria-label="Удалить" data-del="${path}|${i}">✕</button></span>`;
function imgField(label, path){
  const v = getPath(D, path);
  return `<div class="f">${esc(label)}<div class="srow">${v ? `<img class="thumb" src="${esc(v)}" alt="">` : `<div class="thumb"></div>`}<span class="btn btn-ghost btn-sm filebtn">${v ? "Заменить" : "Загрузить"}<input type="file" accept="image/*" data-upload="${esc(path)}"></span>${v ? `<button class="icon-btn del" data-clearimg="${esc(path)}" aria-label="Убрать">✕</button>` : ""}</div></div>${inp("…или ссылка на картинку", path, { type:"url" })}`;
}
// загрузка файла: kind "pdf" — открытый PDF (расписание), "private" — закрытый файл (видит только команда)
function fileField(label, path, kind, accept){
  const v = getPath(D, path);
  const has = v && (v.id || v.url);
  const size = v && v.size ? ` · ${(v.size / 1048576).toFixed(1)} МБ` : "";
  return `<div class="f">${esc(label)}<div class="srow"><span class="fname">${has ? `📄 ${esc(v.name || "файл")}${size}` : "не загружен"}</span><span class="btn btn-ghost btn-sm filebtn">${has ? "Заменить" : "Загрузить"}<input type="file" ${accept ? `accept="${esc(accept)}"` : ""} data-upfile="${esc(path)}" data-kind="${kind}"></span>${has ? `<button class="icon-btn del" data-clearfile="${esc(path)}" aria-label="Убрать">✕</button>` : ""}</div></div>`;
}
function listCard(path, title, i, len, inner){ return `<div class="ecard"><div class="hd"><b>${esc(title)}</b>${ctl(path, i, len)}</div>${inner}</div>`; }
const addBtn = (path, text) => `<button class="btn btn-ghost btn-sm" style="align-self:flex-start" data-add="${path}">+ ${esc(text)}</button>`;

function editorBody(){
  const lt = x => t(x) || "—";
  switch(S.tab){
    case "main": return `
      <div class="ecard"><div class="hd"><b>Команда и контакты</b></div>
        <div class="two">${inp("Название","brand.name")}${inp("Номер команды FLL","brand.number")}</div>
        <div class="two">${inp("Город","brand.city")}${inp("Школа","brand.school")}</div>
        <div class="two">${inp("Instagram (ник)","brand.instagram")}${inp("Instagram (ссылка)","brand.instagramUrl",{type:"url"})}</div>
        <div class="two">${inp("Telegram (ник)","brand.telegram")}${inp("Telegram (ссылка)","brand.telegramUrl",{type:"url"})}</div>
        <div class="two">${inp("TikTok (ник)","brand.tiktok")}${inp("TikTok (ссылка)","brand.tiktokUrl",{type:"url"})}</div>
        ${inp("Email","brand.email",{type:"email"})}
        <p class="small">Пустой ник — кнопка соцсети не показывается.</p></div>
      <div class="ecard"><div class="hd"><b>Главный экран</b></div>
        ${inp("Надпись над заголовком","hero.eyebrow")}${inp("Заголовок (*звёздочками* выделяется цветом)","hero.title",{area:true,rows:2})}${inp("Подзаголовок","hero.lead",{area:true})}${inp("Реплика робота","hero.bubble")}</div>
      <div class="ecard"><div class="hd"><b>Цифры под главным экраном</b></div>
        ${D.stats.map((s,i) => listCard("stats", s.value + " · " + lt(s.label), i, D.stats.length, `<div class="two">${inp("Число","stats."+i+".value")}${inp("Подпись","stats."+i+".label")}</div>`)).join("")}${D.stats.length < 4 ? addBtn("stats","Добавить") : ""}</div>
      <div class="ecard"><div class="hd"><b>О нас</b></div>${inp("Заголовок","about.title")}
        ${D.about.items.map((it,i) => listCard("about.items", lt(it.title), i, D.about.items.length, inp("Заголовок карточки","about.items."+i+".title") + inp("Текст","about.items."+i+".text",{area:true}))).join("")}${addBtn("about.items","Карточка")}</div>
      <div class="ecard"><div class="hd"><b>Подвал и формы</b></div>${inp("Строка 1","footer.line1")}${inp("Строка 2","footer.line2")}${inp("Заголовок отзывов","reviews.title")}${inp("Текст у отзывов","reviews.lead",{area:true})}${inp("Заголовок контактов","contact.title")}${inp("Текст у контактов","contact.lead",{area:true})}</div>`;
    case "team": return `${inp("Заголовок","team.title")}${inp("Подзаголовок","team.lead",{area:true})}
      ${D.team.members.map((m,i) => listCard("team.members", m.name || "Участник", i, D.team.members.length, `
        <div class="two">${inp("Имя и фамилия","team.members."+i+".name")}${inp("Имя латиницей (для EN)","team.members."+i+".nameEn")}</div>
        <div class="two"><label class="f">Направление<select data-path="team.members.${i}.group">${D.team.groups.map(g => `<option value="${esc(g.id)}" ${g.id === m.group ? "selected" : ""}>${esc(g.name.ru)}</option>`).join("")}</select></label><label class="f">Второе направление<select data-path="team.members.${i}.also"><option value="" ${m.also ? "" : "selected"}>—</option>${D.team.groups.map(g => `<option value="${esc(g.id)}" ${g.id === m.also ? "selected" : ""}>${esc(g.name.ru)}</option>`).join("")}</select></label></div>
        ${inp("Роль","team.members."+i+".role")}${inp("О себе","team.members."+i+".bio",{area:true})}${imgField("Фото (квадратное лучше всего)","team.members."+i+".photo")}`)).join("")}
      ${addBtn("team.members","Добавить участника")}`;
    case "project": return `
      <div class="ecard"><div class="hd"><b>Инновационный проект</b></div>${inp("Название проекта","project.name")}${inp("Описание","project.lead",{area:true})}</div>
      ${D.project.parts.map((p,i) => listCard("project.parts", lt(p.title), i, D.project.parts.length, `<label class="f">Иконка<select data-path="project.parts.${i}.icon">${Object.keys(PART_ICONS).map(k => `<option ${k === p.icon ? "selected" : ""}>${k}</option>`).join("")}</select></label>${inp("Заголовок","project.parts."+i+".title")}${inp("Текст","project.parts."+i+".text",{area:true})}`)).join("")}
      ${addBtn("project.parts","Карточка проекта")}
      <div class="ecard"><div class="hd"><b>Оригинал документации Aquajenix</b></div>${fileField("PDF без водяного знака (видит только команда)","project.docOriginal","private","application/pdf")}<p class="small">На странице робота у вошедшей команды появится кнопка «Скачать оригинал». Все остальные видят только копию с водяным знаком.</p></div>
      <div class="ecard"><div class="hd"><b>Цифры проекта</b></div>
        ${(D.project.facts || []).map((f,i) => listCard("project.facts", lt(f.value), i, D.project.facts.length, `<div class="two">${inp("Число","project.facts."+i+".value")}${inp("Подпись","project.facts."+i+".label")}</div>`)).join("")}${addBtn("project.facts","Цифра")}</div>
      <div class="ecard"><div class="hd"><b>Раздел Route Studio</b></div>${inp("Заголовок","studio.title")}${inp("Описание","studio.lead",{area:true})}${inp("Адрес приложения","studio.url")}
        ${(D.studio.features || []).map((f,i) => listCard("studio.features", lt(f.t), i, D.studio.features.length, inp("Функция","studio.features."+i+".t") + inp("Описание","studio.features."+i+".d"))).join("")}${addBtn("studio.features","Функция")}</div>
      <div class="ecard"><div class="hd"><b>Раздел «Игра» и страница робота</b></div>${inp("Заголовок","game.title")}${inp("Описание","game.lead",{area:true})}${inp("Текст кнопки","game.cta")}${inp("Примечание (например, что игра на русском)","game.note")}${inp("Адрес игры","game.url")}${inp("Адрес страницы робота","game.robotUrl")}<p class="small">Файлы лежат в папке aquajenix/. Пустой адрес игры — раздел скрыт.</p></div>
      <div class="ecard"><div class="hd"><b>Этапы работы (кирпичики)</b></div>${inp("Заголовок блока","project.rubricTitle")}
        ${D.project.rubric.map((r,i) => listCard("project.rubric", lt(r.title), i, D.project.rubric.length, inp("Заголовок","project.rubric."+i+".title") + inp("Текст","project.rubric."+i+".text",{area:true}))).join("")}${addBtn("project.rubric","Этап")}</div>
      <div class="ecard"><div class="hd"><b>Робот</b></div>${inp("Имя робота","robot.name")}${inp("Описание","robot.lead",{area:true})}
        <div class="two">${inp("Лучший результат","robot.best")}${inp("Подпись к результату","robot.bestLabel")}</div>${imgField("Фото робота (иначе рисунок)","robot.photo")}
        ${D.robot.specs.map((s,i) => listCard("robot.specs", lt(s.k), i, D.robot.specs.length, `<div class="two">${inp("Параметр","robot.specs."+i+".k")}${inp("Значение","robot.specs."+i+".v")}</div>`)).join("")}${addBtn("robot.specs","Характеристика")}</div>`;
    case "season": return `${inp("Заголовок","season.title")}${inp("Примечание","season.note")}<p class="small">Статусы («пройден», «следующий») и обратный отсчёт считаются автоматически по датам. Результат показывается после этапа.</p>
      ${D.season.events.map((ev,i) => listCard("season.events", lt(ev.name), i, D.season.events.length, `
        <div class="two"><label class="f">Начало<input type="date" data-path="season.events.${i}.date" value="${esc(ev.date)}"></label><label class="f">Конец (если несколько дней)<input type="date" data-path="season.events.${i}.end" value="${esc(ev.end || "")}"></label></div>
        <label class="srow" style="font-size:14px;font-weight:600"><input type="checkbox" style="width:auto" data-path="season.events.${i}.approx" ${ev.approx ? "checked" : ""}> Точная дата неизвестна (показывать только месяц)</label>
        <div class="two"><label class="f">Время начала (Актау)<input type="time" data-path="season.events.${i}.time" value="${esc(ev.time || "09:00")}"></label>${inp("Короткий адрес страницы (латиницей)","season.events."+i+".id")}</div>
        <div class="two">${inp("Этап","season.events."+i+".name")}${inp("Город","season.events."+i+".place")}</div>${inp("Результат / награда","season.events."+i+".result",{ph:"например: 1 место Robot Game"})}
        ${fileField("Расписание выступлений (PDF)","season.events."+i+".schedule","pdf","application/pdf")}<p class="small">Страница этапа: <a href="event.html?id=${encodeURIComponent(evId(ev))}" target="_blank">event.html?id=${esc(evId(ev))}</a>. PDF можно загрузить и прямо там.</p>`)).join("")}
      ${addBtn("season.events","Добавить этап")}`;
    case "shop": {
      const sh = D.shop, P = sh.products || [];
      const cats = [["model","3D-модель"],["guide","Инструкция"],["stickers","Стикеры"],["merch","Мерч"]];
      return `<div class="ecard"><div class="hd"><b>Магазин</b></div>${inp("Заголовок","shop.title")}${inp("Описание","shop.lead",{area:true})}
        <div class="two">${inp("Валюта","shop.currency")}${inp("Ссылка на оплату картой (платёжный сервис)","shop.payUrl",{type:"url",ph:"https://…"})}</div>
        ${inp("Как оплатить (придёт покупателю в письме)","shop.payNote",{area:true})}
        <p class="small">Номер заказа добавляется к ссылке оплаты как <code>client_reference_id</code>. Когда оплата пришла — «Входящие» → «Отправить файлы», и покупатель получит их на почту. Бесплатные товары отправляются сами.</p></div>
      ${P.map((p,i) => listCard("shop.products", lt(p.name), i, P.length, `
        <div class="two">${inp("Название","shop.products."+i+".name")}${inp("Цена (0 — бесплатно)","shop.products."+i+".price",{type:"number"})}</div>
        ${inp("Описание","shop.products."+i+".desc",{area:true,rows:2})}
        <div class="two"><label class="f">Категория<select data-path="shop.products.${i}.cat">${cats.map(([k,n]) => `<option value="${k}" ${k === p.cat ? "selected" : ""}>${n}</option>`).join("")}</select></label>
          <span><label class="srow" style="font-size:14px;font-weight:600"><input type="checkbox" style="width:auto" data-path="shop.products.${i}.digital" ${p.digital ? "checked" : ""}> Цифровой файл (отправляется на почту)</label>
          <label class="srow" style="font-size:14px;font-weight:600"><input type="checkbox" style="width:auto" data-path="shop.products.${i}.hidden" ${p.hidden ? "checked" : ""}> Скрыть с сайта</label></span></div>
        ${imgField("Картинка товара","shop.products."+i+".img")}
        ${p.digital ? fileField("Файл товара (закрытый: покупателю — по почте, команде — бесплатно)","shop.products."+i+".file","private","") : ""}`)).join("")}
      ${addBtn("shop.products","Добавить товар")}
      <div class="ecard"><div class="hd"><b>Другие категории FIRST</b></div>${inp("Заголовок","first.title")}${inp("Описание","first.lead",{area:true})}${inp("Ссылка на будущий сайт (пусто — «скоро»)","first.url",{type:"url"})}
        ${(D.first.items || []).map((it,i) => listCard("first.items", it.code || "Категория", i, D.first.items.length, `<div class="two">${inp("Код","first.items."+i+".code")}${inp("Название","first.items."+i+".name")}</div>${inp("Описание","first.items."+i+".text",{area:true,rows:2})}<label class="srow" style="font-size:14px;font-weight:600"><input type="checkbox" style="width:auto" data-path="first.items.${i}.current" ${it.current ? "checked" : ""}> Это наша категория («Вы здесь»)</label>`)).join("")}${addBtn("first.items","Категория")}</div>`;
    }
    case "photos": return `<p class="small" id="up-msg">Фото сжимаются до 1600px и ${DEMO ? "сохраняются в браузере (превью)" : "загружаются в Google Drive"}. На сайте появятся после «Опубликовать».</p>
      <div class="ecard"><div class="hd"><b>Фон главного экрана</b></div>${imgField("Фото (горизонтальное)","hero.bg")}${inp("Подпись на фото","hero.credit")}</div>
      ${D.gallery.map((g,i) => listCard("gallery", lt(g.caption), i, D.gallery.length, imgField("Фото","gallery."+i+".src") + inp("Подпись","gallery."+i+".caption"))).join("")}
      ${addBtn("gallery","Добавить фото")}`;
    case "faq": {
      const tipsTxt = (D.tips[S.elang] || []).join("\n");
      return `${inp("Заголовок","faq.title")}
      ${D.faq.items.map((f,i) => listCard("faq.items", lt(f.q), i, D.faq.items.length, inp("Вопрос","faq.items."+i+".q") + inp("Ответ","faq.items."+i+".a",{area:true}))).join("")}${addBtn("faq.items","Вопрос")}
      <div class="ecard"><div class="hd"><b>Факты робота-маскота · ${LN[S.elang]}</b></div><textarea data-lines="tips.${S.elang}" rows="6">${esc(tipsTxt)}</textarea><p class="small">Одна строка — один факт.</p></div>`;
    }
    case "inbox": {
      if(DEMO) return `<div class="note">Сообщения и отзывы появятся здесь после подключения Google Apps Script (см. README).</div>`;
      if(S.inboxMsg) return `<div class="note">${esc(S.inboxMsg)}</div>`;
      if(!S.inbox) return `<div class="note">Загружаем…</div>`;
      const M = S.inbox.messages || [], R = S.inbox.reviews || [], O = S.inbox.orders || [];
      const cur = D.shop.currency || "₸";
      const ST = { new:["Ждёт оплаты","next"], sent:["Файлы отправлены","done"] };
      return `<b>Заказы (${O.length})</b><div style="display:flex;flex-direction:column;gap:10px">${O.length ? O.map(o => `<div class="bitem"><div class="hd"><b>${esc(o.id)} · ${esc(o.total)} ${esc(cur)}</b><span class="small">${esc(String(o.at || "").slice(0,16).replace("T"," "))}</span></div><div>${esc(o.name)} · <a href="mailto:${esc(o.email)}">${esc(o.email)}</a>${o.phone ? " · " + esc(o.phone) : ""}</div><div class="small">${(o.items || []).map(i => esc(i.name) + (i.qty > 1 ? " × " + i.qty : "")).join(", ")}</div>${o.comment ? `<div class="small" style="white-space:pre-wrap">${esc(o.comment)}</div>` : ""}<div class="srow"><span class="tag ${(ST[o.status] || ST.new)[1]}">${esc((ST[o.status] || ST.new)[0])}</span><button class="btn btn-primary btn-sm" data-fulfil="${esc(o.id)}">${o.status === "sent" ? "Отправить ещё раз" : "Оплачен — отправить файлы"}</button><button class="btn btn-danger btn-sm" data-delorder="${esc(o.id)}">Удалить</button></div></div>`).join("") : `<p class="small">Пока нет.</p>`}</div>
        <b>Отзывы (${R.length})</b><div style="display:flex;flex-direction:column;gap:10px">${R.length ? R.map(r => `<div class="bitem"><div class="hd"><b>${esc(r.name)} · ${"★".repeat(+r.rating || 0)}</b><span class="small">${esc(String(r.at || "").slice(0,16).replace("T"," "))}</span></div><div>${esc(r.text)}</div><div class="srow">${r.approved ? `<span class="tag done">На сайте</span><button class="btn btn-ghost btn-sm" data-review="${esc(r.id)}|hide">Скрыть</button>` : `<button class="btn btn-primary btn-sm" data-review="${esc(r.id)}|ok">Опубликовать</button>`}<button class="btn btn-danger btn-sm" data-review="${esc(r.id)}|del">Удалить</button></div></div>`).join("") : `<p class="small">Пока нет.</p>`}</div>
        <b>Сообщения (${M.length})</b><div style="display:flex;flex-direction:column;gap:10px">${M.length ? M.map(m => `<div class="bitem"><div class="hd"><b>${esc(m.name)} · ${esc(t(UI.topics[m.topic] || UI.topics.other))}</b><span class="small">${esc(String(m.at || "").slice(0,16).replace("T"," "))}</span></div><a href="mailto:${esc(m.email)}">${esc(m.email)}</a><div style="white-space:pre-wrap">${esc(m.text)}</div><div><button class="btn btn-danger btn-sm" data-delmsg="${esc(m.id)}">Удалить</button></div></div>`).join("") : `<p class="small">Пока нет.</p>`}</div>`;
    }
  }
  return "";
}
function footHtml(){
  return `${S.saveMsg ? `<div class="${S.saveMsg.ok ? "msg-ok" : "msg-err"}" style="flex-basis:100%">${esc(S.saveMsg.text)}</div>` : ""}
    <span class="small">${S.dirty ? "Есть неопубликованные изменения" : "Всё опубликовано"}</span>
    <span style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-act="export" title="Скачать текущее содержимое как content.js">Скачать content.js</button><button class="btn btn-ghost btn-sm" data-act="revert" ${S.dirty ? "" : "disabled"}>Отменить</button><button class="btn btn-primary btn-sm" data-act="publish" ${S.saving ? "disabled" : ""}>${S.saving ? "Публикуем…" : "Опубликовать"}</button></span>`;
}
function updateFoot(){ const f = $("#drawer .dfoot"); if(f) f.innerHTML = footHtml(); }
function renderEditor(resetScroll){
  if(!S.admin) return;
  let d = $("#drawer");
  if(!d){ d = document.createElement("div"); d.id = "drawer"; d.className = "drawer"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","Редактор сайта"); document.body.appendChild(d); }
  const scroll = resetScroll ? 0 : (d.querySelector(".dbody")?.scrollTop || 0);
  const tabs = [["main","Основное"],["team","Команда"],["project","Проект и робот"],["season","Сезон"],["shop","Магазин"],["photos","Фото"],["faq","Вопросы"],["inbox","Входящие"]];
  const usesLang = S.tab !== "inbox";
  d.innerHTML = `<div class="dhead"><h3>Редактор сайта</h3><span style="display:flex;gap:8px;align-items:center">${usesLang ? `<span class="small">Язык текстов:</span><div class="lang">${["en","ru","kk"].map(l => `<button data-elang="${l}" aria-pressed="${S.elang === l}">${LN[l]}</button>`).join("")}</div>` : ""}<button class="icon-btn" data-act="close-editor" aria-label="Закрыть">✕</button></span></div>
    <div class="tabs" role="tablist">${tabs.map(([k,n]) => `<button class="tab" role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${n}</button>`).join("")}</div>
    <div class="dbody">${editorBody()}</div>
    <div class="dfoot">${footHtml()}</div>`;
  d.querySelector(".dbody").scrollTop = scroll;
}
document.addEventListener("input", e => {
  const x = e.target; if(!x.closest || !x.closest("#drawer")) return;
  if(x.dataset.path){
    const p = x.dataset.path;
    if(x.type === "checkbox") setPath(D, p, x.checked);
    else if(x.dataset.loc){ const o = getPath(D, p); o[S.elang] = x.value; }
    else setPath(D, p, x.value);
    changed(false);
  } else if(x.dataset.lines){
    const p = x.dataset.lines, arr = x.value.split("\n").map(s => s.trim()).filter(Boolean);
    const ks = p.split(".");
    if(ks.length === 2 && !D[ks[0]]) D[ks[0]] = {};
    setPath(D, p, arr); changed(false);
  }
});
document.addEventListener("change", e => {
  const x = e.target;
  if(x.dataset && x.dataset.upload && x.files && x.files[0]) uploadImage(x.files[0], x.dataset.upload);
  if(x.dataset && x.dataset.upfile && x.files && x.files[0]) uploadFile(x.files[0], x.dataset.upfile, x.dataset.kind);
  else if(x.closest && x.closest("#drawer") && x.tagName === "SELECT" && x.dataset.path){ setPath(D, x.dataset.path, x.value); changed(true); }
});
addEventListener("beforeunload", e => { if(S.dirty && !DEMO){ e.preventDefault(); e.returnValue = ""; } });

/* ================= start ================= */
const th = LS.get("et_theme");
document.documentElement.dataset.theme = th || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
if(DEMO){ const c = LS.get("et_demo_content"); if(c){ try{ SAVED = mergeDefaults(JSON.parse(c)); D = structuredClone(SAVED); }catch{} } }
render();
if(!DEMO) loadRemote();
})();

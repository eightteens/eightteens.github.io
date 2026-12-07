/* Страница этапа сезона: обратный отсчёт до начала и PDF с расписанием Robot Game и питча.
   Команда (после входа на главной) загружает и меняет PDF прямо здесь. */
(function(){
"use strict";
const { S, esc, t, loc, ruPlural } = ET;
const UI = {
  stage: loc("Season stage","Этап сезона","Маусым кезеңі"),
  startsIn: loc("Starts in","Начнётся через","Басталуына"),
  days: n => ({ en: n === 1 ? "day" : "days", ru: ruPlural(n,"день","дня","дней"), kk: "күн" }),
  hours: loc("hours","часов","сағат"), mins: loc("minutes","минут","минут"), secs: loc("seconds","секунд","секунд"),
  now: loc("Happening now","Идёт сейчас","Қазір өтіп жатыр"),
  nowNote: loc("Follow our runs on the schedule below.","Время наших выходов — в расписании ниже.","Біздің шығу уақытымыз — төмендегі кестеде."),
  done: loc("Stage finished","Этап завершён","Кезең аяқталды"),
  approx: loc("The exact date is not known yet","Точная дата пока неизвестна","Нақты күні әлі белгісіз"),
  start: loc("Start","Начало","Басталуы"), local: loc("Aktau time (UTC+5)","по времени Актау (UTC+5)","Ақтау уақыты (UTC+5)"),
  sched: loc("Schedule","Расписание","Кесте"),
  schedLead: loc("When every team goes to the Robot Game tables and to the Innovation Project pitch.","Когда каждая команда выходит на Robot Game и на питч инновационного проекта.","Әр команданың Robot Game үстеліне және инновациялық жоба питчіне шығу уақыты."),
  none: loc("The organizers have not published the schedule yet. It will appear here as soon as we get it.","Организаторы ещё не опубликовали расписание. Оно появится здесь, как только мы его получим.","Ұйымдастырушылар кестені әлі жарияламады. Алған бойда осында шығады."),
  open: loc("Open full screen","Открыть на весь экран","Толық экранда ашу"),
  others: loc("Other stages","Другие этапы","Басқа кезеңдер"),
  mine: loc("Our schedule","Наши выходы","Біздің шығуларымыз"), pit: loc("Pit","Пит","Пит"), team: loc("in the schedule as","в расписании как","кестеде"),
  nowSlot: loc("now","сейчас","қазір"), nextSlot: loc("next","следующий","келесі"),
  notFound: loc("Stage not found.","Этап не найден.","Кезең табылмады."),
  all: loc("All teams","Все команды","Барлық командалар"),
  allLead: loc("Pits, Robot Game matches and Innovation Project pitch rooms for every FLL Challenge team. Our team is first.","Питы, матчи Robot Game и комнаты защиты проекта для всех команд FLL Challenge. Наша команда — первой.","Барлық FLL Challenge командаларының питтері, Robot Game матчтары және жоба қорғау бөлмелері. Біздің команда — бірінші."),
  vTeams: loc("Teams","Команды","Командалар"), vMatches: loc("Matches","Матчи","Матчтар"), vPitch: loc("Project pitch","Защита проекта","Жоба қорғау"),
  find: loc("Find a team","Найти команду","Команданы табу"),
  team: loc("in the schedule as","в расписании как","кестеде"), teamCol: loc("Team","Команда","Команда"),
  practice: loc("Practice","Тренировочный","Дайындық"), m1: loc("Match 1","Матч 1","1-матч"), m2: loc("Match 2","Матч 2","2-матч"), m3: loc("Match 3","Матч 3","3-матч"),
  roundFull: { practice: loc("Practice match · day 1","Тренировочный матч · 1-й день","Дайындық матчы · 1-күн"), m1: loc("Official match 1 · day 1","1-й официальный матч · 1-й день","1-ресми матч · 1-күн"), m2: loc("Official match 2 · day 2","2-й официальный матч · 2-й день","2-ресми матч · 2-күн"), m3: loc("Official match 3 · day 2","3-й официальный матч · 2-й день","3-ресми матч · 2-күн") },
  pitchCol: loc("Pitch","Защита","Қорғау"), time: loc("Time","Время","Уақыт"),
  table: loc("Table","Поле","Алаң"), tableS: loc("T","П","А"), room: loc("Room","Комната","Бөлме"), cab: loc("room","каб.","каб."),
  lunch: loc("Lunch 13:00–14:00","Обед 13:00–14:00","Түскі ас 13:00–14:00"),
  pitchNote: loc("Pitch rooms are classrooms of School No. 35: Room 1 — 219, Room 2 — 218, Room 3 — 217, Room 4 — 216, Room 5 — 215, Room 6 — 214. Session — 40 minutes, day 1.","Комнаты защиты — кабинеты школы № 35: Room 1 — 219, Room 2 — 218, Room 3 — 217, Room 4 — 216, Room 5 — 215, Room 6 — 214. Сессия — 40 минут, 1-й день.","Қорғау бөлмелері — № 35 мектептің кабинеттері: Room 1 — 219, Room 2 — 218, Room 3 — 217, Room 4 — 216, Room 5 — 215, Room 6 — 214. Сессия — 40 минут, 1-күн."),
  nothing: loc("No team found.","Команда не найдена.","Команда табылмады."),
  day2: loc("teams on day 2:","команд во 2-й день:","2-күнгі командалар:"),
  day2Note: loc("Day 2 schedule updated by the organizers: 39 teams play matches 2 and 3; teams without day-2 matches show —.","Расписание 2-го дня обновлено организаторами: матчи 2 и 3 играют 39 команд; у кого матчей во 2-й день нет, стоит —.","2-күн кестесін ұйымдастырушылар жаңартты: 2 және 3-матчты 39 команда ойнайды; 2-күнде матчы жоқтарда — тұр."),
  lb: loc("Robot Game scores","Таблица очков Robot Game","Robot Game ұпай кестесі"),
  lbLead: loc("Official FIRST leaderboard. Updates by itself as the referees enter scores.","Официальная таблица FIRST. Обновляется сама, как только судьи вносят баллы.","FIRST ресми кестесі. Төрешілер ұпай енгізген сайын өзі жаңарады."),
  lbRank: loc("Place","Место","Орын"), lbHigh: loc("Best","Лучший","Ең жақсы"), lbNum: loc("No.","Номер","Нөмір"),
  lbOurs: loc("Our place","Наше место","Біздің орын"), lbOf: loc("of","из","/"), lbPts: loc("points","очков","ұпай"),
  lbUpd: loc("updated","обновлено","жаңартылды"), lbLive: loc("live","онлайн","тікелей"), lbSnap: loc("snapshot","снимок","көшірме"),
  lbOpen: loc("Open on FIRST","Открыть на FIRST","FIRST-те ашу"), lbWait: loc("Loading scores…","Загружаем очки…","Ұпайлар жүктелуде…"),
  lbErr: loc("Could not load the scores. Open the table on FIRST.","Не удалось загрузить очки. Откройте таблицу на сайте FIRST.","Ұпайларды жүктеу мүмкін болмады. Кестені FIRST сайтынан ашыңыз."),
  lbAll: loc("Show all","Показать все","Барлығын көрсету"), lbLess: loc("Collapse","Свернуть","Жию"),
  up: "Загрузить PDF расписания", replace: "Заменить PDF", remove: "Убрать расписание",
  upNote: "Видно только команде. PDF до 20 МБ, появится у всех сразу после загрузки.",
  uploading: "Загружаем и публикуем…", uploaded: "Готово, расписание опубликовано.", fail: "Не получилось: ", demo: " (превью: сохранено только в этом браузере)"
};
const P = { msg: "", busy: false, view: "teams", round: "", q: "" };
let timer = 0;
const LB = { data: null, src: "", err: false, all: false, timer: 0, id: "" };

function current(){
  const D = ET.D(), id = new URLSearchParams(location.search).get("id");
  const evs = D.season.events || [];
  const i = evs.findIndex((e, k) => ET.eventId(e, k) === id);
  return { D, evs, i: i >= 0 ? i : (id === null && evs.length ? 0 : -1) };
}
const two = n => String(n).padStart(2, "0");

function countdownHtml(ev){
  if(ev.approx) return `<div class="cd-note">${esc(t(UI.approx))}</div>`;
  return `<div class="cd" aria-live="off"><span class="cd-k mono">${esc(t(UI.startsIn))}</span><div class="cd-row">
    <div><b data-cd="d">0</b><small data-cd-l="d">${esc(t(UI.days(0)))}</small></div><i>:</i>
    <div><b data-cd="h">00</b><small>${esc(t(UI.hours))}</small></div><i>:</i>
    <div><b data-cd="m">00</b><small>${esc(t(UI.mins))}</small></div><i>:</i>
    <div><b data-cd="s">00</b><small>${esc(t(UI.secs))}</small></div></div></div>`;
}
function tick(ev){
  const left = ET.eventStart(ev) - Date.now();
  if(left <= 0){ clearInterval(timer); paint(); return; }
  const s = Math.floor(left / 1000), d = Math.floor(s / 86400);
  const set = (k, v) => { const n = document.querySelector(`[data-cd="${k}"]`); if(n && n.textContent !== v){ n.textContent = v; n.classList.remove("flip"); void n.offsetWidth; n.classList.add("flip"); } };
  set("d", String(d)); set("h", two(Math.floor(s / 3600) % 24)); set("m", two(Math.floor(s / 60) % 60)); set("s", two(s % 60));
  const l = document.querySelector('[data-cd-l="d"]'); if(l) l.textContent = t(UI.days(d));
}

function paint(){
  clearInterval(timer);
  const { D, evs, i } = current();
  const ev = evs[i];
  document.title = (ev ? t(ev.name) + " · " : "") + D.brand.name;
  const now = Date.now();
  const phase = !ev ? "" : now < ET.eventStart(ev) ? "soon" : now <= ET.eventEnd(ev) ? "now" : "done";
  const sch = ev && ev.schedule && ev.schedule.url ? ev.schedule : null;
  document.getElementById("app").innerHTML = `
  ${ET.header([["index.html#season", t(D.season.title)], ["shop.html", t(D.shop.title)]])}
  <main class="sub">
    ${!ev ? `<section class="band deep sub-hero"><div class="wrap"><h1>${esc(t(UI.notFound))}</h1><p><a class="btn btn-sun" href="index.html#season">← ${esc(t(D.season.title))}</a></p></div></section>` : `
    <section class="band deep sub-hero ev-hero"><div class="wrap">
      <a class="crumb mono" href="index.html#season">← ${esc(t(D.season.title))}</a>
      <span class="mono ev-k">${esc(t(UI.stage))} ${i + 1} / ${evs.length}</span>
      <h1>${esc(t(ev.name))}</h1>
      <div class="ev-meta"><span>${esc(ET.fmtDate(ev))}</span><span>${esc(t(ev.place))}</span>${!ev.approx ? `<span>${esc(t(UI.start))} ${esc(ev.time || "09:00")} · ${esc(t(UI.local))}</span>` : ""}</div>
      ${phase === "soon" ? countdownHtml(ev) : phase === "now" ? `<div class="ev-live"><i></i><b>${esc(t(UI.now))}</b><span>${esc(t(UI.nowNote))}</span></div>` : `<div class="ev-done"><b>${esc(t(UI.done))}</b>${t(ev.result) ? `<span class="st st-done">${esc(t(ev.result))}</span>` : ""}</div>`}
    </div></section>
    <section class="band"><div class="wrap">
      <header class="sh rv"><div class="sh-l"><span class="sh-n mono">PDF</span><span class="sh-k mono">${esc(t(UI.sched))}</span><h2>${esc(t(UI.sched))}</h2></div><p class="sh-r">${esc(t(UI.schedLead))}</p></header>
      ${ET.admin() ? `<div class="adm-box rv"><div><b>${sch ? UI.replace : UI.up}</b><p class="small">${UI.upNote}</p>${P.msg ? `<p class="small adm-msg">${esc(P.msg)}</p>` : ""}</div>
        <span class="adm-actions"><span class="btn btn-sun filebtn">${P.busy ? UI.uploading : (sch ? UI.replace : UI.up)}<input type="file" accept="application/pdf" data-ev-upload ${P.busy ? "disabled" : ""}></span>${sch ? `<button class="btn btn-ghost" data-ev-remove>${UI.remove}</button>` : ""}</span></div>` : ""}
      ${mineHtml(ev)}
      ${lbHtml(ev)}
      ${sch ? `<div class="pdfbox rv"><div class="pdfbar"><span class="mono">${esc(sch.name || "schedule.pdf")}</span><a class="btn btn-ghost btn-sm" href="${esc(sch.view || sch.url)}" target="_blank" rel="noopener">${esc(t(UI.open))} ↗</a></div><iframe src="${esc(sch.url)}" title="${esc(t(UI.sched))}" loading="lazy" allow="fullscreen"></iframe></div>`
        : `<div class="empty-card rv"><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="6" width="28" height="36" rx="4"/><path d="M17 17h14M17 24h14M17 31h8"/></svg><p>${esc(t(UI.none))}</p></div>`}
      ${allHtml(ev)}
      ${ev.photos && ev.photos.length ? `<div class="ev-photos">${ev.photos.map(ph => `<figure class="rv"><img src="${esc(ph.src)}" alt="${esc(t(ph.caption))}" loading="lazy" decoding="async"><figcaption>${esc(t(ph.caption))}</figcaption></figure>`).join("")}</div>` : ""}
      <h3 class="ev-others-h">${esc(t(UI.others))}</h3>
      <div class="ev-others">${evs.map((e, k) => k === i ? "" : `<a class="tl-card rv" href="event.html?id=${encodeURIComponent(ET.eventId(e, k))}"><span class="mono">${esc(ET.fmtDate(e))}</span><b>${esc(t(e.name))}</b><span class="muted">${esc(t(e.place))}</span></a>`).join("")}</div>
    </div></section>`}
  </main>
  ${ET.footer()}`;
  ET.painted();
  lbStart(ev, phase);
  if(ev && phase === "soon" && !ev.approx){ tick(ev); timer = setInterval(() => tick(ev), 1000); }
  else if(ev && phase === "now") timer = setInterval(live, 60000);
}

// раз в минуту во время этапа обновляем только подсветку «сейчас/следующий», без перерисовки страницы и PDF
function live(){
  const { evs, i } = current(), ev = evs[i];
  const m = document.querySelector(".mine"); if(m) m.outerHTML = mineHtml(ev);
  const b = document.getElementById("allt-body"); if(b) b.innerHTML = allBody(ev);
  document.querySelectorAll(".mine, .allt").forEach(el => el.classList.add("in"));
}

/* ---------- все команды этапа: питы, матчи, защита проекта ---------- */
const ROUNDS = ["practice", "m1", "m2", "m3"];
const at = (d, h) => new Date(d + "T" + h + ":00+05:00").getTime();
function slotState(d, from, to){ const n = Date.now(), a = at(d, from), b = at(d, to); return n >= a && n < b ? "now" : n >= b ? "done" : ""; }
function evData(ev){ return ev && window.EVENT_DATA && window.EVENT_DATA[ev.id]; }
function teamPlan(X, name){
  const out = { pit: (X.teams.find(x => x.name === name) || {}).pit };
  X.matches.forEach(m => { const k = m.teams.indexOf(name); if(k >= 0) out[m.r] = { d: m.d, from: m.from, to: m.to, table: k + 1 }; });
  X.judging.forEach(j => { const k = j.teams.indexOf(name); if(k >= 0) out.pitch = { d: j.d, from: j.from, to: j.to, room: k + 1 }; });
  return out;
}
function cell(slot, kind, X){
  if(!slot) return `<td class="muted">—</td>`;
  const st = slotState(slot.d, slot.from, slot.to);
  const where = kind === "pitch" ? `${t(UI.room)} ${slot.room} · ${t(UI.cab)} ${X.rooms[slot.room]}` : `${t(UI.tableS)}${slot.table}`;
  return `<td class="mono ${st ? "s-" + st : ""}"><b>${esc(slot.from)}</b><span>${esc(where)}</span></td>`;
}
function allHtml(ev){
  const X = evData(ev); if(!X) return "";
  const tab = (v, lbl) => `<button type="button" data-allv="${v}" aria-pressed="${P.view === v}">${esc(t(lbl))}</button>`;
  if(!P.round){ const n = Date.now(); P.round = ROUNDS.find(r => X.matches.some(m => m.r === r && at(m.d, m.to) > n)) || "practice"; }
  return `<div class="allt rv" id="allt">
    <div class="allt-h"><div><h3>${esc(t(UI.all))} <span class="mono">${X.teams.length}</span></h3><p class="muted small">${esc(t(UI.allLead))}</p></div>
      <div class="allt-tools"><div class="seg-s" role="group">${tab("teams", UI.vTeams)}${tab("matches", UI.vMatches)}${tab("pitch", UI.vPitch)}</div>
      ${P.view === "teams" ? `<input type="search" id="allt-q" placeholder="${esc(t(UI.find))}" value="${esc(P.q)}" autocomplete="off">` : ""}
      ${P.view === "matches" ? `<div class="seg-s" role="group">${ROUNDS.map(r => `<button type="button" data-allr="${r}" aria-pressed="${P.round === r}">${esc(t(UI[r]))}</button>`).join("")}</div>` : ""}</div></div>
    ${P.view === "pitch" ? `<p class="small muted allt-note">${esc(t(UI.pitchNote))}</p>` : P.view === "matches" ? `<p class="small muted allt-note">${esc(t(UI.roundFull[P.round]))} · ${esc(t(UI.lunch))}${X.day2Teams && (P.round === "m2" || P.round === "m3") ? ` · ${esc(t(UI.day2))} ${X.day2Teams}` : ""}</p>` : X.day2Teams ? `<p class="small muted allt-note">${esc(t(UI.day2Note))}</p>` : ""}
    <div class="allt-scroll"><table class="allt-t"><thead>${allHead(X)}</thead><tbody id="allt-body">${allBody(ev)}</tbody></table></div>
  </div>`;
}
function allHead(X){
  if(P.view === "teams") return `<tr><th>${esc(t(UI.pit))}</th><th>${esc(t(UI.teamCol))}</th>${ROUNDS.map(r => `<th>${esc(t(UI[r]))}</th>`).join("")}<th>${esc(t(UI.pitchCol))}</th></tr>`;
  if(P.view === "matches") return `<tr><th>${esc(t(UI.time))}</th>${[1, 2, 3, 4].map(k => `<th>${esc(t(UI.table))} ${k}</th>`).join("")}</tr>`;
  return `<tr><th>${esc(t(UI.time))}</th>${[1, 2, 3, 4, 5, 6].map(k => `<th>Room ${k}<span class="mono">${esc(t(UI.cab))} ${esc(X.rooms[k])}</span></th>`).join("")}</tr>`;
}
function allBody(ev){
  const X = evData(ev); if(!X) return "";
  const ours = X.teamName, mark = n => n === ours ? ` class="ours"` : "";
  const name = n => `<span${mark(n)}>${esc(n)}</span>`;
  if(P.view === "teams"){
    const q = P.q.trim().toLowerCase();
    const list = [...X.teams].sort((a, b) => (b.name === ours) - (a.name === ours) || a.pit - b.pit).filter(x => !q || x.name.toLowerCase().includes(q) || String(x.pit) === q);
    if(!list.length) return `<tr><td colspan="7" class="muted">${esc(t(UI.nothing))}</td></tr>`;
    return list.map(x => { const p = teamPlan(X, x.name); return `<tr${x.name === ours ? ` class="row-ours"` : ""}><td class="mono">${x.pit}</td><th scope="row">${esc(x.name)}</th>${ROUNDS.map(r => cell(p[r], "m", X)).join("")}${cell(p.pitch, "pitch", X)}</tr>`; }).join("");
  }
  const rows = P.view === "matches" ? X.matches.filter(m => m.r === P.round) : X.judging;
  const cols = P.view === "matches" ? 4 : 6;
  return rows.map(m => { const st = slotState(m.d, m.from, m.to), has = m.teams.includes(ours);
    return `<tr class="${st ? "s-" + st : ""}${has ? " row-ours" : ""}"><td class="mono">${esc(m.from)}–${esc(m.to)}</td>${Array.from({ length: cols }, (_, k) => `<td>${m.teams[k] ? name(m.teams[k]) : ""}</td>`).join("")}</tr>`; }).join("");
}
document.addEventListener("click", e => {
  const v = e.target.closest && e.target.closest("[data-allv]"), r = e.target.closest && e.target.closest("[data-allr]");
  if(!v && !r) return;
  if(v) P.view = v.dataset.allv; if(r) P.round = r.dataset.allr;
  const { evs, i } = current(), box = document.getElementById("allt");
  if(box){ box.outerHTML = allHtml(evs[i]); document.getElementById("allt").classList.add("in"); }
});
document.addEventListener("input", e => {
  if(e.target.id !== "allt-q") return;
  P.q = e.target.value; const { evs, i } = current(); document.getElementById("allt-body").innerHTML = allBody(evs[i]);
});

/* ---------- таблица очков FIRST Event Hub ----------
   Источник 1 — Apps Script (action=leaderboard, живой запрос к FIRST с кэшем 30 с).
   Источник 2 — data/leaderboard-<id>.json, который GitHub Actions обновляет каждые 5 минут.
   Берём более свежий из доступных; опрос раз в 30 с, пока вкладка открыта и этап не закончился давно. */
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9а-яёәіңғүұқөһ]/g, "");
async function lbFetch(id){
  const get = u => fetch(u, { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null);
  const url = window.EIGHTTEENS_SCRIPT_URL;
  const [live, snap] = await Promise.all([url ? get(url + "?action=leaderboard&id=" + id) : null, get("data/leaderboard-" + id + ".json?t=" + Math.floor(Date.now() / 30000))]);
  const ok = live && live.ok && live.rows ? live : null, sn = snap && snap.rows ? snap : null;
  if(ok && (!sn || ok.updated >= sn.updated)) return { d: ok, src: "live" };
  return sn ? { d: sn, src: "snap" } : null;
}
async function lbLoad(){
  if(document.hidden || !LB.id) return;
  const r = await lbFetch(LB.id);
  if(r){ LB.data = r.d; LB.src = r.src; LB.err = false; } else if(!LB.data) LB.err = true;
  const box = document.getElementById("lb"); if(box){ box.outerHTML = lbInner(); document.getElementById("lb").classList.add("in"); }
}
function lbStart(ev, phase){
  clearInterval(LB.timer);
  const X = evData(ev); if(!X || !X.leaderboard){ LB.id = ""; return; }
  if(LB.id !== X.leaderboard.id){ LB.id = X.leaderboard.id; LB.data = null; LB.err = false; }
  lbLoad();
  // во время этапа и сутки после — опрашиваем; после — хватает одной загрузки
  if(phase === "now" || (phase === "done" && Date.now() - ET.eventEnd(ev) < 86400000)) LB.timer = setInterval(lbLoad, 30000);
}
document.addEventListener("visibilitychange", () => { if(!document.hidden && LB.timer) lbLoad(); });
function lbHtml(ev){ const X = evData(ev); return X && X.leaderboard ? lbInner() : ""; }
function lbInner(){
  const { evs, i } = current(), X = evData(evs[i]), L = X.leaderboard, D = LB.data;
  const ours = r => r.number === X.teamNumber || norm(r.name) === norm(X.teamName);
  const head = `<div class="allt-h"><div><h3>${esc(t(UI.lb))}${D ? ` <span class="lb-src lb-${LB.src}"><i></i>${esc(t(LB.src === "live" ? UI.lbLive : UI.lbSnap))}</span>` : ""}</h3><p class="muted small">${esc(t(UI.lbLead))}${D ? ` · ${esc(t(UI.lbUpd))} ${esc(new Date(D.updated).toLocaleTimeString(S.lang === "en" ? "en-GB" : "ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Aqtau" }))}` : ""}</p></div>
    <a class="btn btn-ghost btn-sm" href="${esc(L.url)}" target="_blank" rel="noopener">${esc(t(UI.lbOpen))} ↗</a></div>`;
  if(!D) return `<div class="allt lb rv" id="lb">${head}<p class="muted small allt-note">${esc(t(LB.err ? UI.lbErr : UI.lbWait))}</p></div>`;
  const rows = D.rows, me = rows.find(ours);
  const sc = v => v ? String(v) : "—";
  const card = me ? `<div class="lb-me"><div><span class="mono">${esc(t(UI.lbOurs))}</span><b>${me.rank}</b><small>${esc(t(UI.lbOf))} ${rows.length}</small></div>
    <div><span class="mono">${esc(t(UI.lbHigh))}</span><b>${me.high}</b><small>${esc(t(UI.lbPts))}</small></div>
    ${me.m.map((v, k) => `<div><span class="mono">${esc(t(UI["m" + (k + 1)]))}</span><b>${sc(v)}</b></div>`).join("")}</div>` : "";
  const top = LB.all ? rows : rows.filter((r, k) => k < 10 || ours(r));
  const body = top.map(r => `<tr${ours(r) ? ` class="row-ours"` : ""}><td class="mono lb-rank${r.rank <= 3 ? " lb-p" + r.rank : ""}">${r.rank}</td><th scope="row">${esc(r.name)}<span class="mono muted lb-num">${esc(r.number)}</span></th><td class="mono lb-high"><b>${r.high}</b></td>${r.m.map(v => `<td class="mono${v ? "" : " muted"}">${sc(v)}</td>`).join("")}</tr>`).join("");
  return `<div class="allt lb rv" id="lb">${head}${card}
    <div class="allt-scroll"><table class="allt-t lb-t"><thead><tr><th>${esc(t(UI.lbRank))}</th><th>${esc(t(UI.teamCol))}</th><th>${esc(t(UI.lbHigh))}</th><th>${esc(t(UI.m1))}</th><th>${esc(t(UI.m2))}</th><th>${esc(t(UI.m3))}</th></tr></thead><tbody>${body}</tbody></table></div>
    ${rows.length > 10 ? `<button type="button" class="btn btn-ghost btn-sm lb-more" data-lb-all>${esc(t(LB.all ? UI.lbLess : UI.lbAll))} (${rows.length})</button>` : ""}</div>`;
}
document.addEventListener("click", e => { if(e.target.closest && e.target.closest("[data-lb-all]")){ LB.all = !LB.all; const b = document.getElementById("lb"); if(b){ b.outerHTML = lbInner(); document.getElementById("lb").classList.add("in"); } } });

// наши выходы на этапе: текущий подсвечивается, следующий помечен
function mineHtml(ev){
  const M = ev && ev.mine; if(!M || !M.items || !M.items.length) return "";
  const at = (d, h) => new Date(d + "T" + h + ":00+05:00").getTime(), now = Date.now();
  let next = -1;
  const rows = M.items.map((it, k) => {
    const a = at(it.date, it.from), b = it.to ? at(it.date, it.to) : a + 30 * 60000;
    const st = now >= a && now < b ? "now" : now < a ? "later" : "done";
    if(st === "later" && next < 0) next = k;
    return { it, st };
  });
  const day = d => new Date(d + "T12:00:00+05:00").toLocaleDateString(S.lang === "kk" ? "kk-KZ" : S.lang === "en" ? "en-GB" : "ru-RU", { day: "numeric", month: "short", timeZone: "Asia/Aqtau" });
  return `<div class="mine rv"><div class="mine-h"><b>${esc(t(UI.mine))}</b>${M.pit ? `<span class="mono">${esc(t(UI.pit))} ${S.lang === "en" ? "#" : "№"}${esc(M.pit)}</span>` : ""}${M.team ? `<span class="muted">${esc(t(UI.team))} «${esc(M.team)}»</span>` : ""}</div>
    <ol>${rows.map(({ it, st }, k) => `<li class="ms-${st}${k === next ? " ms-next" : ""}"><span class="mono ms-d">${esc(day(it.date))}</span><span class="mono ms-t">${esc(it.from)}${it.to ? "–" + esc(it.to) : ""}</span><b>${esc(t(it.what))}</b><span class="ms-w">${esc(t(it.where))}</span>${st === "now" ? `<em>${esc(t(UI.nowSlot))}</em>` : k === next ? `<em>${esc(t(UI.nextSlot))}</em>` : ""}</li>`).join("")}</ol></div>`;
}

async function setSchedule(file){
  const { i } = current(); if(i < 0) return;
  if(file.type !== "application/pdf"){ P.msg = UI.fail + "нужен PDF-файл"; paint(); return; }
  if(file.size > 20 * 1024 * 1024){ P.msg = UI.fail + "файл больше 20 МБ"; paint(); return; }
  P.busy = true; P.msg = ""; paint();
  try{
    let sched;
    if(ET.DEMO){ sched = { url: URL.createObjectURL(file), name: file.name }; }
    else{
      const j = await ET.api("upload", { token: S.token, name: file.name, mime: "application/pdf", data: await ET.fileB64(file) });
      if(!j.ok) throw new Error(j.error);
      sched = { url: j.url, view: j.view, id: j.id, name: file.name };
    }
    const r = await ET.saveWith(D => { const e = D.season.events[i]; if(e){ if(!e.id) e.id = ET.eventId(e, i); e.schedule = sched; } });
    if(!r.ok) throw new Error(r.error);
    P.msg = UI.uploaded + (ET.DEMO ? UI.demo : "");
  }catch(err){ P.msg = UI.fail + (err.message === "auth" ? "войдите заново на главной (кнопка «Вход для команды» внизу)" : (err.message || "ошибка сети")); }
  P.busy = false; paint();
}
async function removeSchedule(){
  const { i } = current(); if(i < 0 || !confirm("Убрать расписание с сайта?")) return;
  const r = await ET.saveWith(D => { if(D.season.events[i]) D.season.events[i].schedule = null; });
  P.msg = r.ok ? "Расписание убрано." : UI.fail + r.error; paint();
}
document.addEventListener("change", e => { if(e.target.matches && e.target.matches("[data-ev-upload]") && e.target.files[0]) setSchedule(e.target.files[0]); });
document.addEventListener("click", e => { if(e.target.closest && e.target.closest("[data-ev-remove]")) removeSchedule(); });

ET.mount(paint);
paint();
ET.load().then(paint);
})();

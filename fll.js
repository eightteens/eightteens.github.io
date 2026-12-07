/* «Всё о FLL»: карта поля и разбор миссий BIOGLOW, калькулятор очков, таймер матча, правила,
   судейство, подготовка к соревнованию, видео и ресурсы.
   Данные миссий и протокола — data/bioglow.js (генерируется из конфигурации Route Studio).
   Всё, что вводит пользователь (счёт, чек-листы, план выступления), хранится только в его браузере. */
(function(){
"use strict";
const { S, esc, t, loc } = ET;
const F = window.FLL_DATA;
const MS = F.missions, byId = Object.fromEntries(MS.map(m => [m.id, m]));
// Тексты страницы написаны по-русски; переводы — в data/fll-i18n.js (ключ — русская строка).
const L = ru => { if(S.lang === "ru" || ru == null) return ru; const d = (window.FLL_I18N || {})[S.lang]; const v = d && d[ru]; if(!v && window.__Lmiss) window.__Lmiss.add(ru); return v || ru; };
const upTo = n => S.lang === "kk" ? `${n} ${t(UI.upTo)}` : `${t(UI.upTo)} ${n}`;
const mName = m => S.lang === "en" ? m.en : L(m.ru);
const LS = { get(k, d){ try{ const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }catch{ return d; } }, set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch{} } };

const UI = {
  title: loc("All about FLL","Всё о FLL","FLL туралы бәрі"),
  lead: loc("FIRST LEGO League Challenge BIOGLOW 2026–27 in one place: the field, all 15 missions with videos, a score calculator, a match timer, rules, judging and competition prep.",
            "FIRST LEGO League Challenge BIOGLOW 2026–27 в одном месте: поле, все 15 миссий с видео, калькулятор очков, таймер матча, правила, судейство и подготовка к соревнованию.",
            "FIRST LEGO League Challenge BIOGLOW 2026–27 бір жерде: алаң, 15 миссия видеомен, ұпай калькуляторы, матч таймері, ережелер, бағалау және жарысқа дайындық."),
  nav: { about: loc("What is FLL","Что такое FLL","FLL деген не"), map: loc("Field","Поле","Алаң"), missions: loc("Missions","Миссии","Миссиялар"), calc: loc("Calculator","Калькулятор","Калькулятор"), timer: loc("Timer","Таймер","Таймер"), rules: loc("Rules","Правила","Ережелер"), judging: loc("Judging","Судейство","Бағалау"), prep: loc("Prep","Подготовка","Дайындық"), videos: loc("Videos","Видео","Видео"), res: loc("Resources","Ресурсы","Ресурстар") },
  all: loc("All","Все","Барлығы"), noEq: loc("⊘ no equipment","⊘ без оборудования","⊘ жабдықсыз"), docks: loc("Docks 13–15","Доки 13–15","13–15 доктар"),
  upTo: loc("up to","до","дейін"), pts: loc("pts","очк.","ұп."),
  rulesT: loc("Rules","Правила","Ережелер"), howT: loc("How to do it","Как выполнить","Қалай орындау"), judgeT: loc("Referee checks","Судья смотрит","Төреші тексереді"),
  bags: loc("Bags","Пакеты","Пакеттер"), video: loc("Solution video","Видео-решение","Шешім видеосы"),
  inStudio: loc("Open in Route Studio","Открыть в Route Studio","Route Studio-да ашу"), toCalc: loc("To calculator","В калькулятор","Калькуляторға"),
  noEqNote: loc("⊘ At the end of the match the model must not touch your equipment — otherwise the mission scores 0.","⊘ В конце матча модель не должна касаться вашего оборудования — иначе за миссию 0.","⊘ Матч соңында модель жабдығыңызға тимеуі керек — әйтпесе миссия 0."),
  dockNote: loc("Interchangeable model: the team chooses the dock (mine, farm or city) before the match.","Сменная модель: команда сама выбирает док (шахта, ферма или город) перед матчем.","Ауыспалы модель: командa док таңдайды (шахта, ферма немесе қала)."),
  total: loc("Total","Итого","Барлығы"), save: loc("Save result","Сохранить результат","Нәтижені сақтау"), reset: loc("Reset","Сбросить","Тазалау"), copy: loc("Copy","Копировать","Көшіру"), copied: loc("Copied ✓","Скопировано ✓","Көшірілді ✓"),
  runName: loc("Run name (e.g. Training 3)","Название (например, Тренировка 3)","Атауы (мысалы, Жаттығу 3)"),
  history: loc("Saved results","Сохранённые результаты","Сақталған нәтижелер"), best: loc("best","лучший","ең жақсы"), clearH: loc("Clear list","Очистить список","Тізімді тазалау"),
  calcNote: loc("For practice. Official matches are scored by referees in the FIRST app.","Для тренировок. На соревновании очки считают судьи в официальном протоколе FIRST.","Жаттығуға арналған. Жарыста ұпайды төрешілер ресми хаттамада санайды."),
  yes: loc("Yes","Да","Иә"), no: loc("No","Нет","Жоқ"),
  start: loc("Start","Старт","Бастау"), pause: loc("Pause","Пауза","Кідірту"), back: loc("Robot returned","Робот вернулся","Робот оралды"), full: loc("Fullscreen","На весь экран","Толық экран"),
  sound: loc("Sound","Звук","Дыбыс"), countdown: loc("3-2-1","Отсчёт 3-2-1","3-2-1 санау"), keys: loc("Space — start/pause · Enter — robot returned","Пробел — старт/пауза · Enter — робот вернулся","Бос орын — бастау/кідірту · Enter — робот оралды"),
  laps: loc("Robot returns","Возвраты робота","Роботтың оралуы"), run: loc("Run","Заезд","Сапар"),
  saved: loc("Saved on this device","Сохраняется на этом устройстве","Осы құрылғыда сақталады"),
  addItem: loc("Add your item","Добавить своё","Өз затыңызды қосу"), add: loc("Add","Добавить","Қосу"), packed: loc("packed","собрано","жиналды"),
  newList: loc("New competition","Новое соревнование","Жаңа жарыс"),
  nextEv: loc("Next competition","Ближайшее соревнование","Жақын жарыс"), daysLeft: loc("days left","дн. осталось","күн қалды"),
  speaker: loc("Who speaks","Кто говорит","Кім сөйлейді"), sec: loc("sec","сек","сек"), practice: loc("Practice","Репетиция","Жаттығу"), stop: loc("Stop","Стоп","Тоқтату"),
  open: loc("Open","Открыть","Ашу"), watch: loc("Watch","Смотреть","Көру")
};
const P = { filter: "all", modal: null, ytOpen: null };

/* ---------- калькулятор ---------- */
const CKEY = "et_fll_calc";
const SCORING = F.scoring;
function calcDefaults(){
  const v = {};
  SCORING.forEach(sec => sec.items.forEach(it => { v[sec.id + "." + it.key] = it.default != null ? it.default : it.type === "bool" ? false : 0; }));
  v["M15.dock"] = "city"; v.gp = 3;
  return v;
}
let CV = Object.assign(calcDefaults(), LS.get(CKEY, {}));
function secScore(sec, v){
  const g = k => v[sec.id + "." + k];
  if(sec.items.some(it => it.voids && g(it.key))) return 0;
  let s = 0;
  sec.items.forEach(it => {
    if(it.voids) return;
    if(it.requires && !g(it.requires)) return;
    const x = g(it.key);
    if(it.type === "bool") s += x ? it.points : 0;
    else if(it.type === "count"){ let n = +x || 0; if(it.capBy) n = Math.min(n, +g(it.capBy) || 0); s += n * it.points; }
    else if(it.type === "choice") s += +x || 0;
  });
  if(sec.dockBonus){ const d = F.docks.find(d => d.id === v["M15.dock"]); if(d && g(d.need)) s += sec.dockBonus; }
  return s;
}
const total = v => SCORING.reduce((a, s) => a + secScore(s, v), 0);
const MAX = F.season.maxScore;
function itemCtl(sec, it){
  const k = sec.id + "." + it.key, x = CV[k];
  if(it.type === "bool") return `<div class="c-seg" role="group">${[[false, t(UI.no)], [true, it.voids ? "→ 0" : (it.requires ? "+" : "") + it.points]].map(([val, lab]) => `<button type="button" data-cv="${k}" data-val="${val}" aria-pressed="${!!x === val}">${esc(lab)}</button>`).join("")}</div>`;
  if(it.type === "count") return `<div class="c-seg" role="group">${Array.from({ length: it.max + 1 }, (_, n) => `<button type="button" data-cv="${k}" data-val="${n}" aria-pressed="${+x === n}">${n}</button>`).join("")}</div>`;
  return `<div class="c-seg" role="group">${it.options.map(o => `<button type="button" data-cv="${k}" data-val="${o.value}" aria-pressed="${+x === o.value}">${esc(L(o.label))}${o.value ? ` · ${o.value}` : ""}</button>`).join("")}</div>`;
}
function calcHtml(){
  const hist = LS.get("et_fll_hist", []);
  const best = hist.reduce((m, h) => Math.max(m, h.total), -1);
  return `<div class="calc">
    <div class="calc-list">${SCORING.map(sec => {
      const m = byId[sec.id];
      return `<div class="calc-sec" id="cs-${sec.id}"><div class="cs-h"><span class="mono cs-id">${esc(sec.id.startsWith("M") ? sec.id : "")}</span><b>${esc(m ? mName(m) : L(sec.title))}</b><span class="cs-pts mono" data-cs="${sec.id}">${secScore(sec, CV)}</span></div>
        ${sec.items.map(it => `<div class="cs-row"><span>${esc(L(it.label))}</span>${itemCtl(sec, it)}</div>`).join("")}
        ${sec.dockBonus ? `<div class="cs-row"><span>${esc(L("Бонус +10: модель стоит на доке, и его главная потребность выполнена"))}</span><div class="c-seg">${F.docks.map(d => `<button type="button" data-cv="M15.dock" data-val="${d.id}" aria-pressed="${CV["M15.dock"] === d.id}">${esc(L(d.ru))}</button>`).join("")}</div></div>` : ""}
        ${m && m.noEquipment ? `<p class="cs-ne">${esc(L("⊘ не касаться оборудования"))}</p>` : ""}</div>`;
    }).join("")}
      <div class="calc-sec"><div class="cs-h"><b>${esc(L("Благородный профессионализм (GP)"))}</b><span class="cs-pts mono">${CV.gp}</span></div>
        <div class="cs-row"><span>${esc(L("Оценка судьи за поведение команды за столом. В сумму очков матча не входит."))}</span><div class="c-seg">${[[2,"2 · развивается"],[3,"3 · соответствует"],[4,"4 · превосходит"]].map(([v, l]) => `<button type="button" data-cv="gp" data-val="${v}" aria-pressed="${CV.gp === v}">${esc(L(l))}</button>`).join("")}</div></div></div>
    </div>
    <aside class="calc-side">
      <div class="calc-total"><span class="mono">${esc(t(UI.total))}</span><b id="calc-total">${total(CV)}</b><small>/ ${MAX}</small><div class="ct-bar"><i id="calc-bar" style="width:${(total(CV) / MAX * 100).toFixed(1)}%"></i></div></div>
      <input id="calc-name" class="c-in" maxlength="40" placeholder="${esc(t(UI.runName))}">
      <div class="calc-btns"><button type="button" class="btn btn-sun btn-sm" data-calc="save">${esc(t(UI.save))}</button><button type="button" class="btn btn-ghost btn-sm" data-calc="copy">${esc(t(UI.copy))}</button><button type="button" class="btn btn-ghost btn-sm" data-calc="reset">${esc(t(UI.reset))}</button></div>
      <p class="small muted">${esc(t(UI.calcNote))}</p>
      ${hist.length ? `<div class="calc-hist"><b>${esc(t(UI.history))}</b><ol>${hist.map(h => `<li${h.total === best ? ` class="best"` : ""}><span>${esc(h.name)}</span><small class="muted">${esc(new Date(h.at).toLocaleDateString(S.lang === "en" ? "en-GB" : "ru-RU"))}</small><b class="mono">${h.total}</b>${h.total === best ? `<em>${esc(t(UI.best))}</em>` : ""}</li>`).join("")}</ol><button type="button" class="linkbtn" data-calc="clear">${esc(t(UI.clearH))}</button></div>` : ""}
    </aside>
  </div>`;
}
function calcRefresh(){
  LS.set(CKEY, CV);
  document.querySelectorAll("[data-cv]").forEach(b => { const k = b.dataset.cv, raw = b.dataset.val, x = CV[k]; b.setAttribute("aria-pressed", String(raw === "true" ? x === true : raw === "false" ? x === false : String(x) === raw)); });
  SCORING.forEach(sec => { const n = document.querySelector(`[data-cs="${sec.id}"]`); if(n) n.textContent = secScore(sec, CV); });
  const tot = total(CV), el = document.getElementById("calc-total"); if(el){ el.textContent = tot; document.getElementById("calc-bar").style.width = (tot / MAX * 100).toFixed(1) + "%"; }
  const gp = document.querySelector('[data-cv="gp"]'); if(gp) gp.closest(".calc-sec").querySelector(".cs-pts").textContent = CV.gp;
}

/* ---------- таймер ---------- */
const TM = { left: 150000, running: false, last: 0, raf: 0, laps: [], sound: LS.get("et_fll_snd", true), cd: LS.get("et_fll_cd", true), counting: 0 };
let actx;
function beep(f, d){ if(!TM.sound) return; try{ actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.25, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + d); o.start(); o.stop(actx.currentTime + d); }catch{} }
const fmt = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
function tmDraw(){
  const d = document.getElementById("tm-d"); if(!d) return;
  d.textContent = TM.counting ? String(TM.counting) : fmt(TM.left);
  const box = document.getElementById("tm"); box.classList.toggle("warn", TM.left <= 30000 && TM.left > 0); box.classList.toggle("end", TM.left <= 0); box.classList.toggle("run", TM.running);
  document.getElementById("tm-bar").style.width = (TM.left / 1500).toFixed(2) + "%";
  document.getElementById("tm-go").textContent = t(TM.running ? UI.pause : UI.start);
  document.getElementById("tm-laps").innerHTML = TM.laps.map((l, i) => `<li><span>${esc(t(UI.run))} ${i + 1}</span><b class="mono">${fmt(150000 - l)}</b><small class="muted mono">${i ? "+" + Math.round((l - TM.laps[i - 1]) / 1000) + " " + t(UI.sec) : ""}</small></li>`).join("");
}
function tmLoop(now){
  if(!TM.running) return;
  const prev = TM.left; TM.left = Math.max(0, TM.left - (now - TM.last)); TM.last = now;
  if(prev > 30000 && TM.left <= 30000) beep(660, .25);
  if(TM.left <= 0){ TM.running = false; beep(440, .9); }
  tmDraw(); if(TM.running) TM.raf = requestAnimationFrame(tmLoop);
}
function tmToggle(){
  if(TM.counting) return;
  if(TM.running){ TM.running = false; cancelAnimationFrame(TM.raf); tmDraw(); return; }
  if(TM.left <= 0) TM.left = 150000;
  const go = () => { TM.running = true; TM.last = performance.now(); beep(880, .35); TM.raf = requestAnimationFrame(tmLoop); tmDraw(); };
  if(TM.cd && TM.left === 150000){ TM.counting = 3; tmDraw(); beep(520, .15);
    const step = () => { TM.counting--; if(TM.counting > 0){ beep(520, .15); tmDraw(); setTimeout(step, 1000); } else { tmDraw(); go(); } };
    setTimeout(step, 1000);
  } else go();
}
function tmLap(){ if(TM.running){ TM.laps.push(150000 - TM.left); beep(990, .08); tmDraw(); } }
function tmReset(){ TM.running = false; TM.counting = 0; cancelAnimationFrame(TM.raf); TM.left = 150000; TM.laps = []; tmDraw(); }
function timerHtml(){
  return `<div class="tm" id="tm"><div class="tm-d mono" id="tm-d">${fmt(TM.left)}</div><div class="tm-bar"><i id="tm-bar"></i></div>
    <div class="tm-btns"><button type="button" class="btn btn-sun" id="tm-go" data-tm="go">${esc(t(UI.start))}</button><button type="button" class="btn btn-line" data-tm="lap">↩ ${esc(t(UI.back))}</button><button type="button" class="btn btn-line" data-tm="reset">${esc(t(UI.reset))}</button><button type="button" class="btn btn-line" data-tm="full">⛶ ${esc(t(UI.full))}</button></div>
    <div class="tm-opts"><label><input type="checkbox" data-tm="snd"${TM.sound ? " checked" : ""}> ${esc(t(UI.sound))}</label><label><input type="checkbox" data-tm="cd"${TM.cd ? " checked" : ""}> ${esc(t(UI.countdown))}</label><span class="small">${esc(t(UI.keys))}</span></div>
    <ol class="tm-laps" id="tm-laps"></ol></div>`;
}

/* ---------- правила ---------- */
const RULES = [
  ["1–7", "Оборудование", ["Робот и насадки — только из деталей LEGO в заводском виде. Резать можно лишь верёвки LEGO и пневмотрубки.", "Обычных (неэлектронных) деталей LEGO — сколько угодно и из любых наборов.", "Электроника в одном матче: один хаб, не больше 4 моторов, датчики LEGO — любые и в любом количестве, один аккумулятор.", "Язык программирования любой (SPIKE, Pybricks…). Вне дома робот работает только сам — пульты запрещены.", "В каждую зону дома можно взять один лист-шпаргалку с программами.", "Лишние или дублирующие модели миссий приносить нельзя."]],
  ["8–11", "Перед матчем", ["Инспекция: если робот и всё оборудование помещаются в одну зону запуска и не выше 305 мм — сразу +20.", "Хранить вещи можно только на столе в доме (полосы слева и справа от мата) или в руках техников.", "Перед стартом есть пара минут: разложить насадки и модели (M13), поставить робота, откалибровать датчики.", "Техники делятся на левую и правую сторону и не меняют их в матче. У одной части дома — не больше двух техников одновременно."]],
  ["12–14", "Во время матча — в доме", ["Трогать робота, насадки и модели можно, только когда они полностью в зоне дома.", "Каждый запуск — из зоны запуска: робот целиком внутри, никто его не держит.", "Руки и предметы не выносите за пределы дома."]],
  ["15–20", "Во время матча — вне дома", ["Тронули робота вне дома — команда теряет один жетон точности. Частично снаружи — робота возвращают в ту же часть дома, полностью — в любую.", "Нельзя прерывать робота ради очков.", "Если робот что-то уронил вне дома: полностью снаружи — остаётся на месте; частично в доме — можно убрать рукой (минус жетон).", "Нельзя разбирать и ломать модели и отрывать Dual Lock.", "Нельзя мешать соседней команде: её потерянные очки ей и засчитают."]],
  ["21–25", "После матча", ["Очки считают по состоянию поля в момент окончания 2:30.", "Миссия со знаком ⊘ даёт 0, если модель в конце касается вашего оборудования.", "Спорный случай решается в пользу команды, последнее слово — за главным судьёй.", "Засчитывается лучший из трёх официальных матчей."]]
];
const TOKENS = [[6, 50], [5, 50], [4, 35], [3, 25], [2, 15], [1, 10], [0, 0]];

/* ---------- судейство ---------- */
const JUDGE = [
  ["Основные ценности", "Core Values", "Открытие, инновации, влияние, вовлечённость, командная работа и удовольствие. Судьи смотрят, как команда работает вместе и как ведёт себя за игровым столом (оценка GP)."],
  ["Инновационный проект", "Innovation Project", "5 минут живого рассказа: какая проблема (с данными и источниками), какое новое решение, модель или прототип, отзывы экспертов и как вы улучшали решение, кому и как это поможет."],
  ["Дизайн робота", "Robot Design", "5 минут: стратегия миссий, как проектировали робота и насадки, как устроены программы, как тестировали и улучшали, вклад каждого участника."],
  ["Игра роботов", "Robot Game", "Три матча по 2:30, засчитывается лучший. Очки — по протоколу судьи (максимум 530)."]
];
const EDP = [["Определить", "Какие миссии выбрали и почему: очки, время, риск."], ["Спроектировать", "Эскизы, база робота, насадки, план заездов."], ["Создать", "Сборка, программы, датчики, мастер-программа."], ["Улучшить", "Тесты, что не работало и что поменяли, цифры успеха."], ["Рассказать", "Итог, что умеет робот и чему научились."]];
const TKEY = "et_fll_talk";
let TALK = LS.get(TKEY, null) || EDP.map(([n]) => ({ n, text: "", who: "", sec: 60 }));
const TT = { on: false, t0: 0, raf: 0 };
function talkHtml(){
  const sum = TALK.reduce((a, s) => a + (+s.sec || 0), 0);
  return `<div class="talk"><div class="talk-h"><b>${esc(L("Конструктор 5-минутного рассказа о роботе"))}</b><span class="mono ${sum > 300 ? "bad" : "ok"}" id="talk-sum">${fmt(sum * 1000)} / 5:00</span></div>
    ${TALK.map((s, i) => `<div class="talk-row" data-ti="${i}"><span class="mono tr-n">${i + 1}</span><div class="tr-b"><b>${esc(L(EDP[i][0]))}</b><small class="muted">${esc(L(EDP[i][1]))}</small><textarea data-tf="text" rows="2" placeholder="${esc(L("Что говорим"))}">${esc(s.text)}</textarea><div class="tr-f"><input data-tf="who" placeholder="${esc(t(UI.speaker))}" value="${esc(s.who)}"><label><input data-tf="sec" type="number" min="10" max="300" step="5" value="${+s.sec}"> ${esc(t(UI.sec))}</label></div></div></div>`).join("")}
    <div class="talk-run"><button type="button" class="btn btn-sun btn-sm" data-talk="run">${esc(t(TT.on ? UI.stop : UI.practice))}</button><span class="mono" id="talk-clock">0:00</span><span class="muted small" id="talk-now"></span></div>
    <p class="small muted">${esc(t(UI.saved))}</p></div>`;
}
function talkTick(){
  if(!TT.on) return;
  const el = (performance.now() - TT.t0) / 1000; let acc = 0, cur = -1;
  TALK.forEach((s, i) => { if(cur < 0 && el < acc + (+s.sec || 0)) cur = i; acc += +s.sec || 0; });
  document.getElementById("talk-clock").textContent = fmt(el * 1000);
  document.querySelectorAll(".talk-row").forEach((r, i) => r.classList.toggle("now", i === cur));
  document.getElementById("talk-now").textContent = cur >= 0 ? `${L(EDP[cur][0])}${TALK[cur].who ? " · " + TALK[cur].who : ""}` : L("Время вышло");
  if(el >= 300){ TT.on = false; beep(440, .8); document.querySelector('[data-talk="run"]').textContent = t(UI.practice); return; }
  TT.raf = requestAnimationFrame(talkTick);
}

/* ---------- подготовка ---------- */
const PLAN = [["−6 нед.", "Стратегия миссий выбрана, первые заезды на поле."], ["−4 нед.", "Робот и насадки почти готовы, мастер-программа, замер успеха каждого заезда."], ["−3 нед.", "Проект: прототип, отзывы экспертов, слайды или плакат."], ["−2 нед.", "Репетиции: проект 5 мин, робот 5 мин, ответы на вопросы судей."], ["−1 нед.", "Полные матчи 2:30 с таймером, отработка смены насадок, жетоны."], ["−1 день", "Зарядить хаб и ноутбук, собрать сумку по списку, распечатать расписание."], ["День X", "Прийти заранее, найти пит и столы, проверить робота на тренировочном поле."]];
const PACK = ["Хаб SPIKE (заряжен) и кабель USB", "Запасной аккумулятор / зарядка", "Ноутбук и зарядка", "Насадки в коробке — в порядке заездов", "Запасные детали LEGO", "Модель ключевого вида (M13)", "Лист-шпаргалка с программами", "Инженерная тетрадь", "Прототип и материалы проекта", "Удлинитель", "Форма и бейджи команды", "Вода и перекус", "Скотч, маркер, ножницы", "Распечатанное расписание выступлений"];
const PKEY = "et_fll_pack";
let PK = LS.get(PKEY, null) || { items: PACK.map(x => ({ x, ok: false })), plan: {} };
const savePK = () => LS.set(PKEY, PK);
function nextEvent(){
  const evs = (ET.D().season && ET.D().season.events) || [], now = Date.now();
  return evs.filter(e => !e.approx && ET.eventEnd(e) >= now).sort((a, b) => ET.eventStart(a) - ET.eventStart(b))[0];
}
function prepHtml(){
  const ev = nextEvent(), days = ev ? Math.max(0, Math.ceil((ET.eventStart(ev) - Date.now()) / 864e5)) : null;
  const done = PK.items.filter(i => i.ok).length;
  return `<div class="prep">
    <div class="prep-col">${ev ? `<div class="next-ev"><span class="mono">${esc(t(UI.nextEv))}</span><b>${esc(t(ev.name))}</b><small>${esc(ET.fmtDate(ev))}${days ? ` · ${days} ${esc(t(UI.daysLeft))}` : ""}</small></div>` : ""}
      <h3>${esc(L("План подготовки"))}</h3><ol class="plan">${PLAN.map(([w, x], i) => `<li><label><input type="checkbox" data-plan="${i}"${PK.plan[i] ? " checked" : ""}><span class="mono">${esc(L(w))}</span><span>${esc(L(x))}</span></label></li>`).join("")}</ol>
      <h3>${esc(L("За 60 секунд до матча"))}</h3><ul class="dots"><li>${esc(L("Включить хаб, проверить заряд."))}</li><li>${esc(L("Разложить насадки по порядку заездов, первую — закрепить."))}</li><li>${esc(L("Поставить робота в зону запуска, выбрать номер программы."))}</li><li>${esc(L("Стартовать, не держа робота: гироскоп обнуляется на старте."))}</li><li>${esc(L("Вслух называть номер заезда — второй человек подтверждает."))}</li></ul><h3>${esc(L("Если миссия не вышла"))}</h3><ul class="dots"><li>${esc(L("Трогайте робота только в доме — снаружи это минус жетон."))}</li><li>${esc(L("Заранее решите, какие миссии можно пропустить."))}</li><li>${esc(L("После матча запишите причину сбоя — у вас ещё два матча."))}</li></ul>
    </div>
    <div class="prep-col"><div class="pack"><div class="pack-h"><h3>${esc(L("Список вещей"))}</h3><span class="mono" id="pack-n">${done} / ${PK.items.length} ${esc(t(UI.packed))}</span></div>
      <ul class="pack-l">${PK.items.map((it, i) => `<li><label><input type="checkbox" data-pack="${i}"${it.ok ? " checked" : ""}> <span>${esc(L(it.x))}</span></label><button type="button" class="icon-x" data-packdel="${i}" aria-label="✕">✕</button></li>`).join("")}</ul>
      <form class="pack-add" data-packadd><input name="x" maxlength="60" placeholder="${esc(t(UI.addItem))}"><button class="btn btn-ghost btn-sm">${esc(t(UI.add))}</button></form>
      <button type="button" class="linkbtn" data-packreset>${esc(t(UI.newList))}</button><p class="small muted">${esc(t(UI.saved))}</p></div></div>
  </div>`;
}

/* ---------- видео и ресурсы ---------- */
const yt = id => `https://www.youtube.com/watch?v=${id}`;
const RES = [
  ["Официальное FIRST", [["Robot Game Rulebook (правила игры, PDF, EN)", "https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-rgr.pdf"], ["Field Setup Guide (расстановка поля, PDF)", "https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-field-setup-reference-guide.pdf"], ["Протокол судьи (scoresheet, PDF)", "https://firstinspires.blob.core.windows.net/fll/challenge/2026-27/fll-challenge-bioglow-software-scoresheet.pdf"], ["Все материалы сезона: инструкции моделей, рубрики, Challenge Updates", "https://www.firstinspires.org/resource-library/fll/challenge/challenge-and-resources"]]],
  ["Казахстан", [["FIRST Robotics Kazakhstan", "https://www.firstrobotics.kz/ru/"], ["Расписание соревнований сезона", "https://docs.google.com/spreadsheets/d/1QJbpsCGQfsV_idUxsbKhKHm1SgQgFZAqQCVM67HY6VY/htmlview#gid=0"], ["Положение сезона", "https://docs.google.com/document/d/1TV8MHEAr9Bs6SmhHWekbSw3sm-X9tSE7zwMgebt6Rq8/edit?tab=t.0"], ["Расписание регионального этапа Мангистау (PDF)", "docs/mangystau-regional-2026.pdf"]]],
  ["Программирование", [["Pybricks Code — среда в браузере", "https://code.pybricks.com"], ["Документация Pybricks", "https://docs.pybricks.com/en/stable/"], ["Наш Route Studio: маршруты и код Pybricks/SPIKE", "route-studio/index.html"]]],
  ["Ещё полезное", [["RoboJol — курс Pybricks, квест, генератор кода (ON Flow Robotics)", "https://robojol.netlify.app/ru/"], ["FLLCasts — советы по миссиям BIOGLOW", "https://fllcasts.com/competitions/first-lego-league/2026-bioglow"], ["Видео-решения миссий — канал команды 6006 Tech Warriors", "https://www.instagram.com/fll.team.6006/"]]]
];

/* ---------- карта и миссии ---------- */
const mx = x => (x / F.mat.w * 100).toFixed(2), my = y => ((F.mat.h - y) / F.mat.h * 100).toFixed(2);
function mapHtml(){
  const dockMarks = F.docks.map(d => `<button type="button" class="fm-pin dock" style="left:${mx(d.x)}%;top:${my(d.y)}%" data-mission="M13" title="${esc(L(d.ru))}: 13–15">13–15<small>${esc(L(d.ru))}</small></button>`).join("");
  const pins = MS.filter(m => !m.dock).map(m => {
    const p = m.id === "M10" ? { x: 1062, y: 748 } : m.id === "M07" ? { x: m.pos.x + 90, y: m.pos.y - 90 } : m.id === "M09" ? { x: m.pos.x + 90, y: m.pos.y - 90 } : m.pos;
    return `<button type="button" class="fm-pin${m.noEquipment ? " ne" : ""}" style="left:${mx(p.x)}%;top:${my(p.y)}%" data-mission="${m.id}" title="${esc(mName(m))}">${m.id.slice(1)}</button>`;
  }).join("");
  const extra = `<button type="button" class="fm-pin ne" style="left:${mx(757)}%;top:${my(1060)}%" data-mission="M10" title="M10">10</button>`;
  return `<div class="fmap"><img src="images/bioglow-field.jpg" alt="BIOGLOW" loading="lazy">${pins}${extra}${dockMarks}
    <span class="fm-zone l">${esc(L("левая зона запуска"))}</span><span class="fm-zone r">${esc(L("правая зона запуска"))}</span></div>
    <p class="small muted fm-note">${esc(L("Нажмите на номер — откроется разбор миссии. Жёлтые метки ⊘ — модель в конце не должна касаться оборудования. Модели 13–15 ставятся на любой из трёх доков."))}</p>`;
}
function ptsList(m){
  const sec = SCORING.find(s => s.id === m.id); if(!sec) return "";
  const p = it => it.type === "count" ? `${it.points} × ${it.max}` : it.type === "choice" ? upTo(Math.max(...it.options.map(o => o.value))) : it.voids ? "→ 0" : (it.requires ? "+" : "") + it.points;
  return `<ul class="m-pts">${sec.items.map(it => `<li><b class="mono">${esc(p(it))}</b><span>${esc(L(it.label))}</span></li>`).join("")}${sec.dockBonus ? `<li><b class="mono">+${sec.dockBonus}</b><span>${esc(L("Бонус за главную потребность дока: шахта — навес, город — фонарь, ферма — люк"))}</span></li>` : ""}</ul>`;
}
function missionCard(m){
  const hide = P.filter === "ne" ? !m.noEquipment : P.filter === "dock" ? !m.dock : false;
  return `<article class="m-card${hide ? " hid" : ""}" id="${m.id.toLowerCase()}">
    <button type="button" class="m-open" data-mission="${m.id}" aria-label="${esc(mName(m))}">
      <span class="m-zoom" style="${zoomStyle(m, 3.2)}"><i></i></span>
      <span class="m-num mono">${m.id.slice(1)}</span>
      <span class="m-tags">${m.noEquipment ? `<em>⊘</em>` : ""}${m.dock ? `<em>13–15</em>` : ""}</span>
    </button>
    <div class="m-body"><div class="m-top"><h3>${esc(mName(m))}</h3><b class="m-max mono">${esc(upTo(m.max))}</b></div>${S.lang === "en" ? "" : `<p class="muted small">${esc(m.en)}</p>`}
      ${ptsList(m)}
      <div class="m-act"><button type="button" class="btn btn-sun btn-sm" data-mission="${m.id}">${esc(t(UI.howT))}</button>${m.video ? `<button type="button" class="btn btn-ghost btn-sm" data-yt="${m.video}">▶ ${esc(t(UI.video))}</button>` : ""}</div>
    </div></article>`;
}
function zoomStyle(m, z){
  // контейнер с теми же пропорциями, что карта: точку миссии ставим в центр кадра
  const p = m.id === "M10" ? { x: 910, y: 904 } : m.pos;
  const fx = p.x / F.mat.w, fy = (F.mat.h - p.y) / F.mat.h;
  const pos = f => Math.min(100, Math.max(0, (f * z - .5) / (z - 1) * 100)).toFixed(1);
  const off = (f, pp) => ((f * z - .5) - (pp / 100) * (z - 1)) * 100 / 1; // сдвиг кольца, если кадр упёрся в край
  const px = +pos(fx), py = +pos(fy);
  return `background-size:${z * 100}% auto;background-position:${px}% ${py}%;--rx:${(50 + off(fx, px)).toFixed(1)}%;--ry:${(50 + off(fy, py)).toFixed(1)}%`;
}
function modalHtml(){
  if(P.ytOpen) return `<div class="m-modal" data-mclose><div class="m-dlg yt" role="dialog" aria-modal="true"><button type="button" class="icon-x m-x" data-mclose>✕</button><div class="yt-wrap"><iframe src="https://www.youtube-nocookie.com/embed/${esc(P.ytOpen)}?autoplay=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="small muted">${esc(L("Видео-решение команды 6006 Tech Warriors"))} · <a href="${yt(P.ytOpen)}" target="_blank" rel="noopener">YouTube ↗</a></p></div></div>`;
  const m = P.modal && byId[P.modal]; if(!m) return "";
  const i = MS.indexOf(m), prev = MS[(i + MS.length - 1) % MS.length], next = MS[(i + 1) % MS.length];
  return `<div class="m-modal" data-mclose><div class="m-dlg" role="dialog" aria-modal="true" aria-labelledby="m-t">
    <button type="button" class="icon-x m-x" data-mclose aria-label="✕">✕</button>
    <div class="m-hero" style="${zoomStyle(m, 2.6)}"><i></i><span class="m-num mono">${m.id}</span></div>
    <div class="m-in">
      <p class="mono m-k">${m.id} · ${esc(upTo(m.max))} ${esc(t(UI.pts))}${m.bags ? ` · ${esc(t(UI.bags))} ${esc(m.bags)}` : ""}</p>
      <h2 id="m-t">${esc(mName(m))}</h2>${S.lang === "en" ? "" : `<p class="muted">${esc(m.en)}</p>`}
      <p>${esc(L(m.about))}</p>
      <h3>${esc(t(UI.rulesT))}</h3>${ptsList(m)}
      ${m.noEquipment ? `<p class="m-warn">${esc(t(UI.noEqNote))}</p>` : ""}${m.dock ? `<p class="m-warn info">${esc(t(UI.dockNote))}</p>` : ""}
      ${m.judge ? `<p class="small"><b>${esc(t(UI.judgeT))}:</b> ${esc(L(m.judge))}</p>` : ""}
      <h3>${esc(t(UI.howT))}</h3><ol class="m-tips">${(m.tips || []).map(x => `<li>${esc(L(x))}</li>`).join("")}</ol>
      <div class="m-act">${m.video ? `<button type="button" class="btn btn-sun btn-sm" data-yt="${m.video}">▶ ${esc(t(UI.video))}</button>` : ""}<a class="btn btn-ghost btn-sm" href="route-studio/index.html?mission=${m.id}" target="_blank" rel="noopener">${esc(t(UI.inStudio))} ↗</a><button type="button" class="btn btn-ghost btn-sm" data-tocalc="${m.id}">${esc(t(UI.toCalc))}</button></div>
      <div class="m-nav"><button type="button" class="linkbtn" data-mission="${prev.id}">← ${prev.id} ${esc(mName(prev))}</button><button type="button" class="linkbtn" data-mission="${next.id}">${next.id} ${esc(mName(next))} →</button></div>
    </div></div></div>`;
}
function setModal(){
  let box = document.getElementById("m-layer"); if(!box){ box = document.createElement("div"); box.id = "m-layer"; document.body.appendChild(box); }
  box.innerHTML = modalHtml();
  document.documentElement.classList.toggle("m-lock", !!(P.modal || P.ytOpen));
}

/* ---------- страница ---------- */
function sec(id, title, lead, body, cls){
  return `<section class="band${cls ? " " + cls : ""}" id="${id}"><div class="wrap"><header class="fl-h rv"><span class="mono">${esc(t(UI.nav[id]))}</span><h2>${esc(L(title))}</h2>${lead ? `<p class="muted">${L(lead)}</p>` : ""}</header>${body}</div></section>`;
}
function paint(){
  const D = ET.D();
  document.title = t(UI.title) + " · " + D.brand.name;
  const evs = (D.season && D.season.events) || [];
  document.getElementById("app").innerHTML = `
  ${ET.header([["index.html#studio", "Route Studio"], ["index.html#season", t(D.season.title)], ["shop.html", t(D.shop.title)]])}
  <main class="sub fll">
    <section class="band deep sub-hero fl-hero"><div class="wrap">
      <a class="crumb mono" href="index.html">← ${esc(D.brand.name)}</a>
      <h1>${esc(t(UI.title))}</h1><p class="lead">${esc(t(UI.lead))}</p>
      <div class="fl-stats"><div><b>2:30</b><span>${esc(L("матч"))}</span></div><div><b>15</b><span>${esc(L("миссий"))}</span></div><div><b>${MAX}</b><span>${esc(L("максимум очков"))}</span></div><div><b>4 × 25%</b><span>${esc(L("области судейства"))}</span></div></div>
    </div></section>
    <nav class="fl-nav" aria-label="${esc(t(UI.title))}"><div class="wrap">${Object.keys(UI.nav).map(k => `<a href="#${k}">${esc(t(UI.nav[k]))}</a>`).join("")}</div></nav>

    ${sec("about", "Что такое FIRST LEGO League Challenge", "", `<div class="fl-about rv">
      <div><p>${L(`Командное соревнование для школьников 9–16 лет. За сезон команда строит и программирует робота LEGO SPIKE Prime для миссий на поле и придумывает инновационный проект по теме сезона. Тема 2026–27 — <b>BIOGLOW</b>: биоразнообразие и экосистемы.`)}</p>
        <p>${L(`На соревновании четыре равные части оценки: игра роботов, дизайн робота, инновационный проект и основные ценности.`)}</p></div>
      <ol class="fl-season">${evs.map(e => `<li${ET.eventEnd(e) < Date.now() ? ` class="done"` : ""}><span class="mono">${esc(ET.fmtDate(e))}</span><b>${esc(t(e.name))}</b><small class="muted">${esc(t(e.place))}</small></li>`).join("")}</ol>
    </div>`)}

    ${sec("map", "Карта поля BIOGLOW", "Стол 2362 × 1143 мм, мат 2019 × 1143 мм. Дом — две зоны запуска в ближних углах.", mapHtml(), "alt")}

    ${sec("missions", "15 миссий", "Правила, очки, советы и видео-решение для каждой миссии.", `
      <div class="seg rv" role="group">${[["all", UI.all], ["ne", UI.noEq], ["dock", UI.docks]].map(([k, l]) => `<button type="button" data-mf="${k}" aria-pressed="${P.filter === k}">${esc(t(l))}</button>`).join("")}</div>
      <div class="m-grid">${MS.map(missionCard).join("")}</div>`)}

    ${sec("calc", "Калькулятор очков", `Как в протоколе судьи, максимум ${MAX}. Результаты тренировок сохраняются на этом устройстве.`, calcHtml(), "alt")}

    ${sec("timer", "Таймер матча 2:30", "Запускайте вместе с роботом и отмечайте каждое возвращение домой — так видно, сколько длится каждый заезд.", timerHtml(), "deep")}

    ${sec("rules", "Правила коротко", "Своими словами. В спорной ситуации действуют только официальные правила и решение главного судьи.", `<div class="rules">${RULES.map(([n, h, list]) => `<details class="rv"><summary><span class="mono">${n}</span><b>${esc(L(h))}</b></summary><ul>${list.map(x => `<li>${esc(L(x))}</li>`).join("")}</ul></details>`).join("")}
      <div class="tokens rv"><b>${esc(L("Жетоны точности"))}</b><p class="small muted">${esc(L("Матч начинается с 6 жетонов. Каждое касание робота вне дома — минус один."))}</p><table><tr><th>${esc(L("Осталось"))}</th>${TOKENS.map(([n]) => `<td>${n}</td>`).join("")}</tr><tr><th>${esc(L("Очков"))}</th>${TOKENS.map(([, p]) => `<td>${p}</td>`).join("")}</tr></table></div></div>`)}

    ${sec("judging", "Судейство", "Четыре области по 25%. Судьи ставят уровень 1–4 по рубрикам: 1 — начинающий, 2 — развивающийся, 3 — соответствует, 4 — превосходит (нужно объяснить, почему).", `
      <div class="jgrid">${JUDGE.map(([ru, en, x]) => `<article class="jcard rv"><span class="mono">25%</span><h3>${esc(S.lang === "en" ? en : L(ru))}</h3>${S.lang === "en" ? "" : `<small class="muted">${esc(en)}</small>`}<p>${esc(L(x))}</p></article>`).join("")}</div>
      <p class="small">${L(`Пример инновационного проекта — наш <a href="index.html#project">Aquajenix</a>: <a href="aquajenix/robot.html">3D-модель, схемы и документация</a>.`)}</p>
      ${talkHtml()}`, "alt")}

    ${sec("prep", "Подготовка к соревнованию", "", prepHtml())}

    ${sec("videos", "Видео и туториалы", "Решения каждой миссии одним роботом SPIKE Prime Advanced Driving Base от команды 6006 Tech Warriors. Смотрите идеи насадок — но собирайте своё.", `
      <div class="vgrid">${[{ id: F.allVideo, ru: L("Обзор: 13 миссий одним роботом"), m: "ALL" }].concat(MS.filter(m => m.video && m.video !== F.allVideo).map(m => ({ id: m.video, ru: mName(m), m: m.id }))).map(v => `<button type="button" class="vcard rv" data-yt="${v.id}"><span class="vthumb"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy"><i>▶</i></span><span class="mono">${esc(v.m)}</span><b>${esc(v.ru)}</b></button>`).join("")}</div>`, "alt")}

    ${sec("res", "Ресурсы", "Официальные документы, расписание и полезные инструменты.", `<div class="rgrid">${RES.map(([h, list]) => `<div class="rcol rv"><h3>${esc(L(h))}</h3><ul>${list.map(([n, u]) => `<li><a href="${esc(u)}"${/^https?:/.test(u) ? ` target="_blank" rel="noopener"` : ""}>${esc(L(n))}${/^https?:/.test(u) ? " ↗" : ""}</a></li>`).join("")}</ul></div>`).join("")}</div>`)}
  </main>
  ${ET.footer()}`;
  ET.painted();
  tmDraw();
  setModal();
  if(!P.hashDone){ P.hashDone = true; const h = location.hash.slice(1); if(/^m\d\d$/.test(h)){ P.modal = h.toUpperCase(); setModal(); const n = document.getElementById(h); if(n) n.scrollIntoView({ block: "center" }); } else if(h){ const n = document.getElementById(h); if(n) n.scrollIntoView(); } }
}

/* ---------- события ---------- */
document.addEventListener("click", e => {
  const q = s => e.target.closest && e.target.closest(s);
  let b;
  if((b = q("[data-yt]"))){ P.ytOpen = b.dataset.yt; setModal(); return; }
  if((b = q("[data-mission]"))){ P.ytOpen = null; P.modal = b.dataset.mission; history.replaceState(null, "", "#" + P.modal.toLowerCase()); setModal(); return; }
  if((b = q("[data-mclose]")) && (e.target === b || b.classList.contains("icon-x"))){ if(P.ytOpen && P.modal){ P.ytOpen = null; } else { P.ytOpen = null; P.modal = null; history.replaceState(null, "", location.pathname + location.search); } setModal(); return; }
  if((b = q("[data-tocalc]"))){ const id = b.dataset.tocalc; P.modal = null; setModal(); const n = document.getElementById("cs-" + id); if(n){ n.scrollIntoView({ block: "center", behavior: "smooth" }); n.classList.add("hl"); setTimeout(() => n.classList.remove("hl"), 1600); } return; }
  if((b = q("[data-mf]"))){ P.filter = b.dataset.mf; document.querySelectorAll("[data-mf]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); document.querySelectorAll(".m-card").forEach(c => { const m = byId[c.id.toUpperCase()]; c.classList.toggle("hid", P.filter === "ne" ? !m.noEquipment : P.filter === "dock" ? !m.dock : false); }); return; }
  if((b = q("[data-cv]"))){ const raw = b.dataset.val; CV[b.dataset.cv] = raw === "true" ? true : raw === "false" ? false : /^\d+$/.test(raw) ? +raw : raw; calcRefresh(); return; }
  if((b = q("[data-calc]"))){
    const a = b.dataset.calc;
    if(a === "reset"){ CV = calcDefaults(); calcRefresh(); }
    if(a === "save"){ const name = (document.getElementById("calc-name").value || "").trim() || `${t(UI.run)} ${LS.get("et_fll_hist", []).length + 1}`; const h = LS.get("et_fll_hist", []); h.unshift({ name, total: total(CV), at: Date.now() }); LS.set("et_fll_hist", h.slice(0, 30)); rerenderCalc(); }
    if(a === "clear"){ LS.set("et_fll_hist", []); rerenderCalc(); }
    if(a === "copy"){ const lines = SCORING.map(s => `${s.id.startsWith("M") ? s.id + " " + mName(byId[s.id]) : L(s.title)}: ${secScore(s, CV)}`); const txt = `EightTeens · BIOGLOW · ${total(CV)} / ${MAX}\n` + lines.join("\n"); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { b.textContent = t(UI.copied); setTimeout(() => b.textContent = t(UI.copy), 1500); }).catch(() => {}); }
    return;
  }
  if((b = q("[data-tm]")) && b.tagName === "BUTTON"){ const a = b.dataset.tm; if(a === "go") tmToggle(); if(a === "lap") tmLap(); if(a === "reset") tmReset(); if(a === "full"){ const n = document.getElementById("tm"); if(document.fullscreenElement) document.exitFullscreen(); else if(n.requestFullscreen) n.requestFullscreen(); } return; }
  if((b = q("[data-talk]"))){ TT.on = !TT.on; b.textContent = t(TT.on ? UI.stop : UI.practice); if(TT.on){ TT.t0 = performance.now(); talkTick(); } else { cancelAnimationFrame(TT.raf); document.querySelectorAll(".talk-row").forEach(r => r.classList.remove("now")); } return; }
  if((b = q("[data-packdel]"))){ PK.items.splice(+b.dataset.packdel, 1); savePK(); rerenderPrep(); return; }
  if(q("[data-packreset]")){ PK.items.forEach(i => i.ok = false); savePK(); rerenderPrep(); return; }
});
document.addEventListener("change", e => {
  const x = e.target;
  if(x.dataset.tm === "snd"){ TM.sound = x.checked; LS.set("et_fll_snd", TM.sound); }
  if(x.dataset.tm === "cd"){ TM.cd = x.checked; LS.set("et_fll_cd", TM.cd); }
  if(x.dataset.pack != null){ PK.items[+x.dataset.pack].ok = x.checked; savePK(); const n = document.getElementById("pack-n"); if(n) n.textContent = `${PK.items.filter(i => i.ok).length} / ${PK.items.length} ${t(UI.packed)}`; }
  if(x.dataset.plan != null){ PK.plan[x.dataset.plan] = x.checked; savePK(); }
});
document.addEventListener("input", e => {
  const x = e.target, row = x.closest && x.closest("[data-ti]"); if(!row || !x.dataset.tf) return;
  const s = TALK[+row.dataset.ti]; s[x.dataset.tf] = x.dataset.tf === "sec" ? Math.max(0, +x.value || 0) : x.value; LS.set(TKEY, TALK);
  const sum = TALK.reduce((a, s) => a + (+s.sec || 0), 0), el = document.getElementById("talk-sum"); el.textContent = `${fmt(sum * 1000)} / 5:00`; el.className = "mono " + (sum > 300 ? "bad" : "ok");
});
document.addEventListener("submit", e => {
  if(!e.target.matches("[data-packadd]")) return; e.preventDefault();
  const v = (e.target.x.value || "").trim(); if(!v) return; PK.items.push({ x: v, ok: false }); savePK(); rerenderPrep();
});
document.addEventListener("keydown", e => {
  if(e.key === "Escape" && (P.modal || P.ytOpen)){ P.ytOpen = null; P.modal = null; setModal(); return; }
  if(/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(document.activeElement && document.activeElement.tagName)) return;
  const tm = document.getElementById("tm"); if(!tm) return;
  const r = tm.getBoundingClientRect(), vis = r.bottom > 0 && r.top < innerHeight;
  if(!vis && !document.fullscreenElement) return;
  if(e.code === "Space"){ e.preventDefault(); tmToggle(); }
  if(e.key === "Enter"){ e.preventDefault(); tmLap(); }
});
function rerenderCalc(){ const n = document.querySelector("#calc .calc"); if(n){ n.outerHTML = calcHtml(); } }
function rerenderPrep(){ const n = document.querySelector("#prep .prep"); if(n){ n.outerHTML = prepHtml(); } }

ET.mount(paint);
paint();
ET.load().then(paint);
})();

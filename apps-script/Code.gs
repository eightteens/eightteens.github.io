/**
 * EightTeens — бэкенд сайта на Google Apps Script.
 * Хранит: содержимое сайта (файл content.json в Google Drive), отзывы и сообщения (листы таблицы),
 * загруженные фото (та же папка в Drive). Инструкция по установке — в README.md.
 *
 * Свойства скрипта (Project Settings → Script properties):
 *   ADMIN_PASSWORD — пароль для входа в редактор на сайте (обязательно)
 *   NOTIFY_EMAIL   — куда присылать уведомления о новых сообщениях и отзывах (необязательно)
 *   GEMINI_API_KEY — ключ Google AI Studio для «LEGO-модели по фото» в Route Studio (необязательно)
 *   GEMINI_MODEL   — модель Gemini, по умолчанию gemini-3.8-flash
 *   LEGO_DAILY_LIMIT — сколько генераций по фото в день на всех (по умолчанию 40)
 *   SECRET, FOLDER_ID — создаются автоматически функцией setup()
 */

const SHEET_REVIEWS = 'Reviews';
const SHEET_MESSAGES = 'Messages';
const SHEET_ORDERS = 'Orders';
const ORDER_HEAD = ['id', 'at', 'name', 'email', 'phone', 'items', 'total', 'status', 'lang', 'comment'];
const TOKEN_HOURS = 12;

/* ---------- запуск один раз вручную ---------- */
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (!props.getProperty('FOLDER_ID')) {
    const folder = DriveApp.createFolder('EightTeens site');
    props.setProperty('FOLDER_ID', folder.getId());
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheet_(ss, SHEET_REVIEWS, ['id', 'at', 'name', 'role', 'rating', 'text', 'approved']);
  ensureSheet_(ss, SHEET_MESSAGES, ['id', 'at', 'name', 'email', 'topic', 'text', 'lang']);
  ensureSheet_(ss, SHEET_ORDERS, ORDER_HEAD);
  privateFolder_();
  if (!props.getProperty('ADMIN_PASSWORD')) Logger.log('Добавьте свойство ADMIN_PASSWORD в настройках проекта!');
  Logger.log('Готово. Папка: https://drive.google.com/drive/folders/' + props.getProperty('FOLDER_ID'));
}

function ensureSheet_(ss, name, header) {
  ss = ss || SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) { sh.appendRow(header); sh.setFrozenRows(1); }
  return sh;
}

/* ---------- HTTP ---------- */
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'content';
  if (action === 'leaderboard') return json_(leaderboard_(e.parameter.id));
  if (action !== 'content') return json_({ ok: false, error: 'unknown' });
  return json_({ ok: true, content: readContent_(), reviews: listReviews_(true) });
}

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad_json' }); }
  try {
    switch (req.action) {
      case 'review': return json_(addReview_(req));
      case 'message': return json_(addMessage_(req));
      case 'lego': return json_(legoFromPhotos_(req));
      case 'order': return json_(order_(req));
      case 'login': return json_(login_(req.password));
    }
    if (!checkToken_(req.token)) return json_({ ok: false, error: 'auth' });
    switch (req.action) {
      case 'save': return json_(saveContent_(req.content));
      case 'upload': return json_(upload_(req));
      case 'inbox': return json_({ ok: true, reviews: listReviews_(false), messages: listMessages_(), orders: listOrders_() });
      case 'file': return json_(privateFile_(req));
      case 'fulfil': return json_(fulfil_(req.id));
      case 'deleteOrder': return json_(deleteRow_(SHEET_ORDERS, req.id));
      case 'setReview': return json_(setReview_(req.id, !!req.approved));
      case 'deleteReview': return json_(deleteRow_(SHEET_REVIEWS, req.id));
      case 'deleteMessage': return json_(deleteRow_(SHEET_MESSAGES, req.id));
    }
    return json_({ ok: false, error: 'unknown' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- auth ---------- */
function login_(password) {
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('login_fails') || 0);
  if (fails >= 8) return { ok: false, error: 'locked' };
  const real = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  if (!real || String(password || '') !== real) {
    cache.put('login_fails', String(fails + 1), 600);
    Utilities.sleep(800);
    return { ok: false, error: 'wrong' };
  }
  const exp = String(Date.now() + TOKEN_HOURS * 3600 * 1000);
  return { ok: true, token: exp + '.' + sign_(exp) };
}

function sign_(text) {
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  const raw = Utilities.computeHmacSha256Signature(text, secret);
  return raw.map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

function checkToken_(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return false;
  if (Number(parts[0]) < Date.now()) return false;
  return sign_(parts[0]) === parts[1];
}

/* ---------- content ---------- */
function folder_() {
  return DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER_ID'));
}

function contentFile_() {
  const it = folder_().getFilesByName('content.json');
  return it.hasNext() ? it.next() : null;
}

function readContent_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('content');
  if (cached) return JSON.parse(cached);
  const f = contentFile_();
  if (!f) return null;
  const txt = f.getBlob().getDataAsString('UTF-8');
  if (txt.length < 95000) cache.put('content', txt, 600);
  return JSON.parse(txt);
}

function saveContent_(content) {
  if (!content || typeof content !== 'object' || !content.brand) return { ok: false, error: 'bad_content' };
  const txt = JSON.stringify(content);
  if (txt.length > 2000000) return { ok: false, error: 'too_big' };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const f = contentFile_();
    if (f) f.setContent(txt); else folder_().createFile('content.json', txt, 'application/json');
    CacheService.getScriptCache().remove('content');
  } finally { lock.releaseLock(); }
  return { ok: true };
}

function upload_(req) {
  if (!req.data || String(req.data).length > 30000000) return { ok: false, error: 'too_big' };
  const name = String(req.name || 'file').replace(/[^\w.\-]+/g, '_').slice(0, 80);
  // закрытый файл (оригинал документации, файлы магазина): лежит в папке private, никому не открыт
  if (req.private) {
    const mime = String(req.mime || 'application/octet-stream').slice(0, 100);
    const f = privateFolder_().createFile(Utilities.newBlob(Utilities.base64Decode(req.data), mime, name));
    return { ok: true, id: f.getId(), name: name, size: f.getSize() };
  }
  // открытый PDF (например, расписание этапа): показывается на сайте через просмотрщик Google Drive
  if (req.mime === 'application/pdf') {
    const f = folder_().createFile(Utilities.newBlob(Utilities.base64Decode(req.data), 'application/pdf', Date.now() + '_' + name));
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const id = f.getId();
    return { ok: true, id: id, name: name, url: 'https://drive.google.com/file/d/' + id + '/preview', view: 'https://drive.google.com/file/d/' + id + '/view' };
  }
  if (String(req.data).length > 8000000) return { ok: false, error: 'too_big' };
  const mime = /^image\/(jpeg|png|webp|gif)$/.test(req.mime) ? req.mime : 'image/jpeg';
  const blob = Utilities.newBlob(Utilities.base64Decode(req.data), mime, Date.now() + '_' + name);
  const file = folder_().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, url: 'https://lh3.googleusercontent.com/d/' + file.getId() };
}

/* ---------- закрытые файлы ---------- */
function privateFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PRIVATE_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (err) {} }
  const f = folder_().createFolder('private (не открывать доступ)');
  props.setProperty('PRIVATE_FOLDER_ID', f.getId());
  return f;
}

// файл отдаётся только если он лежит в папке private — по чужому id ничего не прочитать
function privateBlob_(id) {
  if (!id) return null;
  const f = DriveApp.getFileById(String(id));
  const pid = privateFolder_().getId();
  const parents = f.getParents();
  while (parents.hasNext()) if (parents.next().getId() === pid) return f;
  return null;
}

function productsOf_(content) {
  return (content && content.shop && Array.isArray(content.shop.products)) ? content.shop.products : [];
}

// скачивание для команды: оригинал документации или файл товара
function privateFile_(req) {
  const content = readContent_() || {};
  let fid = '';
  if (req.key === 'doc') fid = content.project && content.project.docOriginal && content.project.docOriginal.id;
  else if (req.key === 'product') {
    const p = productsOf_(content).filter(function (x) { return x.id === req.id; })[0];
    fid = p && p.file && p.file.id;
  }
  const f = fid ? privateBlob_(fid) : null;
  if (!f) return { ok: false, error: 'not_found' };
  const b = f.getBlob();
  return { ok: true, name: f.getName(), mime: b.getContentType(), data: Utilities.base64Encode(b.getBytes()) };
}

/* ---------- магазин ---------- */
function order_(req) {
  const name = clean_(req.name, 80), email = clean_(req.email, 120), phone = clean_(req.phone, 40), comment = clean_(req.comment, 600);
  if (name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: 'invalid' };
  const content = readContent_() || {};
  const shop = content.shop || {};
  const all = productsOf_(content);
  // цены берём из сохранённого каталога, а не из браузера покупателя
  const items = [];
  (Array.isArray(req.items) ? req.items : []).slice(0, 30).forEach(function (it) {
    const p = all.filter(function (x) { return x.id === it.id && !x.hidden; })[0];
    const qty = Math.max(1, Math.min(20, Math.round(Number(it.qty) || 1)));
    if (p) items.push({ id: p.id, name: tx_(p.name, req.lang), price: Number(p.price) || 0, qty: p.digital ? 1 : qty, digital: !!p.digital });
  });
  if (!items.length) return { ok: false, error: 'empty' };
  if (!throttle_('order', 15)) return { ok: false, error: 'busy' };
  const total = items.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
  const id = 'ET-' + Utilities.formatDate(new Date(), 'Asia/Aqtau', 'MMdd') + '-' + Utilities.getUuid().slice(0, 4).toUpperCase();
  const sh = ensureSheet_(SpreadsheetApp.getActiveSpreadsheet(), SHEET_ORDERS, ORDER_HEAD);
  sh.appendRow([id, new Date().toISOString(), cell_(name), cell_(email), cell_(phone), JSON.stringify(items), total, 'new', clean_(req.lang, 4), cell_(comment)]);
  const cur = shop.currency || '₸';
  const lines = items.map(function (i) { return '• ' + i.name + (i.qty > 1 ? ' × ' + i.qty : '') + ' — ' + (i.price ? i.price * i.qty + ' ' + cur : 'бесплатно'); }).join('\n');
  const pay = shop.payUrl ? payLink_(shop.payUrl, id) : '';
  const howTo = tx_(shop.payNote, req.lang);
  try {
    MailApp.sendEmail({
      to: email, name: (content.brand && content.brand.name) || 'EightTeens',
      subject: 'Заказ ' + id + ' · EightTeens',
      body: 'Здравствуйте, ' + name + '!\n\nМы получили ваш заказ ' + id + ':\n' + lines + '\n\nИтого: ' + total + ' ' + cur + '\n\n' +
        (total > 0 ? (pay ? 'Оплатить картой: ' + pay + '\n\n' : '') + (howTo ? howTo + '\n\n' : '') + 'Файлы придут на этот адрес после подтверждения оплаты.' : 'Файлы придут отдельным письмом.') +
        '\n\nКоманда EightTeens'
    });
  } catch (err) {}
  // бесплатные товары отправляем сразу
  if (total === 0) { SpreadsheetApp.flush(); try { fulfil_(id); } catch (err) {} }
  notify_('Новый заказ ' + id + ' · ' + total + ' ' + cur, name + ' <' + email + '>' + (phone ? ', ' + phone : '') + '\n\n' + lines + (comment ? '\n\nКомментарий: ' + comment : '') + '\n\nОтправить файлы: редактор сайта → «Входящие».', email);
  return { ok: true, id: id, total: total, payUrl: total > 0 ? pay : '' };
}

function payLink_(url, id) {
  return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'client_reference_id=' + encodeURIComponent(id);
}

function tx_(v, lang) {
  if (v && typeof v === 'object') return v[lang] || v.ru || v.en || v.kk || '';
  return String(v || '');
}

function listOrders_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_ORDERS);
  if (!sh) return [];
  return rows_(SHEET_ORDERS).map(function (o) {
    try { o.items = JSON.parse(o.items); } catch (err) { o.items = []; }
    o.name = String(o.name).replace(/^'/, ''); o.email = String(o.email).replace(/^'/, '');
    return strip_(o);
  }).reverse();
}

// после подтверждения оплаты: письмо покупателю с файлами товаров
function fulfil_(id) {
  const o = rows_(SHEET_ORDERS).filter(function (x) { return String(x.id) === String(id); })[0];
  if (!o) return { ok: false, error: 'not_found' };
  let items = []; try { items = JSON.parse(o.items); } catch (err) {}
  const content = readContent_() || {};
  const all = productsOf_(content);
  const blobs = [], missing = [];
  items.forEach(function (i) {
    const p = all.filter(function (x) { return x.id === i.id; })[0];
    if (!p || !p.digital) return;
    const f = p.file && p.file.id ? privateBlob_(p.file.id) : null;
    if (f) blobs.push(f.getBlob()); else missing.push(i.name);
  });
  if (missing.length) return { ok: false, error: 'no_file', detail: missing.join(', ') };
  const email = String(o.email).replace(/^'/, '');
  MailApp.sendEmail({
    to: email, name: (content.brand && content.brand.name) || 'EightTeens',
    subject: 'Ваш заказ ' + o.id + ' · EightTeens',
    body: 'Спасибо за покупку!\n\n' + (blobs.length ? 'Файлы во вложении.' : 'Заказ подтверждён, мы свяжемся с вами по поводу получения.') + '\n\nКоманда EightTeens',
    attachments: blobs
  });
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_ORDERS).getRange(o._row, 8).setValue('sent');
  return { ok: true, files: blobs.length };
}

/* ---------- reviews & messages ---------- */
function throttle_(key, max) {
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get(key) || 0);
  if (n >= max) return false;
  cache.put(key, String(n + 1), 600);
  return true;
}

function clean_(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max); }
// не даём формулам выполниться в таблице
function cell_(v) { return /^[=+\-@]/.test(v) ? "'" + v : v; }

function addReview_(r) {
  const name = clean_(r.name, 80), text = clean_(r.text, 1200);
  if (name.length < 2 || text.length < 12) return { ok: false, error: 'invalid' };
  if (!throttle_('rv', 20)) return { ok: false, error: 'busy' };
  const rating = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5)));
  const role = ['expert', 'judge', 'team', 'parent'].indexOf(r.role) >= 0 ? r.role : 'parent';
  const id = Utilities.getUuid().slice(0, 8);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_REVIEWS);
  sh.appendRow([id, new Date().toISOString(), cell_(name), role, rating, cell_(text), false]);
  notify_('Новый отзыв на сайте EightTeens', name + ' (' + rating + '★):\n\n' + text + '\n\nОпубликовать можно в редакторе сайта → «Входящие».');
  return { ok: true };
}

function addMessage_(m) {
  const name = clean_(m.name, 80), email = clean_(m.email, 120), text = clean_(m.text, 2000);
  if (name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || text.length < 12) return { ok: false, error: 'invalid' };
  if (!throttle_('msg', 20)) return { ok: false, error: 'busy' };
  const topic = ['sponsor', 'expert', 'scrimmage', 'other'].indexOf(m.topic) >= 0 ? m.topic : 'other';
  const id = Utilities.getUuid().slice(0, 8);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_MESSAGES);
  sh.appendRow([id, new Date().toISOString(), cell_(name), cell_(email), topic, cell_(text), clean_(m.lang, 4)]);
  notify_('Сообщение с сайта EightTeens: ' + topic, name + ' <' + email + '>\n\n' + text, email);
  return { ok: true };
}

function notify_(subject, body, replyTo) {
  const to = PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAIL');
  if (!to) return;
  try { MailApp.sendEmail({ to: to, subject: subject, body: body, replyTo: replyTo || undefined }); } catch (err) {}
}

function rows_(sheetName) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  const v = sh.getDataRange().getValues();
  const head = v.shift() || [];
  return v.map(function (row, i) {
    const o = { _row: i + 2 };
    head.forEach(function (h, k) { o[h] = row[k] instanceof Date ? row[k].toISOString() : row[k]; });
    return o;
  });
}

function strip_(o) { delete o._row; return o; }

function listReviews_(onlyApproved) {
  return rows_(SHEET_REVIEWS)
    .filter(function (r) { return !onlyApproved || r.approved === true || r.approved === 'TRUE'; })
    .map(function (r) { r.approved = r.approved === true || r.approved === 'TRUE'; r.text = String(r.text).replace(/^'/, ''); r.name = String(r.name).replace(/^'/, ''); return strip_(r); })
    .reverse();
}

function listMessages_() {
  return rows_(SHEET_MESSAGES).map(strip_).reverse();
}

function setReview_(id, approved) {
  const r = rows_(SHEET_REVIEWS).filter(function (x) { return String(x.id) === String(id); })[0];
  if (!r) return { ok: false, error: 'not_found' };
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_REVIEWS).getRange(r._row, 7).setValue(approved);
  return { ok: true };
}

function deleteRow_(sheetName, id) {
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const r = rows_(sheetName).filter(function (x) { return String(x.id) === String(id); })[0];
    if (!r) return { ok: false, error: 'not_found' };
    SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName).deleteRow(r._row);
  } finally { lock.releaseLock(); }
  return { ok: true };
}

/* ---------- LEGO-модель робота по фото (Route Studio) ---------- */
const LEGO_KINDS = ['brick', 'plate', 'beam', 'frame', 'panel', 'hub', 'motor', 'wheel', 'sensor', 'gear', 'axle', 'caster'];
const LEGO_COLORS = ['white', 'black', 'lightGrey', 'darkGrey', 'red', 'yellow', 'orange', 'blue', 'azure', 'green', 'lime', 'magenta', 'tan', 'brown', 'lavender', 'transClear'];

const LEGO_PROMPT = [
  'You are a LEGO robotics expert. The photos show one FIRST LEGO League robot (usually LEGO Education SPIKE Prime or EV3) from different angles.',
  'Rebuild it as a simplified 3D model made of LEGO elements so a route planner can show it on the competition table.',
  'Coordinate system, millimetres: origin = centre of the driving-wheel axle at floor level; +X = forward (the side with attachments / where the robot drives), +Y = up, +Z = robot left.',
  'LEGO units: 1 stud = 8 mm, brick height 9.6 mm, plate 3.2 mm, Technic beam 7.4 mm thick. SPIKE Prime hub is 88 x 32 x 56 mm (kind "hub"), large motor about 64 x 28 x 22 mm (kind "motor"), colour sensor 24 x 22 x 24 (kind "sensor").',
  'Estimate real sizes from known parts (wheels, hub, beams). Use 15 to 80 parts: chassis beams and frames, plates, hub, motors, wheels (size = [diameter, diameter, tyre width]), sensors, attachments, caster ball if there is one.',
  'Each part: kind, color (one of the allowed names), size [x, y, z] in mm (axis-aligned before yaw), pos [x, y, z] = centre of the part in mm, yaw in degrees around +Y, studs true if the top has visible studs.',
  'Also give overall length (X), width (Z), height (Y) in mm, wheelDiameter, axleTrack (distance between tyre centres), pivotOffset (mm the axle is ahead of the bounding-box centre, negative if behind).',
  'Write "name" and "notes" in Russian; notes: one or two sentences about what you were unsure of. Do not invent parts that are not visible; keep the model symmetric only when the photos show it is.'
].join('\n');

function legoSchema_() {
  const v3 = { type: 'ARRAY', items: { type: 'NUMBER' }, minItems: 3, maxItems: 3 };
  return {
    type: 'OBJECT',
    properties: {
      name: { type: 'STRING' }, notes: { type: 'STRING' },
      length: { type: 'NUMBER' }, width: { type: 'NUMBER' }, height: { type: 'NUMBER' },
      wheelDiameter: { type: 'NUMBER' }, axleTrack: { type: 'NUMBER' }, pivotOffset: { type: 'NUMBER' },
      parts: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
        kind: { type: 'STRING', enum: LEGO_KINDS }, color: { type: 'STRING', enum: LEGO_COLORS },
        size: v3, pos: v3, yaw: { type: 'NUMBER' }, studs: { type: 'BOOLEAN' }
      }, required: ['kind', 'color', 'size', 'pos'] } }
    },
    required: ['name', 'length', 'width', 'height', 'wheelDiameter', 'axleTrack', 'parts']
  };
}

function legoFromPhotos_(req) {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('GEMINI_API_KEY');
  if (!key) return { ok: false, error: 'no_key' };
  const images = Array.isArray(req.images) ? req.images.slice(0, 3) : [];
  if (!images.length) return { ok: false, error: 'invalid' };
  if (images.some(function (im) { return !im || typeof im.data !== 'string' || im.data.length > 2500000; })) return { ok: false, error: 'too_big' };
  if (!throttle_('lego', 8)) return { ok: false, error: 'busy' };
  // дневной лимит на всех, чтобы бесплатный ключ не кончился
  const day = Utilities.formatDate(new Date(), 'Asia/Aqtau', 'yyyy-MM-dd');
  const limit = Number(props.getProperty('LEGO_DAILY_LIMIT') || 40);
  const used = Number(props.getProperty('lego_' + day) || 0);
  if (used >= limit) return { ok: false, error: 'limit' };
  props.setProperty('lego_' + day, String(used + 1));

  const parts = [{ text: LEGO_PROMPT + (req.hint ? '\nTeam hint: ' + clean_(req.hint, 300) : '') }];
  images.forEach(function (im) { parts.push({ inline_data: { mime_type: /^image\/(jpeg|png|webp)$/.test(im.mime) ? im.mime : 'image/jpeg', data: im.data } }); });
  const model = props.getProperty('GEMINI_MODEL') || 'gemini-3.8-flash';
  const res = gemini_(model, key, { contents: [{ role: 'user', parts: parts }], generationConfig: { responseMimeType: 'application/json', responseSchema: legoSchema_(), temperature: 0.2 } });
  if (res.getResponseCode() !== 200) return { ok: false, error: 'ai', detail: res.getContentText().slice(0, 300) };
  try {
    const j = JSON.parse(res.getContentText());
    const text = j.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
    return { ok: true, spec: JSON.parse(text) };
  } catch (err) {
    return { ok: false, error: 'ai' };
  }
}

/* Запрос к Gemini с повтором при перегрузке (429/500/503) */
function gemini_(model, key, body) {
  let res;
  for (let i = 0; i < 3; i++) {
    res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { 'x-goog-api-key': key }, payload: JSON.stringify(body)
    });
    if ([429, 500, 503].indexOf(res.getResponseCode()) < 0) break;
    Utilities.sleep(2000 * (i + 1));
  }
  return res;
}

/* Проверка ключа Gemini: выберите testGemini в редакторе и нажмите Run, результат — в журнале выполнения. */
function testGemini() {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('GEMINI_API_KEY');
  if (!key) { Logger.log('Нет свойства GEMINI_API_KEY'); return; }
  const model = props.getProperty('GEMINI_MODEL') || 'gemini-3.8-flash';
  const res = gemini_(model, key, { contents: [{ role: 'user', parts: [{ text: 'Ответь одним словом: работает?' }] }] });
  Logger.log('HTTP ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 400));
}

// Таблица очков FIRST Event Hub: сайт не может читать её напрямую (CORS), поэтому забираем здесь.
// Кэш 30 секунд — сколько бы людей ни открыли сайт, FIRST получает не больше 2 запросов в минуту.
function leaderboard_(id) {
  if (!/^[0-9a-f-]{36}$/.test(String(id || ''))) return { ok: false, error: 'bad_id' };
  const cache = CacheService.getScriptCache(), key = 'lb_' + id, hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  const res = UrlFetchApp.fetch('https://api.eventhub.firstinspires.org/api/leaderboard/' + id + '/rankings', { muteHttpExceptions: true, headers: { Accept: 'application/json' } });
  if (res.getResponseCode() !== 200) return { ok: false, error: 'first_' + res.getResponseCode() };
  const rows = (JSON.parse(res.getContentText()).data || []).map(function (d) {
    const a = d.attributes, nn = String(a.number_name || '').trim(), i = nn.indexOf(' - ');
    return { rank: a.rank, number: i > 0 ? nn.slice(0, i).trim() : '', name: (i > 0 ? nn.slice(i + 3) : nn).trim(), high: a.high_score, m: [a.match_1_score, a.match_2_score, a.match_3_score] };
  });
  const out = { ok: true, leaderboard: id, updated: new Date().toISOString(), rows: rows };
  cache.put(key, JSON.stringify(out), 30);
  return out;
}

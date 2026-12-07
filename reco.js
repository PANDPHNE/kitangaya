/* Kitang Aya · PICK FOR ME (Dec 7, 2026)
 * Budget + brand + use (or a sold item's code) → the 3 closest AVAILABLE phones,
 * as one picture (1080×1350) + a Messenger text with codes only (no links needed).
 * Same data as the catalog (data/catalog.json); phones sold in the last minutes are removed (Shop Circle › _SOLD NOW). */
var C = window.KA_CONFIG || {}, ALL = [], PICK = [], BUD = null, BRAND = '', USE = '', LIKE = null;
function $(i) { return document.getElementById(i); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function num(o) { return kpNumTxt(o.saleTxt) || kpNumTxt(o.priceTxt) || 0; }
function peso(n) { return '₱' + Math.round(n).toLocaleString('en-US'); }
function tag(o, t) { return (o.tags || []).indexOf(t) >= 0; }
function noIssue(o) { return /^\s*no issue/i.test(o.diag || ''); }
function title(o) { var b = String(o.brand || '').trim(), u = String(o.unit || '').trim(); if (b && u.toUpperCase().indexOf(b.toUpperCase()) === 0) b = ''; return [b, u].filter(Boolean).join(' '); }
function specs(o) { return [o.storage, o.color].filter(Boolean).join(' · '); }
/* Dec 7: the COMPLETE condition, in short form (every issue kept, common words shortened) */
function shortc(x) { return String(x).replace(/\bback ?camera\b/gi, 'back cam').replace(/\bfront ?camera\b/gi, 'front cam').replace(/\bbattery health\b/gi, 'BH').replace(/\bscratches\b/gi, 'scratches').replace(/\bsa /g, 'sa ').replace(/\s+/g, ' ').trim(); }
function condAll(o) { var l = kpCondLines(o).filter(function (x) { return !/^no issue/i.test(x); }).map(shortc); return l; }
function cond1(o) { var l = condAll(o); return noIssue(o) && !l.length ? 'No issue · malinis, gumagana lahat' : (l.length ? l.join(' · ') : 'See condition'); }
function toast(t) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200); }
function nOf(v) { var n = Number(String(v || '').replace(/[^\d]/g, '')); return n || 0; }

var BUDS = [['Under ₱5k', 0, 5000], ['₱5k – 10k', 5000, 10000], ['₱10k – 15k', 10000, 15000], ['₱15k – 20k', 15000, 20000], ['₱20k – 30k', 20000, 30000], ['₱30k+', 30000, 1e9]];
var BRANDS = [['Any', ''], ['Samsung', 'samsung'], ['iPhone', 'iphone'], ['Other brands', 'other'], ['Tablet', 'tablet']];
var USES = [['Any', ''], ['Gaming', 'gaming'], ['Camera', 'camera'], ['No issue', 'noissue'], ['Lowest price', 'cheap']];

function brandOk(o) {
  var s = (o.brand + ' ' + o.unit).toLowerCase(), ip = tag(o, 'IPHONE') || /iphone|apple/.test(s), tab = tag(o, 'TABLET');
  return !BRAND || (BRAND === 'samsung' ? /samsung/.test(s) && !tab : BRAND === 'iphone' ? ip : BRAND === 'tablet' ? tab : !/samsung/.test(s) && !ip && !tab);
}
function useOk(o) { return !USE || USE === 'cheap' || (USE === 'gaming' ? tag(o, 'GAMING') : USE === 'camera' ? tag(o, 'CAMERA') : noIssue(o)); }
/** Ranking: inside the budget first, closest to the middle of the budget (or to the sold phone), same brand as the sold phone first. */
function ranked() {
  var lo = nOf($('bmin').value), hi = nOf($('bmax').value);
  if (!lo && !hi && BUD) { lo = BUD[1]; hi = BUD[2]; }
  if (LIKE && !lo && !hi) { var p = num(LIKE); lo = Math.max(0, p - Math.max(2500, p * .25)); hi = p + Math.max(2500, p * .25); }
  var mid = LIKE ? num(LIKE) : hi >= 1e9 ? lo * 1.2 : (lo + (hi || lo * 2)) / 2, lb = LIKE ? String(LIKE.brand).toLowerCase() : '';
  var lt = LIKE ? tag(LIKE, 'TABLET') : null, base = ALL.filter(function (o) { var n = num(o); return n && o.front && (!LIKE || o.code !== LIKE.code) && (!lo || n >= lo) && (!hi || n <= hi) && brandOk(o) && useOk(o); });
  if (LIKE) { var same = base.filter(function (o) { return tag(o, 'TABLET') === lt; }); if (same.length) base = same; }   // Dec 7: a sold tablet gets tablets, a sold phone gets phones
  return base
    .sort(function (a, b) {
      if (USE === 'cheap') return num(a) - num(b);
      var sb = lb ? (String(b.brand).toLowerCase() === lb) - (String(a.brand).toLowerCase() === lb) : 0;
      return sb || (noIssue(b) - noIssue(a)) * (USE === 'noissue' ? 1 : 0) || Math.abs(num(a) - mid) - Math.abs(num(b) - mid);
    });
}
function chips(id, list, cur, set) {
  $(id).innerHTML = list.map(function (x, i) { return '<button class="chip' + (cur(x) ? ' on' : '') + '" data-i="' + i + '">' + esc(x[0]) + '</button>'; }).join('');
  [].forEach.call($(id).children, function (b) { b.onclick = function () { set(list[b.dataset.i]); drawAll(true); }; });
}
function drawChips() {
  chips('bud', BUDS, function (x) { return BUD === x; }, function (x) { BUD = BUD === x ? null : x; $('bmin').value = ''; $('bmax').value = ''; });
  chips('brand', BRANDS, function (x) { return BRAND === x[1]; }, function (x) { BRAND = x[1]; });
  chips('use', USES, function (x) { return USE === x[1]; }, function (x) { USE = x[1]; });
}
function drawAll(repick) {
  drawChips(); sizeChips(); var l = ranked().slice(0, 36);
  if (repick) PICK = l.slice(0, SIZE);
  PICK = PICK.filter(function (o) { return ALL.indexOf(o) >= 0; });
  $('rhd').textContent = l.length ? 'Best matches · ' + l.length + (l.length === 36 ? '+' : '') + ' phone' + (l.length === 1 ? '' : 's') : 'Best matches';
  $('res').innerHTML = l.length ? l.map(function (o) {
    var k = PICK.indexOf(o);
    return '<div class="it' + (k >= 0 ? ' on' : '') + '" data-c="' + esc(o.code) + '"><span class="ck">' + (k >= 0 ? k + 1 : '+') + '</span><img loading="lazy" src="img/t/' + esc(o.code) + '-F.jpg" alt="">' +
      '<div class="tx"><div class="pr">' + peso(num(o)) + '</div><div class="md">' + esc(title(o)) + '</div><div class="sp">' + esc(specs(o)) + '</div><div class="cd">' + esc(o.code) + ' · ' + esc(cond1(o)) + '</div></div></div>';
  }).join('') : '<div class="empty">Nothing matches right now. Try a wider budget or "Any" brand, or message us and we will tell you when one arrives.</div>';
  [].forEach.call($('res').querySelectorAll('.it'), function (d) {
    d.onclick = function () { var o = ALL.find(function (x) { return x.code === d.dataset.c; }), k = PICK.indexOf(o);
      if (k >= 0) PICK.splice(k, 1); else { if (PICK.length >= 9) PICK.pop(); PICK.push(o); } drawAll(false); };
  });
  out();
}
/* ── the picture: 1080 × 1350, 3 rows ── */
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function fit(c, t, w) { t = String(t); if (c.measureText(t).width <= w) return t; while (t.length > 1 && c.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; }
function budLabel() { var lo = nOf($('bmin').value), hi = nOf($('bmax').value); if (lo || hi) return (lo ? peso(lo) : '') + (lo && hi ? ' – ' : hi ? 'up to ' : '+') + (hi ? peso(hi) : ''); if (BUD) return BUD[0]; if (LIKE) return 'kapareho ng ' + title(LIKE); return 'para sa\'yo'; }
var DRAWN = 0;
/* Dec 7 (v3): choose 3 · 5 · 9 picks · every picture holds 3 phones (big enough to read and pick), so 5 = 2 pictures, 9 = 3 pictures
   · each row shows photo, code, model, price and the full condition · the caption is short: what is in the photos + how to reserve */
var SIZE = 3;
function sizeChips() { var b = $('size'); if (!b) return; b.innerHTML = [3, 5, 9].map(function (n) { return '<button class="chip' + (SIZE === n ? ' on' : '') + '" data-n="' + n + '">' + n + ' picks' + (n > 3 ? ' · ' + Math.ceil(n / 3) + ' photos' : ' · 1 photo') + '</button>'; }).join('');
  [].forEach.call(b.querySelectorAll('button'), function (x) { x.onclick = function () { SIZE = +x.dataset.n; sizeChips(); drawAll(true); }; }); }
function pages() { var a = []; for (var i = 0; i < PICK.length; i += 3) a.push(PICK.slice(i, i + 3)); return a; }
function drawPage(cv, grp, start, pg, np, im) {
  var c = cv.getContext('2d'), W = 1080, H = 1350;
  c.fillStyle = '#F5F2EC'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#0B3D2E'; c.fillRect(0, 0, W, 150);
  c.fillStyle = '#B9F227'; c.font = '800 28px Onest'; c.fillText('KITANG AYA PHONESHOP', 44, 54);
  c.fillStyle = '#fff'; c.font = '800 48px Onest'; c.fillText(fit(c, 'Picks ' + budLabel(), W - 260), 44, 114);
  if (np > 1) { c.font = '800 30px Onest'; var pt = pg + ' / ' + np, pw = c.measureText(pt).width + 40; c.fillStyle = '#B9F227'; rr(c, W - 44 - pw, 70, pw, 52, 26); c.fill(); c.fillStyle = '#0B3D2E'; c.fillText(pt, W - 44 - pw + 20, 107); }
  var y0 = 168, rh = 344, gap = 16;
  grp.forEach(function (o, k) {
    var y = y0 + k * (rh + gap), img = im[k], cl = condAll(o), ok = noIssue(o) && !cl.length, n = start + k + 1;
    c.save(); rr(c, 28, y, W - 56, rh, 26); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.08)'; c.shadowBlur = 16; c.fill(); c.restore();
    var px = 42, py = y + 14, pw2 = 280, ph = rh - 28;
    c.save(); rr(c, px, py, pw2, ph, 18); c.clip(); c.fillStyle = '#E9E3D9'; c.fillRect(px, py, pw2, ph);
    if (img) { var s = Math.max(pw2 / img.width, ph / img.height); c.drawImage(img, px + (pw2 - img.width * s) / 2, py + (ph - img.height * s) / 2, img.width * s, img.height * s); }
    c.restore();
    c.fillStyle = '#B9F227'; rr(c, px + 12, py + 12, 54, 54, 27); c.fill(); c.fillStyle = '#0B3D2E'; c.font = '800 32px Onest'; c.textAlign = 'center'; c.fillText(String(n), px + 39, py + 51); c.textAlign = 'left';
    var tx = 346, w = W - 28 - tx - 22;
    c.fillStyle = '#0B3D2E'; c.font = '700 30px "Courier Prime"'; c.fillText(o.code, tx, y + 50);
    var tag = ok ? 'No issue' : cl.length + ' issue' + (cl.length > 1 ? 's' : ''); c.font = '800 22px Onest'; var tw = c.measureText(tag).width + 26;
    c.fillStyle = ok ? '#E3F4E8' : '#FFF1D6'; rr(c, tx + w - tw, y + 22, tw, 38, 19); c.fill(); c.fillStyle = ok ? '#1E7B45' : '#8A5A00'; c.fillText(tag, tx + w - tw + 13, y + 48);
    c.fillStyle = '#14201A'; c.font = '800 36px Onest'; c.fillText(fit(c, title(o), w), tx, y + 94);
    c.fillStyle = '#5E6862'; c.font = '500 25px Onest'; c.fillText(fit(c, specs(o), w), tx, y + 128);
    c.fillStyle = '#0B3D2E'; c.font = '800 46px Onest'; c.fillText(peso(num(o)), tx, y + 180);
    var by = y + 198, bh = rh - 198 - 14; c.fillStyle = ok ? '#EEF7EC' : '#FFF7E6'; rr(c, tx, by, w, bh, 16); c.fill();
    c.fillStyle = ok ? '#1E7B45' : '#8A5A00'; c.font = '800 18px Onest'; c.fillText('CONDITION', tx + 16, by + 28);
    var txt = ok ? '✓ No issue · fully working' : cl.map(function (t) { return '• ' + t; }).join('   '), lines = [], fz = 25, lh;
    for (; fz >= 17; fz -= 1) { c.font = '600 ' + fz + 'px Onest'; lines = kpWrap(c, txt, w - 32); lh = fz * 1.22; if (lines.length * lh <= bh - 44) break; }
    var mx = Math.max(1, Math.floor((bh - 44) / lh)); if (lines.length > mx) { lines = lines.slice(0, mx); lines[mx - 1] = fit(c, lines[mx - 1] + '…', w - 32); }
    c.fillStyle = '#1F2A25'; lines.forEach(function (t, q) { c.fillText(t, tx + 16, by + 40 + fz + q * lh); });
  });
  c.fillStyle = '#0B3D2E'; c.fillRect(0, H - 96, W, 96);
  c.fillStyle = '#B9F227'; c.font = '800 34px Onest'; c.fillText('Reply the CODE to reserve 🔥', 44, H - 54);
  c.fillStyle = '#fff'; c.font = '500 23px Onest'; c.fillText('One unit each · Paunahan · Real photos of the exact unit', 44, H - 20);
}
function out() {
  $('outBox').hidden = !PICK.length; $('sbar').hidden = !PICK.length; $('sbN').textContent = PICK.length + ' pick' + (PICK.length > 1 ? 's' : '') + ' · ' + Math.ceil(PICK.length / 3) + ' photo' + (PICK.length > 3 ? 's' : '') + ' ready'; if (!PICK.length) { document.body.classList.remove('sheet'); return; }
  var my = ++DRAWN, P = pages(), box = $('cvs');
  box.innerHTML = P.map(function (g, i) { return '<figure><canvas width="1080" height="1350" aria-label="Picture ' + (i + 1) + ' of the picks"></canvas><figcaption>' + (P.length > 1 ? 'Photo ' + (i + 1) + ' of ' + P.length + ' · ' : '') + '<button class="lnk" data-cp="' + i + '">Copy</button> · <button class="lnk" data-sv="' + i + '">Save</button></figcaption></figure>'; }).join('');
  [].forEach.call(box.querySelectorAll('[data-cp]'), function (b) { b.onclick = function () { copyOne(+b.dataset.cp); }; });
  [].forEach.call(box.querySelectorAll('[data-sv]'), function (b) { b.onclick = function () { blobs().then(function (l) { dl(l[+b.dataset.sv], +b.dataset.sv); }); }; });
  Promise.all([kpFontsReady(), document.fonts.load('800 40px Onest').catch(function () {})].concat(PICK.map(function (o) { return kpLoadImg('img/f/' + o.code + '-F.jpg').catch(function () { return null; }); }))).then(function (im) {
    if (my !== DRAWN) return; im = im.slice(2); var cvs = box.querySelectorAll('canvas');
    P.forEach(function (g, i) { drawPage(cvs[i], g, i * 3, i + 1, P.length, im.slice(i * 3, i * 3 + 3)); });
  });
  var lab = budLabel(), who = /^kapareho/.test(lab) ? 'phones like ' + title(LIKE) : lab === 'para sa\'yo' ? 'phones for you' : 'phones for ' + lab;
  var tag = /^kapareho/.test(lab) ? 'kapareho ng ' + title(LIKE) : lab === 'para sa\'yo' ? 'pasok sa hinahanap nyo' : 'pasok sa budget na ' + lab;
  $('txt').value = 'Hi po! Eto po ang ' + PICK.length + ' available na ' + tag + ' 🔥\n' + 'Nasa ' + (P.length > 1 ? P.length + ' photos' : 'photo') + ' na po ang presyo, condition at code ng bawat unit.\n\n' +
    'Para ma-reserve, reply lang po ng CODE (hal. ' + PICK[0].code + ').\nGusto nyo po muna makita? Reply ng VIDEO + CODE.\n\nIsang unit lang po bawat isa, kaya paunahan 💪';
  var mt = 'Hi Kitang Aya! I am interested in: ' + PICK.map(function (o) { return o.code; }).join(', ');
  $('msgr').hidden = !C.MESSENGER; if (C.MESSENGER) $('msgr').href = C.MESSENGER + (C.MESSENGER.indexOf('?') < 0 ? '?' : '&') + 'text=' + encodeURIComponent(mt);
}
function blobs() { return Promise.all([].map.call($('cvs').querySelectorAll('canvas'), function (cv) { return new Promise(function (ok) { cv.toBlob(ok, 'image/png'); }); })); }
function dl(b, i) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'kitang-aya-picks-' + (i + 1) + '.png'; document.body.appendChild(a); a.click(); a.remove(); }
function copyOne(i) { blobs().then(function (l) { try { return navigator.clipboard.write([new ClipboardItem({ 'image/png': l[i] })]).then(function () { toast('Photo ' + (i + 1) + ' copied · paste it in the chat'); }); } catch (e) { toast('This browser cannot copy pictures · use Save'); } }).catch(function () { toast('This browser cannot copy pictures · use Save'); }); }
$('sbGo').onclick = function () { document.body.classList.add('sheet'); };
$('kx').onclick = $('kbg').onclick = function () { document.body.classList.remove('sheet'); };
$('copyTxt').onclick = function () { var t = $('txt'); t.select(); try { navigator.clipboard.writeText(t.value).then(function () { toast('Message copied'); }, function () { document.execCommand('copy'); toast('Message copied'); }); } catch (e) { document.execCommand('copy'); toast('Message copied'); } };
$('copyImg').onclick = function () { copyOne(0); };
$('dlImg').onclick = function () { blobs().then(function (l) { l.forEach(function (b, i) { setTimeout(function () { dl(b, i); }, i * 400); }); }); };
$('shareImg').onclick = function () { blobs().then(function (l) { var f = l.map(function (b, i) { return new File([b], 'kitang-aya-picks-' + (i + 1) + '.png', { type: 'image/png' }); });
  if (navigator.canShare && navigator.canShare({ files: f })) return navigator.share({ files: f, text: $('txt').value }).catch(function () {});
  $('dlImg').onclick(); toast('Photos saved · send them with the copied message'); try { navigator.clipboard.writeText($('txt').value); } catch (e) {} }); };
/* Dec 7: the sold phone is looked up in the full list loaded at start (incl. units sold minutes ago) and in data/sold.json (sold units from the inventory) */
var FULL = [], SOLDP = null;
function byImei(d) { $('likeMsg').textContent = 'Checking IMEI…'; kaIh(d).then(function (h) { if (!h) { $('likeMsg').textContent = 'IMEI search is not supported on this browser. Please use the item code.'; return; }
  var a = FULL.find(function (o) { return o.ih === h; }); (a ? Promise.resolve(a) : soldList().then(function (l) { return l.find(function (o) { return o.ih === h; }) || null; })).then(function (o) {
    if (!o && !FULL.some(function (x) { return x.ih; })) { $('likeMsg').textContent = 'IMEI search is updating. Please use the item code for now.'; return; }
    if (!o) { LIKE = null; $('likeMsg').textContent = 'IMEI ' + d + ' is not in our records. Please check the number, or choose a budget instead.'; drawAll(true); return; }
    $('like').value = o.code; $('likeGo').onclick(); }); }); }
function soldList() { return SOLDP || (SOLDP = fetch('data/sold.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) { return d.items || []; }).catch(function () { return []; })); }
$('likeGo').onclick = function () { var k = $('like').value.trim().toUpperCase().replace(/[\s-]/g, ''); if (/^\d{14,17}$/.test(k)) return byImei(k); if (/^\d+$/.test(k)) k = 'KA' + k;
  if (!k) { LIKE = null; $('likeMsg').textContent = ''; drawAll(true); return; }
  $('likeMsg').textContent = 'Looking for ' + k + '…';
  var hit = FULL.find(function (o) { return o.code === k; });
  (hit ? Promise.resolve(hit) : soldList().then(function (l) { return l.find(function (o) { return o.code === k; }) || null; })).then(function (o) {
    LIKE = o && num(o) ? o : null;
    $('likeMsg').textContent = LIKE ? 'Matching ' + title(LIKE) + (LIKE.storage ? ' ' + LIKE.storage : '') + ' (around ' + peso(num(LIKE)) + '). Available options below.' : k + ' is not in our records. Please check the code, or choose a budget instead.';
    if (LIKE) { BUD = null; $('bmin').value = ''; $('bmax').value = ''; } drawAll(true); }); };
$('like').onkeydown = function (e) { if (e.key === 'Enter') $('likeGo').onclick(); };
['bmin', 'bmax'].forEach(function (i) { $(i).oninput = function () { BUD = null; drawAll(true); }; });
fetch('data/catalog.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
  ALL = d.items || []; FULL = ALL.slice(); var q = new URLSearchParams(location.search);
  if (q.get('like')) { $('like').value = q.get('like'); $('likeGo').onclick(); } else drawAll(true);
  var u = (C.ORDER || {}).URL; if (!u) return;   // phones sold in the last minutes (Shop Circle › _SOLD NOW) drop out
  fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ t: 'sold', codes: ALL.map(function (o) { return o.code; }) }) })
    .then(function (r) { return r.json(); }).then(function (j) { var s = (j && j.ok && j.sold) || []; if (!s.length) return; ALL = ALL.filter(function (o) { return s.indexOf(o.code) < 0; }); drawAll(false); }).catch(function () {});
}).catch(function () { $('res').innerHTML = '<div class="empty">Could not load the phones. Please refresh.</div>'; });

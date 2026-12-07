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
  drawChips(); var l = ranked().slice(0, 36);
  if (repick) PICK = l.slice(0, 5);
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
/* Dec 7 (v2): 5 to 9 picks · the picture is a visual grid (photo, code, price, condition tag); the caption is short */
function out() {
  $('outBox').hidden = !PICK.length; $('sbar').hidden = !PICK.length; $('sbN').textContent = PICK.length + ' pick' + (PICK.length > 1 ? 's' : '') + ' ready'; if (!PICK.length) { document.body.classList.remove('sheet'); return; }
  var my = ++DRAWN, cv = $('cv'), c = cv.getContext('2d'), W = 1080, H = 1350, N = PICK.length, cols = N <= 4 ? 2 : 3, rows = Math.ceil(N / cols);
  Promise.all([kpFontsReady(), document.fonts.load('800 40px Onest').catch(function () {})].concat(PICK.map(function (o) { return kpLoadImg('img/f/' + o.code + '-F.jpg').catch(function () { return null; }); }))).then(function (im) {
    if (my !== DRAWN) return; im = im.slice(2);
    c.fillStyle = '#F5F2EC'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#0B3D2E'; c.fillRect(0, 0, W, 150);
    c.fillStyle = '#B9F227'; c.font = '800 30px Onest'; c.fillText('KITANG AYA PHONESHOP', 44, 58);
    c.fillStyle = '#fff'; c.font = '800 52px Onest'; c.fillText(fit(c, N + ' picks ' + budLabel(), W - 88), 44, 120);
    var gx = 32, gy = 172, gap = 18, tw = (W - gx * 2 - gap * (cols - 1)) / cols, th = (H - gy - 110 - gap * (rows - 1)) / rows, pw = tw - 20, ph = th - (cols === 2 ? 138 : 124);
    PICK.forEach(function (o, i) {
      var x = gx + (i % cols) * (tw + gap), y = gy + Math.floor(i / cols) * (th + gap), img = im[i], ok = noIssue(o) && !condAll(o).length;
      c.save(); rr(c, x, y, tw, th, 22); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.08)'; c.shadowBlur = 14; c.fill(); c.restore();
      var px = x + 10, py = y + 10;
      c.save(); rr(c, px, py, pw, ph, 16); c.clip(); c.fillStyle = '#E9E3D9'; c.fillRect(px, py, pw, ph);
      if (img) { var s = Math.max(pw / img.width, ph / img.height); c.drawImage(img, px + (pw - img.width * s) / 2, py + (ph - img.height * s) / 2, img.width * s, img.height * s); }
      c.restore();
      c.fillStyle = '#B9F227'; rr(c, px + 8, py + 8, 44, 44, 22); c.fill(); c.fillStyle = '#0B3D2E'; c.font = '800 26px Onest'; c.textAlign = 'center'; c.fillText(String(i + 1), px + 30, py + 39); c.textAlign = 'left';
      var tx = x + 14, w = tw - 28, ty = py + ph;
      c.fillStyle = '#0B3D2E'; c.font = '700 ' + (cols === 2 ? 26 : 22) + 'px "Courier Prime"'; c.fillText(o.code, tx, ty + 30);
      c.fillStyle = '#14201A'; c.font = '800 ' + (cols === 2 ? 30 : 24) + 'px Onest'; c.fillText(fit(c, title(o) + (o.storage ? ' ' + o.storage : ''), w), tx, ty + (cols === 2 ? 64 : 58));
      c.fillStyle = '#0B3D2E'; c.font = '800 ' + (cols === 2 ? 38 : 32) + 'px Onest'; c.fillText(peso(num(o)), tx, ty + (cols === 2 ? 106 : 94));
      var tag = ok ? 'No issue' : condAll(o).length + ' issue' + (condAll(o).length > 1 ? 's' : '') + ' listed'; c.font = '700 ' + (cols === 2 ? 22 : 19) + 'px Onest';
      var tgw = c.measureText(tag).width + 20, tgx = x + tw - 14 - tgw, tgy = ty + (cols === 2 ? 80 : 70);
      c.fillStyle = ok ? '#E3F4E8' : '#FFF1D6'; rr(c, tgx, tgy, tgw, cols === 2 ? 34 : 30, 15); c.fill(); c.fillStyle = ok ? '#1E7B45' : '#8A5A00'; c.fillText(tag, tgx + 10, tgy + (cols === 2 ? 24 : 21));
    });
    c.fillStyle = '#0B3D2E'; c.fillRect(0, H - 92, W, 92);
    c.fillStyle = '#B9F227'; c.font = '800 34px Onest'; c.fillText('Reply the CODE to reserve 🔥', 44, H - 52);
    c.fillStyle = '#fff'; c.font = '500 22px Onest'; c.fillText('One unit each · Paunahan · Real photos', 44, H - 20);
  });
  var lab = budLabel(), t = 'Hi! Here are ' + PICK.length + ' available ' + (/^kapareho/.test(lab) ? lab.replace('kapareho ng', 'phones like') : lab === 'para sa\'yo' ? 'phones for you' : 'phones for ' + lab) + ':\n\n' + PICK.map(function (o, i) {
    var cl = condAll(o); return (i + 1) + ') ' + o.code + ' · ' + title(o) + (o.storage ? ' ' + o.storage : '') + ' · ' + peso(num(o)) + '\n' + (cl.length ? cl.join(', ') : 'No issue');
  }).join('\n\n') + '\n\nOne unit each, paunahan 🔥 Reply the CODE to reserve, or "VIDEO + CODE" to see it first.';
  $('txt').value = t;
  var mt = 'Hi Kitang Aya! I am interested in: ' + PICK.map(function (o) { return o.code; }).join(', ');
  $('msgr').hidden = !C.MESSENGER; if (C.MESSENGER) $('msgr').href = C.MESSENGER + (C.MESSENGER.indexOf('?') < 0 ? '?' : '&') + 'text=' + encodeURIComponent(mt);
}
function blob() { return new Promise(function (ok) { $('cv').toBlob(ok, 'image/png'); }); }
$('sbGo').onclick = function () { document.body.classList.add('sheet'); };
$('kx').onclick = $('kbg').onclick = function () { document.body.classList.remove('sheet'); };
$('copyTxt').onclick = function () { var t = $('txt'); t.select(); try { navigator.clipboard.writeText(t.value).then(function () { toast('Message copied'); }, function () { document.execCommand('copy'); toast('Message copied'); }); } catch (e) { document.execCommand('copy'); toast('Message copied'); } };
$('copyImg').onclick = function () { blob().then(function (b) { try { return navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function () { toast('Picture copied · paste it in the chat'); }); } catch (e) { toast('This browser cannot copy pictures · use Save picture'); } }).catch(function () { toast('This browser cannot copy pictures · use Save picture'); }); };
$('dlImg').onclick = function () { blob().then(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'kitang-aya-picks.png'; document.body.appendChild(a); a.click(); a.remove(); }); };
$('shareImg').onclick = function () { blob().then(function (b) { var f = new File([b], 'kitang-aya-picks.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], text: $('txt').value }).catch(function () {});
  $('dlImg').onclick(); toast('Picture saved · send it with the copied message'); try { navigator.clipboard.writeText($('txt').value); } catch (e) {} }); };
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

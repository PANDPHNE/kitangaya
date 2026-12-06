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
var USES = [['Any', ''], ['🎮 Gaming', 'gaming'], ['📷 Camera', 'camera'], ['✨ No issue', 'noissue'], ['💸 Lowest price', 'cheap']];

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
  drawChips(); var l = ranked().slice(0, 24);
  if (repick) PICK = l.slice(0, 3);
  PICK = PICK.filter(function (o) { return ALL.indexOf(o) >= 0; });
  $('rhd').textContent = l.length ? 'Best matches · ' + l.length + (l.length === 24 ? '+' : '') + ' phone' + (l.length === 1 ? '' : 's') : 'Best matches';
  $('res').innerHTML = l.length ? l.map(function (o) {
    var k = PICK.indexOf(o);
    return '<div class="it' + (k >= 0 ? ' on' : '') + '" data-c="' + esc(o.code) + '"><span class="ck">' + (k >= 0 ? k + 1 : '+') + '</span><img loading="lazy" src="img/t/' + esc(o.code) + '-F.jpg" alt="">' +
      '<div class="tx"><div class="pr">' + peso(num(o)) + '</div><div class="md">' + esc(title(o)) + '</div><div class="sp">' + esc(specs(o)) + '</div><div class="cd">' + esc(o.code) + ' · ' + esc(cond1(o)) + '</div></div></div>';
  }).join('') : '<div class="empty">Wala pang pasok ngayon. Subukan ang mas malawak na budget o "Any" na brand, o mag-message po kayo at sasabihan namin kayo kapag may dumating.</div>';
  [].forEach.call($('res').querySelectorAll('.it'), function (d) {
    d.onclick = function () { var o = ALL.find(function (x) { return x.code === d.dataset.c; }), k = PICK.indexOf(o);
      if (k >= 0) PICK.splice(k, 1); else { if (PICK.length >= 3) PICK.pop(); PICK.push(o); } drawAll(false); };
  });
  out();
}
/* ── the picture: 1080 × 1350, 3 rows ── */
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function fit(c, t, w) { t = String(t); if (c.measureText(t).width <= w) return t; while (t.length > 1 && c.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; }
function budLabel() { var lo = nOf($('bmin').value), hi = nOf($('bmax').value); if (lo || hi) return (lo ? peso(lo) : '') + (lo && hi ? ' – ' : hi ? 'up to ' : '+') + (hi ? peso(hi) : ''); if (BUD) return BUD[0]; if (LIKE) return 'kapareho ng ' + title(LIKE) + (LIKE.storage ? ' ' + LIKE.storage : ''); return 'para sa\'yo'; }
var DRAWN = 0;
function out() {
  $('outBox').hidden = !PICK.length; $('sbar').hidden = !PICK.length; $('sbN').textContent = PICK.length + ' pick' + (PICK.length > 1 ? 's' : '') + ' ready'; if (!PICK.length) { document.body.classList.remove('sheet'); return; }
  var my = ++DRAWN, cv = $('cv'), c = cv.getContext('2d'), W = 1080, H = 1350;
  Promise.all([kpFontsReady(), document.fonts.load('800 40px Onest').catch(function () {})].concat(PICK.map(function (o) { return kpLoadImg('img/f/' + o.code + '-F.jpg').catch(function () { return null; }); }))).then(function (im) {
    if (my !== DRAWN) return; im = [im[0]].concat(im.slice(2));
    c.fillStyle = '#F5F2EC'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#0B3D2E'; c.fillRect(0, 0, W, 190);
    c.fillStyle = '#B9F227'; c.font = '800 34px Onest'; c.fillText('KITANG AYA PHONESHOP', 56, 72);
    c.fillStyle = '#fff'; c.font = '800 58px Onest'; c.fillText(fit(c, 'Top picks ' + budLabel(), W - 112), 56, 145);
    var y0 = 214, rh = 310;
    PICK.forEach(function (o, i) {
      var y = y0 + i * (rh + 18), img = im[i + 1];
      c.save(); rr(c, 40, y, W - 80, rh, 28); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.08)'; c.shadowBlur = 18; c.fill(); c.restore();
      c.save(); rr(c, 60, y + 20, 270, 270, 20); c.clip(); c.fillStyle = '#E9E3D9'; c.fillRect(60, y + 20, 270, 270);
      if (img) { var s = Math.max(270 / img.width, 270 / img.height); c.drawImage(img, 60 + (270 - img.width * s) / 2, y + 20 + (270 - img.height * s) / 2, img.width * s, img.height * s); }
      c.restore();
      c.fillStyle = '#B9F227'; rr(c, 72, y + 32, 52, 52, 26); c.fill(); c.fillStyle = '#0B3D2E'; c.font = '800 30px Onest'; c.textAlign = 'center'; c.fillText(String(i + 1), 98, y + 69); c.textAlign = 'left';
      var x = 362, w = W - 80 - (x - 40) - 30;
      c.fillStyle = '#0B3D2E'; c.font = '700 28px "Courier Prime"'; c.fillText(o.code, x, y + 50);
      c.fillStyle = '#14201A'; c.font = '800 40px Onest'; c.fillText(fit(c, title(o), w), x, y + 96);
      c.fillStyle = '#5E6862'; c.font = '500 27px Onest'; c.fillText(fit(c, specs(o), w), x, y + 132);
      c.fillStyle = '#0B3D2E'; c.font = '800 50px Onest'; c.fillText(peso(num(o)), x, y + 188);
      var ct = (noIssue(o) && !condAll(o).length ? '✓ ' : '• ') + cond1(o), cl = [], fz = 26;
      for (; fz >= 18; fz -= 2) { c.font = '600 ' + fz + 'px Onest'; cl = kpWrap(c, ct, w); if (cl.length <= Math.floor(84 / (fz * 1.2))) break; }
      c.fillStyle = noIssue(o) && !condAll(o).length ? '#1E7B45' : '#8A5A00'; var lim = Math.floor(84 / (fz * 1.2)); if (cl.length > lim) { cl = cl.slice(0, lim); cl[lim - 1] = fit(c, cl[lim - 1] + '…', w); }
      cl.forEach(function (t, k) { c.fillText(t, x, y + 226 + k * fz * 1.2); });
    });
    c.fillStyle = '#0B3D2E'; c.fillRect(0, H - 120, W, 120);
    c.fillStyle = '#B9F227'; c.font = '800 36px Onest'; c.fillText('Reply lang ng CODE para ma-reserve', 56, H - 68);
    c.fillStyle = '#fff'; c.font = '500 26px Onest'; c.fillText('Isang unit lang bawat isa · Paunahan · Totoong photos', 56, H - 30);
  });
  var lab = budLabel(), t = 'Hi po! Eto ang ' + PICK.length + ' available na pasok ' + (/^kapareho/.test(lab) ? 'at ' + lab : lab === 'para sa\'yo' ? 'sa hinahanap nyo' : 'sa budget na ' + lab) + ':\n\n' + PICK.map(function (o, i) {
    var c = condAll(o);
    return (i + 1) + ') ' + o.code + ' | ' + title(o) + (specs(o) ? ' ' + specs(o).replace(' · ', ', ') : '') + '\n' + peso(num(o)) + '\nCondition: ' + (c.length ? c.join(', ') : 'No issue') + '\n' + kpSell(o);
  }).join('\n\n') + '\n\nIsang unit lang po bawat isa, kaya paunahan. Reply lang ng CODE para ma-reserve, o "VIDEO + CODE" kung gusto nyo makita muna.';
  $('txt').value = t;
  var mt = 'Hi Kitang Aya! Interested ako sa: ' + PICK.map(function (o) { return o.code; }).join(', ');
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
function soldList() { return SOLDP || (SOLDP = fetch('data/sold.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) { return d.items || []; }).catch(function () { return []; })); }
$('likeGo').onclick = function () { var k = $('like').value.trim().toUpperCase().replace(/\s/g, ''); if (/^\d+$/.test(k)) k = 'KA' + k;
  if (!k) { LIKE = null; $('likeMsg').textContent = ''; drawAll(true); return; }
  $('likeMsg').textContent = 'Hinahanap ang ' + k + '…';
  var hit = FULL.find(function (o) { return o.code === k; });
  (hit ? Promise.resolve(hit) : soldList().then(function (l) { return l.find(function (o) { return o.code === k; }) || null; })).then(function (o) {
    LIKE = o && num(o) ? o : null;
    $('likeMsg').textContent = LIKE ? 'Kapareho ng ' + title(LIKE) + (LIKE.storage ? ' ' + LIKE.storage : '') + ' (nasa ' + peso(num(LIKE)) + '). Nasa baba ang mga available.' : k + ' ay hindi makita. Paki-check ang code o pumili na lang ng budget.';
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

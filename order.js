/* Kitang Aya · GET NOW ordering + visitor stats (Nov 26).
 * Flow (Dec 7, short): 1 Checkout (unit · courier · details · summary · terms tick) → 2 Pay (account QR + screenshot) → 3 Done.
 * Orders and stats go to the KA PHOTO POSTING web app (doPost) → Shop Circle › WEB ORDERS (+ email to the shop). */
(function () {
  var C = window.KA_CONFIG || {}, O = C.ORDER || {}, URL_ = O.URL || '';
  function $e(t, c, h) { var d = document.createElement(t); if (c) d.className = c; if (h != null) d.innerHTML = h; return d; }
  function x(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function P(n) { return '₱' + Math.round(n).toLocaleString('en-US'); }

  /* ── visitor stats: small batches, sent in the background ── */
  var SID = (function () { try { var s = sessionStorage.getItem('ka_sid'); if (!s) { s = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); sessionStorage.setItem('ka_sid', s); } return s; } catch (e) { return 'x'; } })();
  var Q = [], CUR = { code: '', k: 0 };
  function ev(e, code, extra) { if (!URL_) return; Q.push({ e: e, c: code || '', k: extra == null ? '' : extra, t: Date.now() }); if (Q.length >= 12) flush(); }
  function flush() { if (!Q.length || !URL_) return; var b = JSON.stringify({ t: 'ev', s: SID, r: document.referrer.slice(0, 120), ev: Q.splice(0) });
    try { if (!(navigator.sendBeacon && navigator.sendBeacon(URL_, new Blob([b], { type: 'text/plain' })))) fetch(URL_, { method: 'POST', mode: 'no-cors', body: b }); } catch (e) {} }
  setInterval(flush, 15000); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  try { if (!sessionStorage.getItem('ka_v')) { sessionStorage.setItem('ka_v', 1); ev('visit', '', (/[?&]fbclid=/.test(location.search) ? 'facebook' : '')); } } catch (e) {}

  /* ── down payment (fixed, by price) ── */
  function dpFor(n, cour, far) {
    if (cour === 'JNT') return n;                                     // J&T: full payment first (plus shipping fee)
    var d = n <= 5000 ? 500 : n <= 10000 ? 1000 : 1250 + 1000 * Math.floor(n / 10000);   // 10–19.9k 2,250 · 20–29.9k 3,250 · 30–39.9k 4,250 · 40–49.9k 5,250 …
    if (d === 500 && cour === 'LALA' && far) d = 1000;                // far Lalamove: the ₱500 would not cover the trip
    return d;
  }
  var COUR = {
    LALA: { i: '🛵', t: 'LALAMOVE', tag: 'Same-day · Metro Manila', d: 'Nakalocate po kami sa <b>Batasan Hills, Quezon City</b>. Kung malapit kayo sa amin, Lalamove tayo — <b>same-day delivery</b>, matatanggap nyo kaagad. Ang balance ay babayaran sa rider pagdating (cash o GCash).' },
    LBC: { i: '📦', t: 'LBC Cash on Pickup', tag: 'Province', d: 'Para sa mga taga-province: ipapadala namin sa <b>pinakamalapit na LBC branch</b> sa inyo, doon nyo na rin babayaran ang balance. Bibigyan namin kayo ng <b>resibo at tracking</b>; kapag READY TO PICKUP na, puntahan nyo na sa branch.' },
    JNT: { i: '🚚', t: 'J&T Express', tag: 'Door to door', d: 'Para lamang sa mga <b>willing mag-full payment first</b> at gusto ng door-to-door. Wala pa tayong COD sa J&T, kaya <b>wala nang sisingilin ang rider</b> pagdating — required ang full payment kasama ang shipping fee.' },
    PICK: { i: '🏪', t: 'Pickup sa store', tag: 'Batasan Hills, QC', d: 'Puntahan nyo kami sa <b>Batasan Hills, Quezon City</b> — makikita at matetest nyo mismo ang unit bago bayaran ang balance. Mag-schedule lang ng araw ng visit.' }
  };
  var FIELDS = {
    LBC: [['name', 'FULL NAME (dapat pareho sa valid ID)'], ['mobile', 'CONTACT NUMBER'], ['branch', 'LBC BRANCH NA PINAKAMALAPIT SA INYO'], ['email', 'GMAIL / EMAIL (dito namin ipapadala ang order details)']],
    LALA: [['name', 'FULL NAME'], ['mobile', 'CONTACT NUMBER'], ['address', 'ADDRESS NA SEARCHABLE SA LALAMOVE MAP'], ['email', 'GMAIL / EMAIL (dito namin ipapadala ang order details)']],
    JNT: [['name', 'NAME'], ['mobile', 'CONTACT NUMBER'], ['house', 'HOUSE NUMBER'], ['street', 'STREET / PUROK'], ['brgy', 'BARANGAY'], ['city', 'CITY'], ['prov', 'PROVINCE'], ['landmark', 'LANDMARK (kilalang lugar malapit sa inyo)'], ['email', 'GMAIL / EMAIL (dito namin ipapadala ang order details)']],
    PICK: [['name', 'NAME'], ['mobile', 'CONTACT NUMBER'], ['email', 'GMAIL / EMAIL (dito namin ipapadala ang order details)'], ['address', 'ADDRESS'], ['visit', 'DATE OF VISIT']]
  };
  var NOTES = {
    LBC: ['📌 Sagot po ng customer ang shipping fee, dahil mura na po ang items natin ka-kitang.', '🪪 <b>Ang pangalan dito ay dapat pareho sa nasa valid ID</b> — chine-check po yan sa branch bago i-release.', '👪 Kung 18 years old pababa, pangalan po ng guardian na may valid ID ang gamitin.'],
    LALA: ['📌 Sagot po ng customer ang delivery fee.', '📍 Dapat <b>exact sa map</b> ang address (iyon ang sinusundan ng rider) — mag-upload din ng screenshot ng location sa Google Maps.', '⏰ Cut-off 10:00 PM · Booking 2:00 – 9:00 PM (first order, first shipment).'],
    JNT: ['📌 Kailangan munang mabayaran ang shipping fee bago ma-ship; pagka-book, wala nang sisingilin ang rider.', '🏠 Dapat tama at kumpleto ang address — kapag bumalik ang parcel dahil sa maling address, may extra shipping fee.', '⏰ Cut-off 10:00 PM · lampas cut-off = next batch within 48 hours.'],
    PICK: ['🪪 Dalhin po ang valid ID.', '📲 Sasabihan namin kayo kapag naka-ready na ang unit sa araw ng visit nyo.']
  };
  function feel(a) { return '<div class="ofeel">' + a.map(function (t) { return '<div><i>' + t[0] + '</i><p><b>' + t[1] + '</b>' + t[2] + '</p></div>'; }).join('') + '</div>'; }
  function tiles(a) { return '<div class="otiles">' + a.map(function (t) { return '<div><i>' + t[0] + '</i><b>' + t[1] + '</b>' + (t[2] ? '<span>' + t[2] + '</span>' : '') + '</div>'; }).join('') + '</div>'; }
  function chips(a, c) { return '<ul class="ochips' + (c ? ' ' + c : '') + '">' + a.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; }

  /* ── the GET NOW flow ── */
  var S = null;
  function start(o) {
    if (!o) return; if (window.KA_SOLD && window.KA_SOLD.set[o.code]) { toast('SOLD na po ang unit na ito 💚 Pili po kayo ng iba.'); return; } ev('order_start', o.code);
    var n = num(o); S = { o: o, n: n, step: 1, cour: '', far: false, agree: false, f: {}, shot: null, map: null };
    var d = $e('div', 'pp ord'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Order ' + o.code);
    d.innerHTML = '<div class="ppbar"><button class="back" data-x="close">← Back to phone</button><span class="sp"></span><img class="olg" src="assets/logo.png" alt="Kitang Aya Phoneshop"></div><div class="ppin" style="max-width:720px"><div class="ostep" id="ost"></div><div id="obody"></div></div>';
    document.body.appendChild(d); S.d = d; d.onclick = act; render();
  }
  /* Dec 7 · SHORT CHECKOUT (like Shopee / TikTok): 1 Checkout (unit · courier · details · summary · terms in one tap) → 2 Pay (QR + screenshot) → 3 Done */
  function bar() { var L = ['Checkout', 'Bayad', 'Tapos']; return L.map(function (t, i) { return '<span class="' + (i + 1 < S.step ? 'ok' : i + 1 === S.step ? 'on' : '') + '">' + (i + 1) + '. ' + t + '</span>'; }).join(''); }
  function head() { var o = S.o; return '<div class="oitem"><img id="oimg" alt=""><div><div class="oc">' + x(o.code) + '</div><b>' + x(model(o)) + '</b><div class="ps">' + x(specs(o)) + '</div><div class="op">' + (S.n ? P(S.n) : 'Price on request') + '</div></div></div>'; }
  function balWhere(c) { return c === 'LBC' ? 'sa LBC branch pag-pickup' : c === 'PICK' ? 'sa shop pag-visit' : c === 'LALA' ? 'sa rider pagdating' : ''; }
  function sumBox() { var c = S.cour, n = S.n; if (!c) return '<div class="osum muted">Pumili ng courier para makita ang downpayment.</div>'; var dp = dpFor(n, c, S.far), full = c === 'JNT';
    return '<div class="osum"><div><span>Presyo ng unit</span><b>' + P(n) + '</b></div><div class="hl"><span>' + (full ? 'Full payment ngayon' : 'Downpayment ngayon (para ma-secure)') + '</span><b>' + P(dp) + '</b></div>' +
      (full ? '<div><span>Shipping fee</span><b>sasabihan ka namin</b></div>' : '<div><span>Balance · ' + balWhere(c) + '</span><b>' + P(Math.max(0, n - dp)) + '</b></div>') + '</div>'; }
  function checkout() {
    var o = S.o, c = S.cour, fx = condRows(o).filter(function (r) { return r.k === 'f'; }).length;
    return head() + '<div class="otrust"><span>✅ Checked &amp; tested</span><span>🛡️ Up to 7-day warranty</span><span>📸 Real photos</span><span>🔥 1 unit lang</span></div>' +
      (fx ? '<div class="obox soft" style="margin-top:8px">🔍 Nakalista sa phone page ang buong condition — alam at tanggap ito sa pagbili.</div>' : '') +
      '<div class="obox"><h3>1 · Paano mo matatanggap?</h3><div class="ocgrid">' + Object.keys(COUR).map(function (k) { var q = COUR[k]; return '<button class="ocour' + (c === k ? ' on' : '') + '" data-cour="' + k + '"><i>' + q.i + '</i><b>' + q.t + '</b><small>' + q.tag + '</small></button>'; }).join('') + '</div>' +
      (c ? '<details class="otier"><summary>' + COUR[c].i + ' Paano ito gumagana?</summary><p>' + COUR[c].d + '</p><ul class="onotes">' + NOTES[c].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></details>' : '') +
      (c === 'LALA' ? '<div class="opts" style="margin-top:8px"><button data-far="0" class="' + (!S.far ? 'on' : '') + '">Metro Manila</button><button data-far="1" class="' + (S.far ? 'on' : '') + '">Labas ng Metro Manila</button></div>' : '') + '</div>' +
      (c ? '<div class="obox"><h3>2 · ' + (c === 'PICK' ? 'Details at schedule ng pickup' : 'Saan ipapadala?') + '</h3><form class="form" id="of" novalidate>' + FIELDS[c].map(function (f) {
        return '<label for="o_' + f[0] + '">' + x(f[1]) + '</label><input id="o_' + f[0] + '" ' + (f[0] === 'email' ? 'type="email" inputmode="email" autocomplete="email"' : f[0] === 'mobile' ? 'type="tel" inputmode="tel" autocomplete="tel"' : f[0] === 'visit' ? 'type="date"' : f[0] === 'name' ? 'autocomplete="name"' : '') + ' value="' + x(S.f[f[0]] || '') + '">'; }).join('') + '</form></div>' : '') +
      '<div class="obox"><h3>' + (c ? '3' : '2') + ' · Summary</h3>' + sumBox() +
      '<label class="ochk"><input type="checkbox" id="agree"' + (S.agree ? ' checked' : '') + '> Sang-ayon ako sa <a href="#" data-x="tnc">Terms &amp; warranty</a> ng Kitang Aya.</label>' +
      '<details class="otier"><summary>Ano ang nasa Terms? (30 seconds)</summary><ul class="onotes"><li>🛡️ Warranty up to 7 days — sakop ang issue na hindi nakalista sa condition.</li><li>📋 Ang nakalistang condition ay alam at tanggap sa pagbili.</li><li>💳 Ang downpayment ay pang-reserve; paunahan — first verified DP gets the unit.</li><li>📦 Ligtas na couriers lang para iwas sira o wala.</li></ul></details></div>' +
      '<div class="err" hidden></div><div class="obar"><div><small>' + (c ? (c === 'JNT' ? 'Full payment' : 'Downpayment') : 'Pumili ng courier') + '</small><b>' + (c ? P(dpFor(S.n, c, S.far)) : '—') + '</b></div><button class="btn p" data-x="next">Magbayad →</button></div>';
  }
  function okDetails() {
    var d = S.d, er = d.querySelector('.err'), c = S.cour; function bad(t) { er.hidden = false; er.textContent = t; er.scrollIntoView({ behavior: 'smooth', block: 'center' }); return false; }
    if (!c) return bad('Pumili po muna ng courier.');
    var miss = FIELDS[c].filter(function (f) { return !String(S.f[f[0]] || '').trim(); }); if (miss.length) return bad('Kulang pa po: ' + miss.map(function (f) { return f[1].split(' (')[0]; }).join(', '));
    if (!/^(\+?63|0)9\d{9}$/.test(String(S.f.mobile).replace(/[^\d+]/g, ''))) return bad('Paki-check po ang contact number (hal. 0917 123 4567).');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(S.f.email || '').trim())) return bad('Paki-check po ang Gmail / email (hal. juan@gmail.com).');
    if (!S.agree) return bad('I-check po ang "Sang-ayon ako sa Terms & warranty".');
    er.hidden = true; return true;
  }
  function render() {
    var o = S.o, b = '';
    if (S.step === 1) b = checkout();
    if (S.step === 2) b = pay();
    if (S.step === 3) b = done();
    S.d.querySelector('#ost').innerHTML = S.step < 3 ? bar() : ''; S.d.querySelector('#obody').innerHTML = b; if (S.step !== 1 || !S.keep) { S.d.querySelector('.ppin').scrollTop = 0; S.d.scrollTop = 0; } S.keep = false;
    var im = S.d.querySelector('#oimg') || S.d.querySelector('#oimg2'); if (im) Promise.resolve(o.front ? 'img/t/' + o.code + '-F.jpg' : soon(o)).then(function (u) { im.src = u; });
    var ag = S.d.querySelector('#agree'); if (ag) ag.onchange = function () { S.agree = ag.checked; };
    var f = S.d.querySelector('#of'); if (f && S.step === 1) f.oninput = function (e) { if (e.target.id) S.f[e.target.id.slice(2)] = e.target.value; };
    if (S.step === 2) wirePay();
  }
  function accts() { return (O.PAY || []).filter(function (a) { return a.label && a.number; }); }
  function acctPanel(i) {
    var a = accts()[i]; if (!a) return '';
    return (a.qr ? '<img class="oqr" src="' + x(a.qr) + '" alt="QR code ' + x(a.label) + '">' : '<div class="onoqr">' + (a.kind === 'bank' ? '🏦' : '📲') + '</div>') +
      '<div class="oacc"><small>' + x(a.label) + '</small><b>' + x(a.name) + '</b><button class="cp" data-cp="' + i + '">' + x(a.number) + ' <span>📋 Copy</span></button></div>' +
      (a.kind === 'maya' ? '<details class="otier"><summary>📲 Galing GCash? Paano mag-send sa Maya</summary><ol><li>Buksan ang GCash</li><li>Pindutin ang <b>Transfer</b></li><li>Piliin ang <b>Transfer to Maya Wallet</b></li><li>Ilagay ang number at pangalan sa taas</li></ol></details>' : '');
  }
  function pay() {
    var c = S.cour, dp = dpFor(S.n, c, S.far), A = accts(); S.acct = S.acct || 0;
    return '<div class="odp sm"><small>' + (c === 'JNT' ? 'Full payment + shipping fee' : 'Downpayment') + ' · ' + x(S.o.code) + ' · ' + x(model(S.o)) + '</small><b>' + P(dp) + '</b></div>' +
      '<div class="obox"><h3>1 · I-send ang bayad dito</h3>' + (A.length ? '<div class="otabs">' + A.map(function (a, i) { return '<button data-acct="' + i + '" class="' + (a.kind || '') + (i === S.acct ? ' on' : '') + '">' + x(a.label) + '</button>'; }).join('') + '</div><div id="opanel" class="opanel">' + acctPanel(S.acct) + '</div>' : '<p>Paki-message po kami para sa account.</p>') + '</div>' +
      '<form id="of" novalidate><div class="obox"><h3>2 · Upload ang screenshot ng bayad</h3><label class="oup" id="upl"><input type="file" accept="image/*" id="shot"><span>📷 Tap para pumili</span></label>' +
      (c === 'LALA' ? '<h3 style="margin-top:12px">Google Maps screenshot ng location</h3><label class="oup" id="upm"><input type="file" accept="image/*" id="map"><span>🗺️ Tap para pumili</span></label>' : '') +
      '<p class="ps" style="margin:8px 0 0">⏱️ Paunahan: babasehan ang oras sa resibo. Kapag naunahan ka, ililipat namin ang DP sa ibang unit o ibabalik.</p></div>' +
      '<div class="err" hidden></div><div class="obar"><button type="button" class="btn o" data-x="prev">← Balik</button><button class="btn p" type="submit" id="osend">✅ Place order</button></div></form>' + trust();
  }
  function trust() {
    var v = (O.VLOGS || []).filter(Boolean).slice(0, 2);
    return '<details class="otier obox"><summary>💚 Reviews at vlogs ng Kitang Aya</summary>' +
      (C.FACEBOOK ? '<iframe class="ofb" title="Kitang Aya Facebook page" loading="lazy" src="https://www.facebook.com/plugins/page.php?href=' + encodeURIComponent(O.PAGE || C.FACEBOOK) + '&tabs=timeline&width=500&height=420&small_header=true&hide_cover=false&show_facepile=true"></iframe>' : '') +
      v.map(function (u) { return '<iframe class="ofv" title="Kitang Aya vlog" loading="lazy" allowfullscreen src="https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(u) + '&show_text=false&width=500"></iframe>'; }).join('') +
      (C.REVIEWS ? '<a class="btn l" style="width:100%;margin-top:8px" target="_blank" rel="noopener" href="' + x(C.REVIEWS) + '">⭐ Basahin ang reviews</a>' : '') + '</details>';
  }
  function shrink(file, cb) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var m = 1600, w = im.width, h = im.height, s = Math.min(1, m / Math.max(w, h)), cv = document.createElement('canvas'); cv.width = Math.round(w * s); cv.height = Math.round(h * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); cb(cv.toDataURL('image/jpeg', .82)); }; im.onerror = function () { cb(null); }; im.src = r.result; }; r.readAsDataURL(file); }
  function wirePay() {
    var d = S.d;
    [['shot', 'upl', 'shot'], ['map', 'upm', 'map']].forEach(function (z) { var i = d.querySelector('#' + z[0]); if (!i) return; i.onchange = function () { var lb = d.querySelector('#' + z[1]); lb.querySelector('span').textContent = '⏳ Inaayos ang photo…'; shrink(i.files[0], function (u) { S[z[2]] = u; lb.classList.toggle('ok', !!u); lb.querySelector('span').innerHTML = u ? '✅ Ready · tap to change' : '⚠ Hindi mabasa ang photo — subukan ulit'; if (u) lb.style.backgroundImage = 'url(' + u + ')'; }); }; });
    if (!d._payWired) d._payWired = 1, d.addEventListener('click', function (e) {
      var cp = e.target.closest('[data-cp]'); if (cp) { e.preventDefault(); var a = accts()[cp.dataset.cp]; copyTxt(String(a.number).replace(/\s/g, '')); toast('Copied: ' + a.number); return; }
      var t = e.target.closest('[data-acct]'); if (t && S) { S.acct = +t.dataset.acct; [].forEach.call(d.querySelectorAll('[data-acct]'), function (b) { b.classList.toggle('on', b === t); }); d.querySelector('#opanel').innerHTML = acctPanel(S.acct); }
    });
    var f = d.querySelector('#of'); f.oninput = function (e) { if (e.target.id) S.f[e.target.id.slice(2)] = e.target.value; };
    f.onsubmit = function (e) { e.preventDefault(); send(); };
  }
  function send() {
    var d = S.d, er = d.querySelector('.err'), c = S.cour, miss = FIELDS[c].filter(function (f) { return !String(S.f[f[0]] || '').trim(); });
    function bad(t) { er.hidden = false; er.textContent = t; er.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    if (!S.shot) return bad('Paki-upload po ang screenshot ng bayad.');
    if (miss.length) return bad('Kulang pa po: ' + miss.map(function (f) { return f[1]; }).join(', '));
    if (!/^(\+?63|0)9\d{9}$/.test(String(S.f.mobile).replace(/[^\d+]/g, ''))) return bad('Paki-check po ang contact number (hal. 0917 123 4567).');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(S.f.email || '').trim())) return bad('Paki-check po ang Gmail / email (hal. juan@gmail.com).');
    if (c === 'LALA' && !S.map) return bad('Paki-upload po ang screenshot ng location sa Google Maps.');
    er.hidden = true; var bt = d.querySelector('#osend'); bt.disabled = true; bt.innerHTML = '<span class="spin"></span> Sending… huwag isara';
    var o = S.o, body = { t: 'order', s: SID, code: o.code, item: model(o) + (o.storage ? ' ' + o.storage : ''), price: S.n, dp: dpFor(S.n, c, S.far), courier: COUR[c].t + ' · ' + COUR[c].tag, far: S.far, f: S.f, shot: S.shot, map: S.map, page: location.href };
    if (!URL_) { bt.disabled = false; bt.textContent = '✅ Place order'; return bad('Hindi pa naka-set ang order system. Paki-message po kami sa Messenger.'); }
    fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.sold && window.KA_SOLD) { window.KA_SOLD.hide([o.code]); } if (!j || !j.ok) throw new Error((j && j.error) || 'not saved'); S.id = j.id; ev('order_sent', o.code); flush(); S.step = 3; render();
    }).catch(function (e) { bt.disabled = false; bt.textContent = '✅ Place order'; bad('Hindi na-send (' + e.message + '). Subukan ulit, o i-message po kami kasama ang screenshot.'); });
  }
  function done() {
    var o = S.o, c = S.cour, p = phone();
    return '<div class="odone"><div class="big">✅</div><h2>DP RECEIVED — salamat, ka-kitang!</h2><p>Order no. <b>' + x(S.id || '') + '</b></p>' +
      '<p>Ichecheck ng staff ang bayad. <b>Para mas mabilis, i-message o tawagan kami:</b></p>' +
      '<div class="cta">' + (C.MESSENGER ? '<a class="btn l" target="_blank" rel="noopener" href="' + x(mUrl(o)) + '">💬 Message us on Messenger</a>' : '') + (p ? '<a class="btn o" href="tel:' + p + '">📞 Call ' + x(C.PHONE_SHOW || '') + '</a>' : '') + '</div>' +
      '<div class="obox" style="text-align:left"><h3>YOURS</h3>' + head().replace('id="oimg"', 'id="oimg2"') + '<p class="ps" style="margin:6px 0 0">Courier: <b>' + x(COUR[c].t) + '</b></p></div><button class="btn o" data-x="close" style="width:100%">Back to the shop</button></div>';
  }
  function act(e) {
    var a = e.target.closest('[data-x],[data-cour],[data-far]'); if (!a) return; var k = a.dataset.x;
    if (a.dataset.cour) { S.cour = a.dataset.cour; if (S.cour !== 'LALA') S.far = false; S.keep = true; var y = S.d.scrollTop; render(); S.d.scrollTop = y; var fm = S.d.querySelector('#of'); if (fm) fm.scrollIntoView({ behavior: 'smooth', block: 'start' }); ev('order_courier', S.o.code, S.cour); return; }
    if (a.dataset.far) { S.far = a.dataset.far === '1'; S.keep = true; var y2 = S.d.scrollTop; render(); S.d.scrollTop = y2; return; }
    if (k === 'close') { S.d.remove(); S = null; return; }
    if (k === 'prev') { S.step--; render(); }
    if (k === 'next') { if (S.step === 1 && !okDetails()) return; S.step++; render(); }
    if (k === 'tnc') { e.preventDefault(); var t = $e('div', 'pp otnc', '<div class="ppbar"><button class="back">← Balik sa order</button></div><iframe title="Terms and Conditions" src="' + x(O.TNC_PREVIEW || '') + '"></iframe>'); t.querySelector('.back').onclick = function () { t.remove(); }; document.body.appendChild(t); }
  }

  /* ── hook into the phone page: GET NOW button + stats ── */
  /* app.js calls this right after a phone page opens (d = the page element) */
  window.KA_AFTER_OPEN = function (o, PP) {
    if (!o || !PP) return;
    PP.setAttribute('data-code', o.code);   // Nov 30: SOLD check every time a phone page opens
    var KS = window.KA_SOLD; if (KS) { if (KS.set[o.code]) KS.mark(PP); else KS.ask([o.code]).then(function (l) { if (l.length) KS.hide(l); }); } CUR = { code: o.code, k: 0 }; ev('open', o.code);
    var pb = PP.querySelector('.pbig'); if (pb) { var nm = A.nice ? A.nice(model(o)) : model(o), tg = o.tags || [], rows = [];
      rows.push(['📱', 'Model', nm]);
      if (o.storage) rows.push(['💾', 'Memory · storage', x(o.storage)]);
      if (o.color) rows.push(['🎨', 'Kulay', x(A.nice ? A.nice(o.color) : o.color)]);
      if (/\b5G\b/i.test(nm)) rows.push(['📶', 'Network', '5G-ready']);
      if (tg.length) rows.push(['⭐', 'Best for', tg.map(function (t) { return x(t); }).join(' · ')]);
      rows.push(['🔍', 'Condition', /^\s*no issue/i.test(o.diag || '') ? 'Walang issue na nakita ng checker' : 'Nakalista sa ibaba — honest at kumpleto']);
      var sp = $e('div', 'ospecs', '<b class="osh">Tungkol sa unit na ito</b>' + rows.map(function (r) { return '<div><span>' + r[0] + ' ' + r[1] + '</span><b>' + r[2] + '</b></div>'; }).join(''));
      pb.parentNode.insertBefore(sp, pb.nextSibling); }
    var cta = PP.querySelector('.cta'); if (cta && num(o)) { var g = $e('button', 'btn get', '🛒 GET NOW · ' + x(o.code) + '<small>Secure it with a downpayment</small>'); g.onclick = function () { start(o); }; cta.insertBefore(g, cta.firstChild); }
    var dk = PP.querySelector('.dock [data-a=reserve]'); if (dk && num(o)) { dk.textContent = '🛒 GET NOW'; dk.dataset.a = ''; dk.onclick = function () { start(o); }; }
    var gm = PP.querySelector('#gm'); if (gm) { var seen = {}; gm.addEventListener('scroll', function () { var k = Math.round(gm.scrollLeft / gm.clientWidth); CUR.k = k; if (!seen[k]) { seen[k] = 1; ev('photo', o.code, k); } }); }
  };
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href]'); if (!a) return; var h = a.getAttribute('href') || '';
    if (/m\.me|messenger|facebook\.com\/messages/.test(h)) ev('msg', CUR.code, CUR.k); else if (/^tel:/.test(h)) ev('call', CUR.code, CUR.k); }, true);
  var A = window.KA_APP || {}, num = A.num, model = A.model, phone = A.phone, condRows = A.condRows, copyTxt = A.copyTxt, mUrl = A.mUrl, toast = A.toast, specs = A.specs, save = A.save, soon = A.soon;
  window.KA_ORDER = { start: start, dpFor: dpFor };
})();

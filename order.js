/* Kitang Aya · GET NOW ordering + visitor stats (Nov 26).
 * Flow (Dec 7 v3): 1 Review (photos · condition · terms) → 2 Pay DP (QR · screenshot) → 3 Delivery (courier · address) → 4 Done · NAUNAHAN screen when sold.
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
    LALA: { i: '', t: 'LALAMOVE', tag: 'Same-day · Metro Manila', d: 'We are in <b>Batasan Hills, Quezon City</b>. If you are near, Lalamove is best: <b>same-day delivery</b>. Pay the balance to the rider (cash or GCash).' },
    LBC: { i: '', t: 'LBC Cash on Pickup', tag: 'Province', d: 'For province buyers. We ship to the <b>LBC branch nearest you</b> and you pay the balance there. You get a <b>receipt and tracking</b>. Pick it up once it says READY TO PICKUP.' },
    JNT: { i: '', t: 'J&T Express', tag: 'Door to door', d: 'Door-to-door, <b>full payment first</b> (plus shipping fee). No COD for J&T yet, so the rider will <b>not collect anything</b>.' },
    PICK: { i: '', t: 'Pickup sa store', tag: 'Batasan Hills, QC', d: 'Visit us in <b>Batasan Hills, Quezon City</b>. See and test the unit yourself before paying the balance. Just pick your visit date.' }
  };
  var EM = ['email', 'GMAIL / EMAIL (we send your order details here)'];
  var FIELDS = {
    LBC: [['name', 'FULL NAME (same as your valid ID)'], ['mobile', 'CONTACT NUMBER'], ['branch', 'NEAREST LBC BRANCH'], EM],
    LALA: [['name', 'FULL NAME'], ['mobile', 'CONTACT NUMBER'], ['address', 'ADDRESS (searchable on the Lalamove map)'], EM],
    JNT: [['name', 'NAME'], ['mobile', 'CONTACT NUMBER'], ['house', 'HOUSE NUMBER'], ['street', 'STREET / PUROK'], ['brgy', 'BARANGAY'], ['city', 'CITY'], ['prov', 'PROVINCE'], ['landmark', 'LANDMARK (known place near you)'], EM],
    PICK: [['name', 'NAME'], ['mobile', 'CONTACT NUMBER'], EM, ['address', 'ADDRESS'], ['visit', 'DATE OF VISIT']]
  };
  var NOTES = {
    LBC: ['Shipping fee is paid by the buyer, para sulit pa rin ang price.', '<b>Name must match your valid ID</b>. LBC checks it before release.', 'If you are below 18, use the name of a guardian with a valid ID.'],
    LALA: ['Delivery fee is paid by the buyer.', 'Address must be <b>exact on the map</b> since the rider follows it. Please upload a Google Maps screenshot too.', 'Cut-off 10:00 PM · Booking 2:00 to 9:00 PM (first order, first shipment).'],
    JNT: ['Shipping fee is paid before we ship. The rider will not collect anything.', 'Please give a complete and correct address. A returned parcel due to wrong address has an extra fee.', 'Cut-off 10:00 PM · after cut-off, next batch within 48 hours.'],
    PICK: ['Please bring a valid ID.', 'We will message you once the unit is ready on your visit date.']
  };
  function feel(a) { return '<div class="ofeel">' + a.map(function (t) { return '<div><i>' + t[0] + '</i><p><b>' + t[1] + '</b>' + t[2] + '</p></div>'; }).join('') + '</div>'; }
  function tiles(a) { return '<div class="otiles">' + a.map(function (t) { return '<div><i>' + t[0] + '</i><b>' + t[1] + '</b>' + (t[2] ? '<span>' + t[2] + '</span>' : '') + '</div>'; }).join('') + '</div>'; }
  function chips(a, c) { return '<ul class="ochips' + (c ? ' ' + c : '') + '">' + a.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; }

  /* ── the GET NOW flow ── */
  var S = null;
  function start(o) {
    if (!o) return; var wasSold = !!(window.KA_SOLD && window.KA_SOLD.set[o.code]); ev('order_start', o.code);
    var n = num(o); S = { o: o, n: n, step: 1, cour: '', far: false, agree: false, f: {}, shot: null, map: null };
    var d = $e('div', 'pp ord'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Order ' + o.code);
    d.innerHTML = '<div class="ppbar"><button class="back" data-x="close">← Back to phone</button><span class="sp"></span><img class="olg" src="assets/logo.png" alt="Kitang Aya Phoneshop"></div><div class="ppin"><div class="ostep" id="ost"></div><div class="olay"><aside id="oside"></aside><div class="osheet" id="osheet"><div class="ohandle" id="ohandle" aria-hidden="true"><i></i></div><div id="obody"></div></div></div></div>';
    document.body.appendChild(d); S.d = d; d.onclick = act; render(); if (wasSold) gone();
  }
  /* Dec 7 (v3) · CHECKOUT: 1 Review (photos · full condition · terms agreed) → 2 Pay DP (QR · screenshot) → 3 Delivery (courier · address) → 4 Done.
     Positive urgency (1 unit, first verified DP wins, live availability every 20 s) + reassurance (DP moves or is refunded if someone wins first). */
  var STEPS = ['Review', 'Pay DP', 'Delivery'], DONE = 4;
  function bar() { var I = ['eye', 'wallet', 'truck']; return '<div class="obarline"><i style="width:' + ((S.step - 1) / (STEPS.length - 1) * 100) + '%"></i></div>' + STEPS.map(function (t, i) { return '<span class="' + (i + 1 < S.step ? 'ok' : i + 1 === S.step ? 'on' : '') + '">' + ic(i + 1 < S.step ? 'check' : I[i]) + t + '</span>'; }).join(''); }
  function head() { var o = S.o; return '<div class="oitem"><img id="oimg" alt=""><div><div class="oc">' + x(o.code) + '</div><b>' + x(model(o)) + '</b><div class="ps">' + x(specs(o)) + '</div><div class="op">' + (S.n ? P(S.n) : 'Price on request') + '</div></div></div>'; }
  function live() { return '<div class="olive" id="olive"><i></i><span>Available · ' + (S.checked ? 'checked ' + S.checked : 'checking now…') + '</span></div>'; }
  function upl(id, lab, txt, has) { return '<label class="oup' + (has ? ' ok' : '') + '" id="' + lab + '"' + (has ? ' style="background-image:url(' + has + ')"' : '') + '><input type="file" accept="image/*" id="' + id + '"><span>' + (has ? '✓ Uploaded · tap to change' : txt) + '</span></label>'; }
  function conds(o) { var l = (window.kpCondLines ? kpCondLines(o) : []).filter(function (t) { return !/^no issue/i.test(t); }); return l; }
  /* Dec 7 (v4) · the unit stays in view: left column on desktop, top card on phone (compact after step 1) */
  var ICON = { eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 15h2"/>', up: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>', pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>' };
  function ic(k) { return '<i class="oi oi-' + k + '" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICON[k] + '</svg></i>'; }
  function side() {
    var o = S.o, ph = o.front ? ['F', 'B'].map(function (k) { return '<a href="img/f/' + x(o.code) + '-' + k + '.jpg" target="_blank" rel="noopener"><img src="img/t/' + x(o.code) + '-' + k + '.jpg" alt="' + (k === 'F' ? 'Front' : 'Back') + ' photo" loading="lazy" onerror="this.parentNode.remove()"><span>' + (k === 'F' ? 'Front' : 'Back') + '</span></a>'; }).join('') : '';
    return '<div class="ourge"><b><span class="fire">🔥</span> One unit only · paunahan</b><span>First <b>verified downpayment</b> gets this phone.</span></div>' + live() +
      '<div class="o3d" id="o3d"><div class="o3in"><div class="oglare"></div>' + head() + (ph ? '<div class="ophs">' + ph + '</div>' : '') + '</div></div>' +
      '<div class="otrust"><span>' + ic('check') + 'Checked &amp; tested</span><span>' + ic('shield') + 'Up to 7-day warranty</span><span>' + ic('eye') + 'Real photos</span><span>' + ic('bolt') + 'DP refundable kung maunahan</span></div>';
  }
  function review() {
    var o = S.o, l = conds(o), dp = dpFor(S.n, '', false), ph = o.front ? ['F', 'B'].map(function (k) { return '<a href="img/f/' + x(o.code) + '-' + k + '.jpg" target="_blank" rel="noopener"><img src="img/t/' + x(o.code) + '-' + k + '.jpg" alt="' + (k === 'F' ? 'Front' : 'Back') + ' photo" loading="lazy" onerror="this.parentNode.remove()"><span>' + (k === 'F' ? 'Front' : 'Back') + '</span></a>'; }).join('') : '';
    return '' +
      '<div class="obox"><h3>' + ic('eye') + 'Condition <small>· checked by our team</small></h3>' +
        (l.length ? '<ul class="ocond">' + l.map(function (t) { return '<li>' + x(t) + '</li>'; }).join('') + '</ul><p class="ps" style="margin:8px 0 0">All issues are listed here. Ito lang ang issue na nakita namin, wala kaming tinatago.</p>'
          : '<ul class="ocond ok"><li>No issue found · fully working</li></ul>') + '</div>' +
            '<div class="obox"><h3>' + ic('shield') + 'Terms &amp; warranty</h3><ul class="onotes"><li><b>Downpayment</b> reserves the unit. Balance is paid on delivery or pickup.</li><li><b>Warranty</b> up to 7 days for issues <b>not</b> listed in the condition above.</li><li>The <b>listed condition</b> is accepted when you buy.</li><li><b>Paunahan:</b> the time on the receipt is the basis. If someone else gets verified first, we move your DP to another unit or refund it.</li></ul>' +
        '<button type="button" class="lnk" data-x="tread">' + (S.tread ? 'Hide full Terms &amp; Conditions' : 'Read the full Terms &amp; Conditions') + '</button>' + (S.tread ? '<iframe class="otnci" title="Terms and Conditions" src="' + x(O.TNC_PREVIEW || '') + '"></iframe>' : '') +
        '<label class="ochk big"><input type="checkbox" id="agree"' + (S.agree ? ' checked' : '') + '><span>I have read and I agree to the <b>Terms &amp; Conditions</b> and warranty of Kitang Aya, including the listed condition of this unit.</span></label></div>' +
      '<div class="err" hidden></div><div class="obar"><div class="onext" id="onext"></div><div><small>Downpayment to reserve</small><b>' + P(dp) + '</b></div><button class="btn p shine" data-x="next">Reserve this unit <span class="arr">→</span></button></div>';
  }
  function payStep() {
    var A = accts(), dp = dpFor(S.n, '', false); S.acct = S.acct || 0;
    return '<div class="odp"><small>Send this downpayment</small><b>' + P(dp) + '</b><small>Balance ' + P(Math.max(0, S.n - dp)) + ' · pay on delivery or pickup</small></div>' +
      '<div class="obox"><h3>' + ic('wallet') + 'Choose where to send</h3>' + (A.length ? '<div class="otabs">' + A.map(function (a, i) { return '<button data-acct="' + i + '" class="' + (a.kind || '') + (i === S.acct ? ' on' : '') + '">' + x(a.label) + '</button>'; }).join('') + '</div><div id="opanel" class="opanel">' + acctPanel(S.acct) + '</div>' : '<p>Please message us for the account.</p>') + '</div>' +
      '<div class="obox"><h3>' + ic('up') + 'Upload your payment screenshot</h3>' + upl('shot', 'upl', 'Tap to choose screenshot', S.shot) + '<p class="ps" style="margin:8px 0 0">Kapag na-verify na namin, sa\'yo na ang unit 💪 Kung maunahan ka, ililipat namin ang DP mo o ire-refund.</p></div>' +
      '<div class="err" hidden></div><div class="obar"><div class="onext" id="onext"></div><button type="button" class="btn o" data-x="prev">← Back</button><button class="btn p shine" data-x="next">I sent my DP <span class="arr">→</span></button></div>';
  }
  function details() {
    var c = S.cour;
    return '<div class="osent"><b>Got your screenshot.</b> Last step: how do you want to receive it?</div>' +
      '<div class="obox"><h3>' + ic('truck') + 'How do you want to receive it?</h3><div class="ocgrid">' + Object.keys(COUR).map(function (k) { var q = COUR[k]; return '<button type="button" class="ocour' + (c === k ? ' on' : '') + '" data-cour="' + k + '"><b>' + q.t + '</b><small>' + q.tag + '</small></button>'; }).join('') + '</div>' +
      (c ? '<details class="otier"><summary>How ' + COUR[c].t + ' works</summary><p>' + COUR[c].d + '</p><ul class="onotes">' + NOTES[c].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></details>' : '') +
      (c === 'LALA' ? '<div class="opts" style="margin-top:8px"><button type="button" data-far="0" class="' + (!S.far ? 'on' : '') + '">Metro Manila</button><button type="button" data-far="1" class="' + (S.far ? 'on' : '') + '">Outside Metro Manila</button></div>' : '') +
      (c === 'JNT' ? '<div class="opaid">J&amp;T needs full payment first (plus shipping fee). We will message you for the remaining amount before shipping.</div>' : '') +
      (c === 'LALA' && S.far && S.n <= 5000 ? '<div class="opaid">Outside Metro Manila, Lalamove DP is ₱1,000. We will message you for the ₱500 difference.</div>' : '') + '</div>' +
      (c ? '<form class="form" id="of" novalidate><div class="obox"><h3>' + ic('pin') + (c === 'PICK' ? 'Your details and visit date' : 'Where do we send it?') + '</h3>' + FIELDS[c].map(function (f) {
        return '<label for="o_' + f[0] + '">' + x(f[1]) + '</label><input id="o_' + f[0] + '" ' + (f[0] === 'email' ? 'type="email" inputmode="email" autocomplete="email"' : f[0] === 'mobile' ? 'type="tel" inputmode="tel" autocomplete="tel"' : f[0] === 'visit' ? 'type="date"' : f[0] === 'name' ? 'autocomplete="name"' : '') + ' value="' + x(S.f[f[0]] || '') + '">'; }).join('') +
        (c === 'LALA' ? '<label>GOOGLE MAPS SCREENSHOT OF YOUR LOCATION</label>' + upl('map', 'upm', 'Tap to choose screenshot', S.map) : '') + '</div>' +
        '<div class="err" hidden></div><div class="obar"><div class="onext" id="onext"></div><button type="button" class="btn o" data-x="prev">← Back</button><button class="btn p shine" type="submit" id="osend">Place order</button></div></form>'
        : '<div class="obar"><div class="onext" id="onext"></div><button type="button" class="btn o" data-x="prev">← Back</button></div>') + trust();
  }
  /* Dec 7 (v4) · Grab-style guidance: the bar always says what to do next; the button lights up when ready; a wrong tap points at what is missing */
  function lab(f) { var t = f[1].split('(')[0].trim().toLowerCase(); return t.replace(/gmail \/ email/, 'email'); }
  function guide() {
    var g = S && S.d.querySelector('#onext'); if (!g) return; var t = '', ok = false, c = S.cour;
    if (S.step === 1) { ok = S.agree; t = ok ? 'All set. Tap <b>Reserve this unit</b>' : 'Next: check the condition, then tick <b>I agree</b>'; }
    if (S.step === 2) { ok = !!S.shot; t = ok ? 'Screenshot added. Tap <b>I sent my DP</b>' : 'Next: send <b>' + P(dpFor(S.n, '', false)) + '</b>, then upload the screenshot'; }
    if (S.step === 3) { if (!c) t = 'Next: choose how you want to receive it';
      else { var miss = FIELDS[c].filter(function (f) { return !String(S.f[f[0]] || '').trim(); }); if (!miss.length && c === 'LALA' && !S.map) t = 'Next: upload your <b>Google Maps screenshot</b>';
        else if (miss.length) t = 'Next: fill in <b>' + x(lab(miss[0])) + '</b>' + (miss.length > 1 ? ' · ' + (miss.length - 1) + ' more' : '');
        else { ok = true; t = 'Ready. Tap <b>Place order</b>'; } } }
    g.className = 'onext' + (ok ? ' ok' : ''); g.innerHTML = '<i></i><span>' + t + '</span>';
    var bt = S.d.querySelector('.obar .btn.p'); if (bt) bt.classList.toggle('dim', !ok);
  }
  function flash(sel) { var el = S.d.querySelector(sel); if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.remove('oflash'); void el.offsetWidth; el.classList.add('oflash'); }
  function drag() {   // phone: drag the sheet up to shrink the unit card, down to see it again
    var h = S.d.querySelector('#ohandle'), sh = S.d.querySelector('#osheet'), sd = S.d.querySelector('#oside'); if (!h || h._w) return; h._w = 1; var y0 = null;
    h.onpointerdown = function (e) { y0 = e.clientY; h.setPointerCapture(e.pointerId); sh.style.transition = 'none'; };
    h.onpointermove = function (e) { if (y0 == null) return; sh.style.transform = 'translateY(' + Math.max(-60, Math.min(60, e.clientY - y0)) + 'px)'; };
    h.onpointerup = h.onpointercancel = function (e) { if (y0 == null) return; var dy = e.clientY - y0; y0 = null; sh.style.transition = ''; sh.style.transform = '';
      if (dy < -30) sd.classList.add('mini'); else if (dy > 30) sd.classList.remove('mini'); else sd.classList.toggle('mini'); };
  }
  function okStep() {
    var er = S.d.querySelector('.err'); function bad(t) { er.hidden = false; er.textContent = t; er.scrollIntoView({ behavior: 'smooth', block: 'center' }); return false; }
    if (S.step === 1 && !S.agree) { flash('.ochk.big'); return bad('Please tick "I have read and I agree" to continue.'); }
    if (S.step === 2 && !S.shot) { flash('#upl'); return bad('Please upload your payment screenshot so we can reserve it for you.'); }
    er.hidden = true; return true;
  }
  /* availability check every 20 s while the checkout is open */
  function poll() { if (!S || S.step === DONE || !window.KA_SOLD) return; var code = S.o.code;
    window.KA_SOLD.ask([code]).then(function (l) { if (!S || S.o.code !== code) return; if (l.indexOf(code) >= 0) { window.KA_SOLD.hide(l); gone(); return; }
      S.checked = new Date().toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit', second: '2-digit' }); var lv = S.d.querySelector('#olive span'); if (lv) lv.textContent = 'Available · checked ' + S.checked; }); }
  /* NAUNAHAN: the unit is gone (a DP was verified) → lively, polite, and 3 closest phones right away */
  function gone() { if (!S || S.step === DONE || S.gone) return; S.gone = 1; clearInterval(S.t); ev('order_gone', S.o.code);
    var paid = !!S.shot;
    S.d.querySelector('#ost').innerHTML = ''; S.d.querySelector('#oside').innerHTML = ''; S.d.querySelector('.olay').classList.add('one'); S.d.querySelector('#obody').innerHTML = window.KA_GONE ? window.KA_GONE(S.o, paid) : '<h2>Naunahan ka na </h2>'; S.d.scrollTop = 0; }
  function render() {
    var o = S.o, b = '';
    if (S.step === 1) b = review();
    if (S.step === 2) b = payStep();
    if (S.step === 3) b = details();
    if (S.step === DONE) b = done();
    S.d.querySelector('#ost').innerHTML = S.step < DONE ? bar() : ''; var sd = S.d.querySelector('#oside'); if (S.step < DONE) { if (!sd.firstChild) sd.innerHTML = side(); sd.className = S.step > 1 ? 'mini' : ''; } else sd.innerHTML = ''; S.d.querySelector('.olay').classList.toggle('one', S.step === DONE); S.d.classList.toggle('fin', S.step === DONE); S.d.querySelector('#obody').innerHTML = b; if (!S.keep) { S.d.querySelector('.ppin').scrollTop = 0; S.d.scrollTop = 0; } S.keep = false;
    var im = S.d.querySelector('#oimg') || S.d.querySelector('#oimg2'); if (im) Promise.resolve(o.front ? 'img/t/' + o.code + '-F.jpg' : soon(o)).then(function (u) { im.src = u; });
    var ag = S.d.querySelector('#agree'); if (ag) ag.onchange = function () { S.agree = ag.checked; guide(); };
    var c3 = S.d.querySelector('#o3d'); if (c3) { var tilt = function (rx, ry) { c3.firstChild.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)'; c3.firstChild.style.setProperty('--gx', (50 + ry * 4) + '%'); c3.firstChild.style.setProperty('--gy', (50 - rx * 4) + '%'); };   // 3D card: follows the finger / mouse / phone tilt, gently
      c3.onpointermove = function (e) { var r = c3.getBoundingClientRect(); tilt(((e.clientY - r.top) / r.height - .5) * -10, ((e.clientX - r.left) / r.width - .5) * 12); }; c3.onpointerleave = function () { tilt(4, -6); };
      if (!S.gyro && window.DeviceOrientationEvent) { S.gyro = function (e) { var k = S && S.d.querySelector('#o3d'); if (!k || e.beta == null) return; k.firstChild.style.transform = 'rotateX(' + Math.max(-8, Math.min(8, (e.beta - 45) / 4)) + 'deg) rotateY(' + Math.max(-10, Math.min(10, e.gamma / 3)) + 'deg)'; }; window.addEventListener('deviceorientation', S.gyro); } }
    var bd = S.d.querySelector('#obody'); bd.classList.remove('oflip'); void bd.offsetWidth; bd.classList.add('oflip');
    wirePay(); drag(); guide();
    if (!S.d._gw) { S.d._gw = 1; S.d.addEventListener('input', function () { setTimeout(guide, 0); }); S.d.addEventListener('change', function () { setTimeout(guide, 50); setTimeout(guide, 1500); }); }
    if (S.step < DONE && !S.t) { S.t = setInterval(poll, 20000); poll(); }
    if (S.step === DONE && S.t) { clearInterval(S.t); S.t = null; }
    if (S.step === DONE && !S.cd) countdown();
  }
  function accts() { return (O.PAY || []).filter(function (a) { return a.label && a.number; }); }
  function acctPanel(i) {
    var a = accts()[i]; if (!a) return '';
    return (a.qr ? '<img class="oqr" src="' + x(a.qr) + '" alt="QR code ' + x(a.label) + '">' : '<div class="onoqr">' + (a.kind === 'bank' ? '' : '') + '</div>') +
      '<div class="oacc"><small>' + x(a.label) + '</small><b>' + x(a.name) + '</b><button class="cp" data-cp="' + i + '">' + x(a.number) + ' <span>Copy</span></button></div>' +
      (a.kind === 'maya' ? '<details class="otier"><summary>Galing GCash? Paano mag-send sa Maya</summary><ol><li>Buksan ang GCash</li><li>Pindutin ang <b>Transfer</b></li><li>Piliin ang <b>Transfer to Maya Wallet</b></li><li>Ilagay ang number at pangalan sa taas</li></ol></details>' : '');
  }
  function trust() {
    var v = (O.VLOGS || []).filter(Boolean).slice(0, 2);
    return '<details class="otier obox"><summary>Reviews at vlogs ng Kitang Aya</summary>' +
      (C.FACEBOOK ? '<iframe class="ofb" title="Kitang Aya Facebook page" loading="lazy" src="https://www.facebook.com/plugins/page.php?href=' + encodeURIComponent(O.PAGE || C.FACEBOOK) + '&tabs=timeline&width=500&height=420&small_header=true&hide_cover=false&show_facepile=true"></iframe>' : '') +
      v.map(function (u) { return '<iframe class="ofv" title="Kitang Aya vlog" loading="lazy" allowfullscreen src="https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(u) + '&show_text=false&width=500"></iframe>'; }).join('') +
      (C.REVIEWS ? '<a class="btn l" style="width:100%;margin-top:8px" target="_blank" rel="noopener" href="' + x(C.REVIEWS) + '">Basahin ang reviews</a>' : '') + '</details>';
  }
  function shrink(file, cb) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var m = 1600, w = im.width, h = im.height, s = Math.min(1, m / Math.max(w, h)), cv = document.createElement('canvas'); cv.width = Math.round(w * s); cv.height = Math.round(h * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); cb(cv.toDataURL('image/jpeg', .82)); }; im.onerror = function () { cb(null); }; im.src = r.result; }; r.readAsDataURL(file); }
  function wirePay() {
    var d = S.d;
    [['shot', 'upl', 'shot'], ['map', 'upm', 'map']].forEach(function (z) { var i = d.querySelector('#' + z[0]); if (!i) return; i.onchange = function () { var lb = d.querySelector('#' + z[1]); lb.querySelector('span').textContent = 'Preparing photo…'; shrink(i.files[0], function (u) { S[z[2]] = u; lb.classList.toggle('ok', !!u); lb.querySelector('span').innerHTML = u ? 'Ready · tap to change' : 'Could not read the photo. Please try again.'; if (u) lb.style.backgroundImage = 'url(' + u + ')'; guide(); }); }; });
    if (!d._payWired) d._payWired = 1, d.addEventListener('click', function (e) {
      var cp = e.target.closest('[data-cp]'); if (cp) { e.preventDefault(); var a = accts()[cp.dataset.cp]; copyTxt(String(a.number).replace(/\s/g, '')); toast('Copied: ' + a.number); return; }
      var t = e.target.closest('[data-acct]'); if (t && S) { S.acct = +t.dataset.acct; [].forEach.call(d.querySelectorAll('[data-acct]'), function (b) { b.classList.toggle('on', b === t); }); d.querySelector('#opanel').innerHTML = acctPanel(S.acct); }
    });
    var f = d.querySelector('#of'); if (!f) return; f.oninput = function (e) { if (e.target.id) S.f[e.target.id.slice(2)] = e.target.value; };
    f.onsubmit = function (e) { e.preventDefault(); send(); };
  }
  function send() {
    var d = S.d, er = d.querySelector('.err'), c = S.cour, miss = FIELDS[c].filter(function (f) { return !String(S.f[f[0]] || '').trim(); });
    function bad(t) { er.hidden = false; er.textContent = t; er.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    if (!S.shot) return bad('Please upload your payment screenshot (step 2).');
    if (miss.length) { flash('#o_' + miss[0][0]); return bad('Please fill in: ' + miss.map(function (f) { return f[1]; }).join(', ')); }
    if (!/^(\+?63|0)9\d{9}$/.test(String(S.f.mobile).replace(/[^\d+]/g, ''))) return bad('Please check your contact number (e.g. 0917 123 4567).');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(S.f.email || '').trim())) return bad('Please check your Gmail / email (e.g. juan@gmail.com).');
    if (c === 'LALA' && !S.map) return bad('Please upload a Google Maps screenshot of your location.');
    er.hidden = true; var bt = d.querySelector('#osend'); bt.disabled = true; bt.innerHTML = '<span class="spin"></span> Sending… please don\'t close';
    var o = S.o, body = { t: 'order', s: SID, code: o.code, item: model(o) + (o.storage ? ' ' + o.storage : ''), price: S.n, dp: dpFor(S.n, '', false), courier: COUR[c].t + ' · ' + COUR[c].tag, far: S.far, f: S.f, shot: S.shot, map: S.map, tnc: S.agree ? 'AGREED ' + new Date().toLocaleString('en-PH') : '', page: location.href };
    if (!URL_) { bt.disabled = false; bt.textContent = 'Place order'; return bad('Order system is not ready. Please message us on Messenger.'); }
    fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.sold && window.KA_SOLD) { window.KA_SOLD.hide([o.code]); } if (!j || !j.ok) throw new Error((j && j.error) || 'not saved'); S.id = j.id; ev('order_sent', o.code); flush(); try { var mine = JSON.parse(localStorage.getItem('ka_mine') || '[]'); mine.push(o.code); localStorage.setItem('ka_mine', JSON.stringify(mine.slice(-30))); } catch (z) {} S.step = DONE; render();
    }).catch(function (e) { bt.disabled = false; bt.textContent = 'Place order'; bad('Not sent (' + e.message + '). Please try again, or message us with your screenshot.'); });
  }
  /* Dec 7 · after ordering: Messenger opens by itself with a ready message (so the shop knows who sent the DP) + the buyer is signed in to My orders on this phone */
  function hiMsg() { var o = S.o, a = accts()[S.acct || 0];
    return 'Hi Kitang Aya! Nag-order po ako sa website.\nOrder no.: ' + (S.id || '') + '\nItem: ' + o.code + ' · ' + model(o) + (o.storage ? ' ' + o.storage : '') + '\nNakapag-DP na po ako ng ' + P(dpFor(S.n, '', false)) + (a ? ' via ' + a.label : '') + '.\nName: ' + (S.f.name || '') + '\nPaki-verify po. Salamat!'; }
  function msgrUrl(t) { return C.MESSENGER ? C.MESSENGER + (C.MESSENGER.indexOf('?') < 0 ? '?' : '&') + 'text=' + encodeURIComponent(t) : ''; }
  function done() {
    var o = S.o, c = S.cour, p = phone(), mu = msgrUrl(hiMsg());
    try { localStorage.setItem('ka_acct', JSON.stringify({ m: S.f.mobile || '', e: S.f.email || '' })); } catch (e) {}
    return '<div class="odone"><div class="okring">' + ic('check') + '</div><h2>Order sent! One last step.</h2><p>Order no. <b>' + x(S.id || '') + '</b></p>' +
      (mu ? '<div class="omsg"><b>Message us on Messenger</b> so we can verify your DP right away. Ready na ang message, i-send mo lang.' +
        '<a class="btn p shine big" id="ogoM" href="' + x(mu) + '" target="_blank" rel="noopener">Open Messenger <span class="arr">→</span></a><div class="ocount" id="ocount">Opening Messenger in <b>5</b>… <button class="lnk" data-x="stay">Stay here</button></div></div>' : '') +
      '<div class="obox" style="text-align:left"><h3>' + ic('eye') + 'Track your order</h3><p class="ps" style="margin:0 0 10px">You are signed in on this phone with your mobile number and email. Check your order status anytime in <b>My orders</b>.</p><button class="btn o" data-x="myorders" style="width:100%">View My orders</button></div>' +
      '<div class="obox" style="text-align:left"><h3>Your order</h3>' + head().replace('id="oimg"', 'id="oimg2"') + '<p class="ps" style="margin:6px 0 0">Courier: <b>' + x(COUR[c].t) + '</b></p></div>' +
      (p ? '<p class="ps">Questions? Call <a href="tel:' + p + '">' + x(C.PHONE_SHOW || '') + '</a></p>' : '') + '<button class="btn o" data-x="close" style="width:100%">Back to the shop</button></div>';
  }
  function countdown() { var el = S && S.d.querySelector('#ocount'), a = S && S.d.querySelector('#ogoM'); if (!el || !a) return; var n = 5;
    S.cd = setInterval(function () { n--; var b = el.querySelector('b'); if (b) b.textContent = n; if (n <= 0) { clearInterval(S.cd); el.innerHTML = 'If Messenger did not open, tap the button above.'; ev('order_msgr', S.o.code); location.href = a.href; } }, 1000); }

  /* ── MY ORDERS · sign in with the mobile number + email used when ordering ── */
  var STAT = [[/CANCEL|REFUND/i, 'Cancelled', 'x'], [/NOT PAID|FAKE/i, 'Payment not found · please message us', 'x'], [/ENCODED|SHIP|DONE|RELEASED/i, 'Confirmed · preparing your unit', 3], [/VERIFIED|RESERVED/i, 'DP verified · unit reserved for you', 2], [/./, 'Checking your downpayment', 1]];
  function stat(s) { for (var i = 0; i < STAT.length; i++) if (STAT[i][0].test(s || 'NEW')) return STAT[i]; return STAT[4]; }
  function acct() { try { return JSON.parse(localStorage.getItem('ka_acct') || 'null'); } catch (e) { return null; } }
  function myOrders() {
    if (S && S.d) { clearInterval(S.t); clearInterval(S.cd); S.d.remove(); S = null; }
    var d = $e('div', 'pp ord mo'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'My orders');
    d.innerHTML = '<div class="ppbar"><button class="back" data-mo="close">← Back to shop</button><span class="sp"></span><img class="olg" src="assets/logo.png" alt="Kitang Aya Phoneshop"></div><div class="ppin" style="max-width:640px"><h2 class="moh">' + ic('eye') + 'My orders</h2><div id="mob"></div></div>';
    document.body.appendChild(d); try { history.replaceState(null, '', '#MYORDERS'); } catch (e) {}
    var b = d.querySelector('#mob'), A = acct();
    function login(msg) {
      b.innerHTML = '<div class="obox"><p style="margin:0 0 12px">Sign in with the <b>mobile number and email</b> you used when you ordered.</p>' + (msg ? '<div class="err">' + x(msg) + '</div>' : '') +
        '<form id="mof" class="form" novalidate><label for="mom">MOBILE NUMBER</label><input id="mom" type="tel" inputmode="tel" autocomplete="tel" value="' + x(A && A.m || '') + '" placeholder="0917 123 4567"><label for="moe">EMAIL</label><input id="moe" type="email" inputmode="email" autocomplete="email" value="' + x(A && A.e || '') + '" placeholder="juan@gmail.com">' +
        '<label class="mokeep"><input type="checkbox" id="mok" checked><span>Keep me signed in on this phone</span></label><button class="btn p shine" style="width:100%" type="submit">See my orders <span class="arr">→</span></button></form></div>';
      b.querySelector('#mof').onsubmit = function (e) { e.preventDefault(); var m = b.querySelector('#mom').value.trim(), em = b.querySelector('#moe').value.trim(); A = { m: m, e: em };
        if (b.querySelector('#mok').checked) try { localStorage.setItem('ka_acct', JSON.stringify(A)); } catch (x2) {} load(); };
    }
    function load() {
      b.innerHTML = '<div class="obox" style="text-align:center">Loading your orders…</div>';
      if (!URL_) return login('Order tracking is not available right now. Please message us.');
      fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ t: 'track', mobile: A.m, email: A.e }) }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok) return login((j && j.error) || 'Could not load. Please try again.');
        var L = j.orders || [];
        b.innerHTML = '<div class="moacct"><span>Signed in · ' + x(String(A.m).replace(/\D/g, '').replace(/^(\d{4})\d+(\d{3})$/, '$1 ••• $2')) + '</span><button class="lnk" data-mo="refresh">Refresh</button><button class="lnk" data-mo="out">Sign out</button></div>' +
          (L.length ? L.map(function (q) { var s = stat(q.status), lv = s[2], steps = ['Order received', 'DP verified', 'Preparing / shipping'];
            return '<div class="obox mocard"><div class="mot"><img src="img/t/' + x(q.code) + '-F.jpg" alt="" onerror="this.style.visibility=\'hidden\'"><div><div class="oc">' + x(q.id) + '</div><b>' + x(q.item || q.code) + '</b><div class="ps">' + x(q.code) + ' · ' + P(q.price) + ' · DP ' + P(q.dp) + '</div><div class="ps">' + x(q.courier) + (q.when ? ' · ' + new Date(q.when).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }) : '') + '</div></div></div>' +
              '<div class="most' + (lv === 'x' ? ' bad' : '') + '"><i></i>' + x(s[1]) + '</div>' +
              (lv === 'x' ? '' : '<ol class="motl">' + steps.map(function (t, k) { return '<li class="' + (k + 1 < lv ? 'ok' : k + 1 === lv ? 'on' : '') + '">' + t + '</li>'; }).join('') + '</ol>') +
              '<a class="btn l" target="_blank" rel="noopener" href="' + x(msgrUrl('Hi Kitang Aya! Follow up po sa order ko: ' + q.id + ' (' + q.code + ').')) + '">Message us about this order</a></div>'; }).join('')
            : '<div class="obox" style="text-align:center"><p>No orders found for this mobile number and email.</p><p class="ps">Use the same mobile number and email you typed when you ordered.</p><button class="btn o" data-mo="out">Try again</button></div>');
      }).catch(function () { login('Could not connect. Please check your internet and try again.'); });
    }
    d.onclick = function (e) { var t = e.target.closest('[data-mo]'); if (!t) return; var k = t.dataset.mo;
      if (k === 'close') { d.remove(); try { history.replaceState(null, '', location.pathname + location.search); } catch (x2) {} }
      if (k === 'refresh') load();
      if (k === 'out') { try { localStorage.removeItem('ka_acct'); } catch (x2) {} A = null; login(); } };
    if (A && A.m && A.e) load(); else login();
  }
  window.KA_MYORDERS = myOrders;
  if (/^#MYORDERS$/i.test(location.hash)) setTimeout(myOrders, 300);
  document.addEventListener('click', function (e) { if (e.target.closest('#myBtn')) { e.preventDefault(); myOrders(); } });

  function act(e) {
    var a = e.target.closest('[data-x],[data-cour],[data-far]'); if (!a) return; var k = a.dataset.x;
    if (a.dataset.cour) { S.cour = a.dataset.cour; if (S.cour !== 'LALA') S.far = false; S.keep = true; var y = S.d.scrollTop; render(); S.d.scrollTop = y; var fm = S.d.querySelector('#of'); if (fm) fm.scrollIntoView({ behavior: 'smooth', block: 'start' }); ev('order_courier', S.o.code, S.cour); return; }
    if (a.dataset.far) { S.far = a.dataset.far === '1'; S.keep = true; var y2 = S.d.scrollTop; render(); S.d.scrollTop = y2; return; }
    if (k === 'stay') { clearInterval(S.cd); var oc = S.d.querySelector('#ocount'); if (oc) oc.innerHTML = 'Tap <b>Open Messenger</b> when you are ready.'; return; }
    if (k === 'myorders') { myOrders(); return; }
    if (k === 'close') { clearInterval(S.cd); clearInterval(S.t); if (S.gyro) window.removeEventListener('deviceorientation', S.gyro); S.d.remove(); S = null; return; }
    if (k === 'prev') { S.step--; render(); }
    if (k === 'next') { if (!okStep()) return; S.step++; render(); }
    if (k === 'tread') { S.tread = !S.tread; S.keep = true; var yy = S.d.scrollTop; render(); S.d.scrollTop = yy; return; }
    if (k === 'tnc') { e.preventDefault(); var t = $e('div', 'pp otnc', '<div class="ppbar"><button class="back">← Balik sa order</button></div><iframe title="Terms and Conditions" src="' + x(O.TNC_PREVIEW || '') + '"></iframe>'); t.querySelector('.back').onclick = function () { t.remove(); }; document.body.appendChild(t); }
  }

  /* ── hook into the phone page: GET NOW button + stats ── */
  /* app.js calls this right after a phone page opens (d = the page element) */
  window.KA_AFTER_OPEN = function (o, PP) {
    if (!o || !PP) return;
    PP.setAttribute('data-code', o.code);   // Nov 30: SOLD check every time a phone page opens
    var KS = window.KA_SOLD; if (KS) { if (KS.set[o.code]) KS.mark(PP); else KS.ask([o.code]).then(function (l) { if (l.length) KS.hide(l); }); } CUR = { code: o.code, k: 0 }; ev('open', o.code);
    var pb = PP.querySelector('.pbig'); if (pb) { var nm = A.nice ? A.nice(model(o)) : model(o), tg = o.tags || [], rows = [];
      rows.push(['', 'Model', nm]);
      if (o.storage) rows.push(['', 'Memory · storage', x(o.storage)]);
      if (o.color) rows.push(['', 'Kulay', x(A.nice ? A.nice(o.color) : o.color)]);
      if (/\b5G\b/i.test(nm)) rows.push(['', 'Network', '5G-ready']);
      if (tg.length) rows.push(['', 'Best for', tg.map(function (t) { return x(t); }).join(' · ')]);
      rows.push(['', 'Condition', /^\s*no issue/i.test(o.diag || '') ? 'Walang issue na nakita ng checker' : 'Nakalista sa ibaba — honest at kumpleto']);
      var sp = $e('div', 'ospecs', '<b class="osh">Tungkol sa unit na ito</b>' + rows.map(function (r) { return '<div><span>' + r[0] + ' ' + r[1] + '</span><b>' + r[2] + '</b></div>'; }).join(''));
      pb.parentNode.insertBefore(sp, pb.nextSibling); }
    var cta = PP.querySelector('.cta'); if (cta && num(o)) { var g = $e('button', 'btn get', 'GET NOW · ' + x(o.code) + '<small>Secure it with a downpayment</small>'); g.onclick = function () { start(o); }; cta.insertBefore(g, cta.firstChild); }
    var dk = PP.querySelector('.dock [data-a=reserve]'); if (dk && num(o)) { dk.textContent = 'GET NOW'; dk.dataset.a = ''; dk.onclick = function () { start(o); }; }
    var gm = PP.querySelector('#gm'); if (gm) { var seen = {}; gm.addEventListener('scroll', function () { var k = Math.round(gm.scrollLeft / gm.clientWidth); CUR.k = k; if (!seen[k]) { seen[k] = 1; ev('photo', o.code, k); } }); }
  };
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href]'); if (!a) return; var h = a.getAttribute('href') || '';
    if (/m\.me|messenger|facebook\.com\/messages/.test(h)) ev('msg', CUR.code, CUR.k); else if (/^tel:/.test(h)) ev('call', CUR.code, CUR.k); }, true);
  var A = window.KA_APP || {}, num = A.num, model = A.model, phone = A.phone, condRows = A.condRows, copyTxt = A.copyTxt, mUrl = A.mUrl, toast = A.toast, specs = A.specs, save = A.save, soon = A.soon;
  window.KA_ORDER = { start: start, dpFor: dpFor };
})();

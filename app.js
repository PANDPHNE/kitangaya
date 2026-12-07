/* Kitang Aya public catalog · data/catalog.json is rebuilt every hour (UPDATED INVENTORY · AVAILABLE only) */
(function(){
var C=window.KA_CONFIG||{},F=C.FORM||{},ALL=[],QSEL='',SAVEDONLY=false,SHOWN=24,PAGE=24,$=function(i){return document.getElementById(i)},esc=kpEsc;
/* ── helpers ── */
function num(o){return kpNumTxt(o.saleTxt)||kpNumTxt(o.priceTxt)||0}
function peso(n){return '₱'+Math.round(n).toLocaleString('en-US')}
function tag(o,t){return (o.tags||[]).indexOf(t)>=0}
function noIssue(o){return /^\s*no issue/i.test(o.diag||'')}
function model(o){var b=String(o.brand||'').trim(),u=String(o.unit||'').trim();if(b&&u.toUpperCase().indexOf(b.toUpperCase())===0)b='';return ((b?b+' ':'')+u).replace(/\s+/g,' ')}
function nice(s){var keep=/^(5G|4G|LTE|FE|SE|XR|XS|XL|NTC|SIM|GB|TB|II|III|IV|AMOLED|OLED|USA|US|UK|HK|JP|KR|EU|LL|ZA|ZP)$/;return String(s||'').toLowerCase().replace(/[a-z0-9+]+/g,function(w){var U=w.toUpperCase();if(/^[a-z]{3,}\d+$/.test(w))return w.charAt(0).toUpperCase()+w.slice(1);if(keep.test(U)||/\d/.test(w)&&!/^\d+$/.test(w))return U;if(U==='IPHONE')return 'iPhone';if(U==='IPAD')return 'iPad';return w.charAt(0).toUpperCase()+w.slice(1)})}
function specs(o){return [o.storage,nice(o.color)].filter(Boolean).join(' · ')}
function save(o){var m=Number(o.market)||0,n=num(o);return m&&n&&m>n?{m:m,s:m-n,p:Math.round((m-n)/m*100)}:null}
function priceHtml(o){var s=kpNumTxt(o.saleTxt),r=kpNumTxt(o.priceTxt),n=s||r;return n?peso(n)+(s&&r>s?'<s>'+peso(r)+'</s>':''):'Price on request'}
function phone(){return String(C.PHONE||'').replace(/[^\d+]/g,'')}
function link(o){return location.origin+location.pathname+(o?'#'+o.code:'')}
function mText(o,kind){var base='Hi Kitang Aya! ';if(!o)return base+'May tanong po ako.';
  return base+(kind==='video'?'Pa-flex po ng actual video ng ':'Interested po ako sa ')+o.code+' ('+model(o)+(o.storage?' '+o.storage:'')+', '+(num(o)?peso(num(o)):'price?')+'). Available pa po?\n'+link(o)}
function mUrl(o,kind){return C.MESSENGER?C.MESSENGER+(C.MESSENGER.indexOf('?')<0?'?':'&')+'text='+encodeURIComponent(mText(o,kind)):''}
function img(src){return kpLoadImg(src)}
function copyTxt(t){try{if(navigator.clipboard)return navigator.clipboard.writeText(t)}catch(e){}var x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy')}catch(e){}x.remove();return Promise.resolve()}
/* tapping any Messenger button: copy the message (code + link) so they can paste it if Messenger opens blank */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-msg]');if(!a)return;copyTxt(a.dataset.msg);toast('Message copied — paste it in Messenger if it\'s empty')},true);
function toast(t){var d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},2200)}
var store={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var SAVED=store.get('ka_saved',[]);
function isSaved(c){return SAVED.indexOf(c)>=0}
function toggleSave(c){var i=SAVED.indexOf(c);if(i>=0)SAVED.splice(i,1);else SAVED.unshift(c);store.set('ka_saved',SAVED);$('savedN').textContent=SAVED.length;toast(i>=0?'Removed from saved':'♥ Saved! Find it under Saved');return i<0}
function cmp(o){var s=save(o);if(!s)return '';var w=Math.max(8,Math.round(num(o)/s.m*100));
  return '<div class="cmp"><div class="cr"><span>Market price <small>(good-condition unit)</small></span><b>'+peso(s.m)+'</b></div><div class="bar"><i style="width:100%"></i></div>'+
   '<div class="cr"><span>Kitang Aya price</span><b class="g">'+peso(num(o))+'</b></div><div class="bar"><i class="g" style="width:'+w+'%"></i></div>'+
   '<div class="sv">🔥 You save '+peso(s.s)+' ('+s.p+'% lower)</div></div>'}
/* ── condition, explained honestly in our voice ── */
var COSM=/scratch|dent|faded|fade|discolou?r(ed)? (on )?(back|frame|side)|paint|peel|chip(ped)? (on )?(back|frame|side)|loose back ?(case|cover)|crack(s)? (sa|on) (the )?(back ?case|back cover|backglass|back glass|side ?frame|frame|back cam frame|inner frame)|dent/i;
var TAGS=/^(any sim|ntc approved|unit only|with (box|case|charger|earphones?)|complete inclusions?|no issue|.*·.*)$/i;
function condRows(o){return kpCondLines(o).map(function(x){var k=TAGS.test(x)?'t':COSM.test(x)?'c':'f';return {t:x,k:k}})}
function condBox(o){var rows=condRows(o),f=rows.filter(function(r){return r.k==='f'}).length,c=rows.filter(function(r){return r.k==='c'}).length,calm;
  if(noIssue(o)&&!f&&!c)calm='<div class="calm ok"><b class="ch1">Walang issue — malinis, gumagana lahat.</b>Pagdating sa\'yo, gamit na agad.</div>';
  else if(!f)calm='<div class="calm ok"><b class="ch1">💪 Panlabas lang lahat \'yan.</b>Walang epekto sa performance. Mas mura, pero parehong lakas — sulit na sulit.</div>';
  else calm='<div class="calm info"><b class="ch1">We list everything. No surprises.</b>Kaya ganito kababa ang presyo — pero mamaw pa rin sa specs. Gusto mo ng patunay? <b>I-message mo kami, ipapakita namin sa video.</b> 💪</div>';
  return '<div class="box"><h3>Honest condition check </h3><ul class="cl">'+rows.map(function(r){return '<li><span class="k '+r.k+'">'+(r.k==='c'?'COSMETIC':r.k==='f'?'HEADS-UP':'✓ OK')+'</span><span>'+esc(r.t)+'</span></li>'}).join('')+'</ul>'+calm+'</div>'}
/* ── quick picks (how shoppers think) ── */
var QUICK=[
 {k:'low',i:'',t:'Lowest prices',s:'Cheapest first',f:function(){return true},sort:'lo'},
 {k:'u5',i:'',t:'Under ₱5,000',f:function(o){return num(o)&&num(o)<5000},sort:'lo'},
 {k:'5to10',i:'',t:'₱5k – 10k',f:function(o){return num(o)>=5000&&num(o)<=10000},sort:'lo'},
 {k:'10to20',i:'',t:'₱10k – 20k',f:function(o){return num(o)>10000&&num(o)<=20000},sort:'lo'},
 {k:'20up',i:'',t:'₱20k and up',s:'Flagships',f:function(o){return num(o)>20000},sort:'lo'},
 {k:'samsung',i:'',t:'Samsung',f:function(o){return /samsung/i.test(o.brand+' '+o.unit)&&!tag(o,'TABLET')}},
 {k:'iphone',i:'',t:'iPhone',f:function(o){return tag(o,'IPHONE')||/iphone|apple/i.test(o.brand+' '+o.unit)}},
 {k:'tablet',i:'',t:'Tablets',f:function(o){return tag(o,'TABLET')}},
 {k:'gaming',i:'',t:'Best for gaming',f:function(o){return tag(o,'GAMING')}},
 {k:'camera',i:'',t:'Best for camera',f:function(o){return tag(o,'CAMERA')}},
 {k:'noissue',i:'',t:'No issue units',s:'Clean condition',f:function(o){return noIssue(o)}},
 {k:'save',i:'🔥',t:'Biggest savings',s:'vs market price',f:function(o){return !!save(o)},sort:'save'},
 {k:'mamaw',i:'',t:'Mamaw sa specs',s:'Lower price',f:function(o){return !noIssue(o)}}];
function Qsel(){return QUICK.find(function(x){return x.k===QSEL})}
/* ── list page ── */
var IO=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;IO.unobserve(e.target);var cv=e.target,o=ALL[cv.dataset.i];
  Promise.all([img('img/t/'+o.code+'-F.jpg'),img('img/t/'+o.code+'-B.jpg'),kpFontsReady()]).then(function(im){kpDrawCard(cv,im[0],im[1],o,o.layout,600)}).catch(function(){})})},{rootMargin:'600px'});
/* Dec 7 · smart search: item codes (KA1234, ka 1234, 1234, several at once), prices (under 10k, 10-15k, 12,000), Taglish keywords and short names */
var SYN={iphone:['iphone','apple'],ip:['iphone','apple'],apple:['iphone','apple'],sam:['samsung'],samsung:['samsung'],ss:['samsung'],tab:['tablet','tab','ipad'],tablet:['tablet','tab','ipad'],ipad:['ipad','tablet'],
  promax:['pro max','promax'],pm:['pro max','promax'],ultra:['ultra'],plus:['plus','+'],gaming:['gaming'],game:['gaming'],pang:[],ml:['gaming'],cod:['gaming'],camera:['camera'],cam:['camera'],
  clean:['no issue'],malinis:['no issue'],noissue:['no issue'],walangissue:['no issue'],defect:['with issue'],sira:['with issue'],mayissue:['with issue'],withissue:['with issue'],mamaw:['with issue'],
  lcd:['lcd','display','screen'],screen:['lcd','display','screen'],display:['lcd','display','screen'],crack:['crack'],basag:['crack'],dent:['dent'],gasgas:['scratch'],scratch:['scratch'],battery:['battery','bh'],bh:['battery','bh'],
  black:['black'],white:['white'],blue:['blue'],green:['green'],gold:['gold'],purple:['purple','violet','lavender'],pink:['pink','rose'],gray:['gray','grey','graphite'],grey:['gray','grey','graphite'],silver:['silver']};
var FILL=/^(po|yung|ung|ang|ng|na|pa|pls|please|lang|for|the|a|an|mga|sa|may|meron|available|avail|hm|magkano|price|phone|cp|unit|budget|ko|ni|si|or|and|with|w|gusto|need|want)$/;
function kn(s){var m=String(s).replace(/,/g,'').match(/^₱?(\d+(?:\.\d+)?)(k)?$/i);return m?Number(m[1])*(m[2]||Number(m[1])<200?1000:1):0}
function qparse(raw){var s=raw.toLowerCase().replace(/[₱,]/g,'').trim(),r={codes:[],lo:0,hi:0,words:[]};if(!s)return r;
  s=s.replace(/\b(\d[\d -]{12,20}\d)\b/g,function(x){var d=x.replace(/\D/g,'');if(d.length<14||d.length>17)return x;d=d.slice(0,15);r.imei=d;var h=KA_IH[d];if(h===undefined){r.imeiWait=1;r.codes.push('#');kaIh(d).then(function(v){KA_IH[d]=v||'';draw()})}else{var m=h&&ALL.find(function(o){return o.ih===h});if(m)r.codes.push(m.code);else{r.imeiNone=1;r.codes.push('#')}}return ' '});
  s=s.replace(/\bka\s*-?\s*(\d{2,6})\b/g,function(x,n){r.codes.push('KA'+n);return ' '});
  s=s.replace(/\b(\d+(?:\.\d+)?k?)\s*(?:-|to|hanggang)\s*(\d+(?:\.\d+)?k?)\b/g,function(x,a,b){r.lo=kn(a);r.hi=kn(b);return ' '});
  s=s.replace(/\b(?:under|below|less than|max|hanggang|up to|baba|pababa|<)\s*(\d+(?:\.\d+)?k?)\b/g,function(x,a){r.hi=kn(a);return ' '});
  s=s.replace(/\b(?:above|over|more than|min|taas|pataas|>)\s*(\d+(?:\.\d+)?k?)\b/g,function(x,a){r.lo=kn(a);return ' '});
  s=s.replace(/\b(\d+(?:\.\d+)?)k\b/g,function(x,a){var n=Number(a)*1000;r.lo=r.lo||n*.85;r.hi=r.hi||n*1.1;return ' '});
  s=s.replace(/\b(\d{4,6})\b/g,function(x,n){if(Number(n)>=1000&&Number(n)<=200000&&!ALL.some(function(o){return o.code==='KA'+n})){r.lo=r.lo||Number(n)*.9;r.hi=r.hi||Number(n)*1.1}else r.codes.push('KA'+n);return ' '});
  s=s.replace(/\bno issue\b|\bwalang issue\b/g,' noissue ').replace(/\bwith issue\b|\bmay issue\b/g,' withissue ').replace(/\bpro max\b/g,' promax ').replace(/\b(\d+)\s*(gb|tb)\b/g,'$1$2');
  r.words=s.split(/\s+/).filter(function(w){return w&&!FILL.test(w)});return r}
function hit(hay,h2,w){var v=SYN[w]||[w];if(/^\d+$/.test(w))v=[w+'gb',w];if(!v.length)return true;return v.some(function(x){return hay.indexOf(x)>=0||h2.indexOf(x.replace(/\s/g,''))>=0})}
function list(){var QP=qparse($('q').value),Q=Qsel(),so=$('so').value;
  var FL=fval();
  var l=ALL.filter(function(o){if(SAVEDONLY&&!isSaved(o.code))return false;if(!fok(o,FL))return false;var hay=(o.code+' '+o.brand+' '+o.unit+' '+o.storage+' '+o.color+' '+(o.diag||'')+' '+(o.tags||[]).join(' ')+' '+(noIssue(o)?'no issue':'with issue')).toLowerCase(),h2=hay.replace(/\s/g,'');
    if(QP.codes.length&&!QP.words.length&&!QP.lo&&!QP.hi)return QP.codes.some(function(c){return o.code===c||o.code.indexOf(c)===0})&&(!Q||Q.f(o));
    if(QP.codes.length&&QP.codes.indexOf(o.code)<0)return false;var n=num(o);if(QP.lo&&(!n||n<QP.lo))return false;if(QP.hi&&(!n||n>QP.hi))return false;
    return QP.words.every(function(w){return hit(hay,h2,w)})&&(!Q||Q.f(o))});
  var by={lo:function(a,b){return (num(a)||1e9)-(num(b)||1e9)},hi:function(a,b){return num(b)-num(a)},new:function(a,b){return kpNumTxt(b.code)-kpNumTxt(a.code)},save:function(a,b){return ((save(b)||{}).s||0)-((save(a)||{}).s||0)},
    best:function(a,b){return (b.front?1:0)-(a.front?1:0)||(num(b)?1:0)-(num(a)?1:0)||kpNumTxt(b.code)-kpNumTxt(a.code)}};
  return l.sort(by[so]||by.best)}
/* Dec 7 · more filters (combine with the quick picks and the search) */
function nv(i){return Number(String(($(i)||{}).value||'').replace(/[^\d]/g,''))||0}
function fval(){return {lo:nv('fmin'),hi:nv('fmax'),br:($('fbr')||{}).value||'',st:($('fst')||{}).value||'',cd:($('fcd')||{}).value||'',use:($('fuse')||{}).value||''}}
function fok(o,f){var n=num(o),s=(o.brand+' '+o.unit).toLowerCase(),ip=tag(o,'IPHONE')||/iphone|apple/.test(s),tb=tag(o,'TABLET');
  if(f.lo&&(!n||n<f.lo))return false;if(f.hi&&(!n||n>f.hi))return false;
  if(f.br&&!(f.br==='samsung'?/samsung/.test(s)&&!tb:f.br==='iphone'?ip:f.br==='tablet'?tb:!/samsung/.test(s)&&!ip&&!tb))return false;
  if(f.st&&String(o.storage||'').toUpperCase().replace(/\s/g,'').indexOf(f.st)<0)return false;
  if(f.cd&&(f.cd==='ok')!==noIssue(o))return false;if(f.use&&!tag(o,f.use))return false;return true}
function fcount(){var f=fval(),n=[f.lo||f.hi,f.br,f.st,f.cd,f.use].filter(Boolean).length;$('fltN').innerHTML=n?'<b>'+n+' on</b>':'';return n}
function card(o,i){return '<article class="it" data-i="'+i+'" tabindex="0" role="button" aria-label="'+esc(model(o)+' '+(o.storage||'')+', '+(num(o)?peso(num(o)):'price on request')+', code '+o.code)+'">'+
  (o.front?'<canvas data-i="'+i+'" width="600" height="600" aria-hidden="true"></canvas>':'<div class="ph" aria-hidden="true"><b>'+esc(o.code)+'</b><span>Photos coming soon</span></div>')+
  '<button class="heart'+(isSaved(o.code)?' on':'')+'" data-s="'+esc(o.code)+'" aria-label="Save '+esc(o.code)+'" aria-pressed="'+isSaved(o.code)+'">'+(isSaved(o.code)?'♥':'♡')+'</button>'+
  '<div class="tx">'+(save(o)?'<div class="mk">Market '+peso(save(o).m)+' · <b>Save '+peso(save(o).s)+'</b></div>':'')+'<div class="pr">'+priceHtml(o)+'</div><div class="md">'+esc(nice(model(o)))+'</div><div class="spx">'+esc(specs(o))+'</div><div class="chips">'+
  (noIssue(o)?'<span class="ch">No issue</span>':'<span class="ch w">See condition</span>')+(tag(o,'GAMING')?'<span class="ch">Gaming</span>':'')+(tag(o,'CAMERA')?'<span class="ch">Camera</span>':'')+
  '</div><div class="view"><span>View phone</span></div></div></article>'}
function wire(root){[].forEach.call(root.querySelectorAll('canvas[data-i]'),function(c){IO.observe(c)});
  [].forEach.call(root.querySelectorAll('.it'),function(d){d.onclick=function(e){var h=e.target.closest('.heart');if(h){e.stopPropagation();var on=toggleSave(h.dataset.s);h.classList.toggle('on',on);h.textContent=on?'♥':'♡';h.setAttribute('aria-pressed',on);return}open(ALL[d.dataset.i])};
    d.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(ALL[d.dataset.i])}}})}
/* Dec 7: a code or IMEI with no available match → SOLD (with Pick similar) or "not in our records" */
var LOOKN='';function lookNone(code,QP){var key=code+'|'+(QP.imei||'');LOOKN=key;var box=$('none');
  if(QP.imeiWait){box.innerHTML='Checking IMEI…';return}
  box.innerHTML='Checking '+esc(code||'IMEI')+'…';
  kaSoldList().then(function(sl){if(LOOKN!==key)return;var h=QP.imei?KA_IH[QP.imei]:'',o=sl.find(function(s){return (code&&s.code===code)||(h&&s.ih===h)});
    var lab=code||('IMEI '+QP.imei);if(!code&&!o&&!ALL.some(function(x){return x.ih})){box.innerHTML='<div class="nsold"><b>IMEI search is updating.</b><p>Please search by item code for now, or message us.</p></div>';return}
    box.innerHTML=o?'<div class="nsold"><span class="nsb">SOLD</span><b>'+esc(o.code)+'</b> · '+esc(nice(model(o)))+(o.storage?' '+esc(o.storage):'')+'<p>This unit is already sold. We can find you similar phones that are still available.</p><a class="btn p" href="reco.html?like='+encodeURIComponent(o.code)+'">Pick similar phones →</a></div>'
      :'<div class="nsold"><span class="nsb no">NOT FOUND</span><b>'+esc(lab)+'</b><p>This is not in our records. Please check the '+(code?'item code':'IMEI')+' and try again.</p><a class="btn o" href="reco.html">Pick a phone for me →</a></div>'})}
function draw(keep){var l=list(),Q=Qsel(),q=$('q').value.trim();if(!keep)SHOWN=PAGE;
  var af=[];if(SAVEDONLY)af.push('<button class="af" data-x="saved">♥ Saved <i>✕</i></button>');if(Q)af.push('<button class="af" data-x="q">'+Q.i+' '+esc(Q.t)+' <i>✕</i></button>');if(q)af.push('<button class="af" data-x="s">“'+esc(q)+'” <i>✕</i></button>');if($('fltN')&&fcount())af.push('<button class="af" data-x="f">'+fcount()+' filter'+(fcount()>1?'s':'')+' <i>✕</i></button>');
  $('rh').innerHTML='<span class="n">'+l.length+' phone'+(l.length===1?'':'s')+'</span>'+af.join('')+(af.length>1?'<button class="lnk" data-x="all">Clear all</button>':'');
  [].forEach.call($('rh').querySelectorAll('[data-x]'),function(b){b.onclick=function(){var x=b.dataset.x;if(x==='saved'||x==='all')SAVEDONLY=false;if(x==='q'||x==='all'){QSEL='';$('so').value='best'}if(x==='s'||x==='all')$('q').value='';if(x==='f'||x==='all'){['fmin','fmax','fbr','fst','fcd','fuse'].forEach(function(i){if($(i))$(i).value=''});fcount()}quick();draw()}});
  $('none').hidden=!!l.length;$('none').innerHTML=SAVEDONLY?'No saved phones yet. Tap the ♡ on any phone to keep it here.':'Nothing like that right now.<br><br><button class="btn p" id="nf">Tell us what you need — we\'ll message you</button>';
  var QP2=qparse($('q').value),qc=QP2.codes.filter(function(c){return c!=='#'});if(!l.length&&(qc.length||QP2.imei))lookNone(qc[0]||'',QP2);
  if($('nf'))$('nf').onclick=function(){openForm(null,'Looking for a phone (not listed)')};
  $('grid').innerHTML=l.slice(0,SHOWN).map(function(o){return card(o,ALL.indexOf(o))}).join('');wire($('grid'));
  $('more').hidden=l.length<=SHOWN;$('prog').textContent=l.length>SHOWN?'Showing '+SHOWN+' of '+l.length:''}
function quick(){$('quick').innerHTML=QUICK.map(function(x){var n=ALL.filter(x.f).length;return n?'<button class="q'+(QSEL===x.k?' on':'')+'" data-k="'+x.k+'" aria-pressed="'+(QSEL===x.k)+'"><span class="i" aria-hidden="true">'+x.i+'</span><span>'+esc(x.t)+'<small>'+(x.s?esc(x.s)+' · ':'')+n+' phones</small></span></button>':''}).join('');
  [].forEach.call($('quick').children,function(b){b.onclick=function(){QSEL=QSEL===b.dataset.k?'':b.dataset.k;var Q=Qsel();$('so').value=Q&&Q.sort?Q.sort:'best';quick();draw();$('rh').scrollIntoView({block:'start'});window.scrollBy(0,-80)}})}
/* ── product page ── */
var PP=null;
function similar(o){var n=num(o),b=String(o.brand).toUpperCase();return ALL.filter(function(x){return x!==o&&x.front&&num(x)&&Math.abs(num(x)-n)<=Math.max(2500,n*.25)}).sort(function(a,c){return ((String(c.brand).toUpperCase()===b)-(String(a.brand).toUpperCase()===b))||Math.abs(num(a)-n)-Math.abs(num(c)-n)}).slice(0,8)}
function open(o,noPush){if(!o)return;close(true);var i=ALL.indexOf(o),p=phone(),hasF=!!F.action;
  var d=document.createElement('div');d.className='pp';d.setAttribute('role','dialog');d.setAttribute('aria-label',model(o));
  d.innerHTML='<div class="ppbar"><button class="back" data-a="back">← Back</button><span class="sp"></span><button class="ib send" data-a="ksheet" aria-label="Send photos and details">Send</button><button class="ib" data-a="share" aria-label="Share">↗</button><button class="ib'+(isSaved(o.code)?' on':'')+'" data-a="save" aria-label="Save">'+(isSaved(o.code)?'♥':'♡')+'</button></div>'+
   '<div class="ppin"><div class="ppcols"><div class="gal"><div class="gmain" id="gm"></div><div class="gthumbs" id="gt"></div><div class="ghint">Swipe for more photos · tap a photo to zoom</div></div><div>'+
   '<div style="display:flex;gap:6px;flex-wrap:wrap"><span class="badge hot">🔥 1 unit only — paunahan!</span><span class="badge code">'+esc(o.code)+'</span></div>'+
   '<div class="pt">'+esc(nice(model(o)))+'</div><div class="ps">'+esc(specs(o))+'</div><div class="pbig">'+priceHtml(o)+'</div>'+cmp(o)+
   '<div class="cta">'+(C.MESSENGER?'<a class="btn l" target="_blank" rel="noopener" data-msg="'+esc(mText(o,'video'))+'" href="'+esc(mUrl(o,'video'))+'">Message us — we\'ll flex it on video 💪</a>':'')+
     (C.MESSENGER?'<a class="btn p" target="_blank" rel="noopener" data-msg="'+esc(mText(o))+'" href="'+esc(mUrl(o))+'">Chat about '+esc(o.code)+' on Messenger</a>':'')+
     (p?'<div class="row"><a class="btn o" href="tel:'+p+'">Call</a><a class="btn o" href="sms:'+p+'?body='+encodeURIComponent(mText(o))+'">Text</a></div>':'')+'</div>'+
   '<div class="promises">'+(C.PROMISES||[]).map(function(x){return '<div>'+esc(x)+'</div>'}).join('')+'</div>'+
   condBox(o)+
   '<div class="kitbg" data-a="kclose"></div><div class="box kit"><button class="kitx" data-a="kclose" aria-label="Close">✕</button><h3>Ipadala ang phone na ito</h3><p class="ps" style="margin:0 0 8px">Photos, presyo, condition at paano umorder, ready i-paste sa Messenger.</p>'+
   '<div class="kitp" id="kitp"></div><div class="row2"><button class="btn p" data-a="kshare">Share lahat ng photos + details</button><button class="btn o" data-a="ktext">Copy details</button></div>'+
   '<div class="row2"><button class="btn o" data-a="ksave">Save lahat ng photos</button><button class="btn o" data-a="klink">Copy checkout link</button></div><div class="ps" style="margin-top:6px">Tap ang isang photo para i-copy lang iyon.</div></div>'+
   '<div class="box" id="fbx"><h3>Reserve it or ask us</h3><p class="ps" style="margin:0">Leave your number and we\'ll message you. Free to ask, no pressure.</p><div id="fslot"></div></div>'+
   '</div></div><div class="sec"><h2>Similar phones, similar price</h2><a class="lnk" href="reco.html?like='+encodeURIComponent(o.code)+'">Pumili ng 3 para sa akin</a></div><div class="sim" id="sim"></div></div>'+
   '<div class="dock">'+(C.MESSENGER?'<a class="btn l" target="_blank" rel="noopener" data-msg="'+esc(mText(o))+'" href="'+esc(mUrl(o))+'">Chat</a>':'')+(p?'<a class="btn o sq" href="tel:'+p+'" aria-label="Call"></a>':'')+'<button class="btn p" data-a="reserve">Reserve '+esc(o.code)+'</button></div>';
  document.body.appendChild(d);document.body.style.overflow='hidden';PP=d;if(window.KA_AFTER_OPEN)try{window.KA_AFTER_OPEN(o,d)}catch(e){}
  formInto(d.querySelector('#fslot'),o,'Reserve this unit');
  /* gallery */
  var slides=o.front?[{l:'CARD',src:Promise.all([img('img/f/'+o.code+'-F.jpg'),img('img/f/'+o.code+'-B.jpg'),kpFontsReady()]).then(function(im){return kpDrawCard(document.createElement('canvas'),im[0],im[1],o,o.layout,1600).toDataURL('image/jpeg',.93)})},{l:'FRONT',src:'img/f/'+o.code+'-F.jpg'},{l:'BACK',src:'img/f/'+o.code+'-B.jpg'}].concat(o.s?[{l:'STORAGE',src:'img/f/'+o.code+'-S.jpg'}]:[],o.a?[{l:'ABOUT',src:'img/f/'+o.code+'-A.jpg'}]:[]):[{l:'SOON',src:Promise.resolve(soon(o))}];
  var gm=d.querySelector('#gm'),gt=d.querySelector('#gt');gm.innerHTML=slides.map(function(s,k){return '<div data-k="'+k+'"><span class="ld">Loading photo…</span></div>'}).join('');
  gt.innerHTML=slides.length>1?slides.map(function(s,k){return '<button data-k="'+k+'" class="'+(k?'':'on')+'" aria-label="Photo '+(k+1)+'"></button>'}).join(''):'';
  var kp=d.querySelector('#kitp');kp.innerHTML=slides.map(function(s,k){return '<button data-k="'+k+'" aria-label="Copy photo '+(k+1)+'"><span>'+esc(s.l)+'</span></button>'}).join('');
  [].forEach.call(kp.children,function(b){b.onclick=function(){var s=slides[b.dataset.k];if(s.url)kitCopy(s.url).then(function(ok){toast(ok?s.l+' photo copied · paste it in the chat':'This browser cannot copy photos · use Save all photos')})}});
  slides.forEach(function(s,k){Promise.resolve(s.src).then(function(u){s.url=u;gm.children[k].innerHTML='<img src="'+u+'" alt="'+esc(model(o)+' photo '+(k+1))+'">';if(gt.children[k])gt.children[k].innerHTML='<img src="'+u+'" alt="">';if(kp.children[k])kp.children[k].insertAdjacentHTML('afterbegin','<img src="'+u+'" alt="">')})});
  [].forEach.call(gt.children,function(b){b.onclick=function(){gm.scrollTo({left:gm.clientWidth*b.dataset.k,behavior:'smooth'})}});
  gm.onscroll=function(){var k=Math.round(gm.scrollLeft/gm.clientWidth);[].forEach.call(gt.children,function(b,j){b.classList.toggle('on',j===k)})};
  [].forEach.call(gm.children,function(c){c.onclick=function(){var v=slides.filter(function(s){return s.url}).map(function(s){return {label:s.l,src:s.url}});if(v.length)kpView(v,+c.dataset.k,o.code+' · pinch or double-tap to zoom','')}});
  /* similar */
  var sl=similar(o);d.querySelector('#sim').innerHTML=sl.map(function(x){return card(x,ALL.indexOf(x))}).join('')||'<span class="ps">More phones coming soon.</span>';wire(d.querySelector('#sim'));
  d.onclick=function(e){var a=e.target.closest('[data-a]');if(!a)return;var k=a.dataset.a;
    if(k==='back')history.length>1&&location.hash?history.back():close();
    if(k==='save'){var on=toggleSave(o.code);a.classList.toggle('on',on);a.textContent=on?'♥':'♡';draw(true)}
    if(k==='share')shareItem(o,slides[0]);
    if(k==='ksheet'){d.classList.add('kitopen')}if(k==='kclose'){d.classList.remove('kitopen')}
    if(k==='kshare')kitShare(o,slides);if(k==='ktext'){copyTxt(kitText(o));toast('Copied · i-paste na sa chat')}if(k==='ksave')kitSave(o,slides);if(k==='klink'){copyTxt(buyLink(o));toast('Checkout link copied')}
    if(k==='reserve'){d.querySelector('#fbx').scrollIntoView({behavior:'smooth',block:'start'});var n=d.querySelector('#fbx input');if(n)setTimeout(function(){n.focus()},400)}};
  var rv=store.get('ka_seen',[]);rv=[o.code].concat(rv.filter(function(c){return c!==o.code})).slice(0,12);store.set('ka_seen',rv);
  if(!noPush){try{history.pushState({c:o.code},'','#'+o.code)}catch(e){}}d.querySelector('.back').focus()}
function shareItem(o,s){var txt=o.code+' · '+model(o)+(o.storage?' '+o.storage:'')+' · '+(num(o)?peso(num(o)):'')+'\nKitang Aya Phoneshop — one unit only, paunahan!\n'+link(o);
  Promise.resolve(s&&s.src).then(function(u){return u?fetch(u).then(function(r){return r.blob()}):null}).then(function(b){var f=b?new File([b],o.code+'.jpg',{type:'image/jpeg'}):null;
    if(f&&navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],text:txt,title:o.code});
    if(navigator.share&&!f)return navigator.share({text:txt,title:o.code});
    copyTxt(txt);if(f){var a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=o.code+'.jpg';document.body.appendChild(a);a.click();a.remove()}toast(f?'Photo saved + details copied — paste with the photo':'Details copied')}).catch(function(){})}
/* ── Dec 7 · SEND KIT: all photos + price + condition + how to order + checkout link (Messenger / Business Suite) ── */
function buyLink(o){return location.origin+location.pathname+'#'+o.code+'-BUY'}
function kitText(o){var c=kpCondLines(o),sp=[o.storage,nice(o.color)].filter(Boolean).join(', ');
  return o.code+' | '+nice(model(o))+(sp?' '+sp:'')+'\n'+(num(o)?peso(num(o)):'Price on request')+'\n\nCondition:\n'+(c.length?c.map(function(x){return '- '+x}).join('\n'):'- No issue')+'\n\n'+kpSell(o)+
  '\n\nPaano umorder:\n1. Reply lang ng code ('+o.code+') o i-open ang checkout link sa baba.\n2. Mag-send ng downpayment para ma-reserve (GCash, Maya o BDO) at i-send ang screenshot.\n3. Ship within 24-48 hrs via LBC o Lalamove, o pickup sa Batasan Hills.\n\nIsang unit lang po ito, paunahan.\nCheckout: '+buyLink(o)}
function kitFiles(o,slides){return Promise.all(slides.map(function(s,k){return Promise.resolve(s.src).then(function(u){return fetch(u)}).then(function(r){return r.blob()}).then(function(b){return new File([b],o.code+'-'+(k+1)+'-'+s.l.toLowerCase()+'.jpg',{type:'image/jpeg'})}).catch(function(){return null})})).then(function(f){return f.filter(Boolean)})}
function kitShare(o,slides){var t=kitText(o);copyTxt(t);kitFiles(o,slides).then(function(f){
  if(f.length&&navigator.canShare&&navigator.canShare({files:f}))return navigator.share({files:f,text:t,title:o.code}).catch(function(){});
  kitSave(o,slides);toast('Photos saved + details copied · send them in the chat')})}
function kitSave(o,slides){kitFiles(o,slides).then(function(f){f.forEach(function(x,i){setTimeout(function(){var a=document.createElement('a');a.href=URL.createObjectURL(x);a.download=x.name;document.body.appendChild(a);a.click();a.remove()},i*350)});if(f.length)toast(f.length+' photos saved')})}
function kitCopy(u){return kpLoadImg(u).then(function(im){var c=document.createElement('canvas');c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;c.getContext('2d').drawImage(im,0,0);
  return new Promise(function(ok){c.toBlob(ok,'image/png')})}).then(function(b){return navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(function(){return true})}).catch(function(){return false})}
function close(silent){if(!PP)return;PP.remove();PP=null;document.body.style.overflow='';var v=document.querySelector('.kpv');if(v)v.remove()}
window.addEventListener('popstate',function(){var h=location.hash.slice(1).toUpperCase(),o=h&&ALL.find(function(x){return x.code===h});if(o)open(o,true);else close()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&PP&&!document.querySelector('.kpv'))(location.hash?history.back():close())});
function soon(o){var cv=document.createElement('canvas');cv.width=cv.height=900;var c=cv.getContext('2d'),g=c.createLinearGradient(0,0,900,900);g.addColorStop(0,'#1C4A3B');g.addColorStop(1,'#0B3D2E');c.fillStyle=g;c.fillRect(0,0,900,900);c.fillStyle='#E9F5D0';c.textAlign='center';
  c.font='400 72px "Courier Prime", monospace';c.fillText(o.code,450,400);c.font='700 38px Onest, sans-serif';c.fillText('Photos coming soon',450,475);c.font='500 30px Onest, sans-serif';c.fillText('Message us — we\'ll show it on video!',450,525);return cv.toDataURL('image/jpeg',.9)}
/* ── inquiry form (Google Form → INQUIRIES tab, staff follow up every one) ── */
var WANTS=['Reserve this unit','Send me the actual video','I have a question','Looking for a phone (not listed)'],WANT_TL={'Reserve this unit':'Reserve it','Send me the actual video':'Send a video','I have a question':'Ask a question','Looking for a phone (not listed)':'Find me a phone'};
function formInto(slot,o,want){if(!F.action){slot.innerHTML='<div class="cta" style="margin-top:10px">'+(C.MESSENGER?'<a class="btn l" target="_blank" rel="noopener" href="'+esc(mUrl(o))+'">Message us to reserve '+(o?esc(o.code):'')+'</a>':'')+'</div>';return}
  var opts=(o?WANTS.slice(0,3):WANTS.slice(3)).concat(o?[]:['I have a question']);
  slot.innerHTML='<form class="form" novalidate><label for="fn">Your name</label><input id="fn" autocomplete="name" required>'+
   '<label for="fm">Mobile number</label><input id="fm" type="tel" inputmode="tel" autocomplete="tel" placeholder="09XX XXX XXXX" required>'+
   '<label for="ff">Facebook name <span class="ps">(optional)</span></label><input id="ff">'+
   '<label>What do you need?</label><div class="opts">'+opts.map(function(w){return '<button type="button" data-w="'+esc(w)+'" class="'+(w===want?'on':'')+'">'+WANT_TL[w]+'</button>'}).join('')+'</div>'+
   '<label for="fx">'+(o?'Message <span class="ps">(optional)</span>':'Model and budget')+'</label><textarea id="fx" rows="3" placeholder="'+(o?'e.g. Pa-check po ng battery health?':'e.g. S23 Ultra, budget ₱20,000')+'"></textarea>'+
   '<div class="err" hidden></div><button class="btn p" type="submit" style="width:100%;margin-top:14px">Send — we\'ll message you</button>'+
   '<div class="note">We only use your number to reply to you.</div></form>';
  var fm=slot.querySelector('form'),W=want;
  [].forEach.call(fm.querySelectorAll('[data-w]'),function(b){b.onclick=function(){W=b.dataset.w;[].forEach.call(fm.querySelectorAll('[data-w]'),function(x){x.classList.toggle('on',x===b)})}});
  fm.onsubmit=function(e){e.preventDefault();var nm=fm.querySelector('#fn').value.trim(),mb=fm.querySelector('#fm').value.replace(/[^\d+]/g,''),er=fm.querySelector('.err');
    if(nm.length<2){er.hidden=false;er.textContent='Please add your name.';fm.querySelector('#fn').focus();return}
    if(!/^(\+?63|0)9\d{9}$/.test(mb)){er.hidden=false;er.textContent='Please check your mobile number (e.g. 0917 123 4567).';fm.querySelector('#fm').focus();return}
    er.hidden=true;var bt=fm.querySelector('[type=submit]');bt.disabled=true;bt.textContent='Sending…';
    var fd=new FormData();function put(k,v){if(F[k])fd.append(F[k],v)}put('code',o?o.code:'');put('name',nm);put('mobile',mb);put('fb',fm.querySelector('#ff').value.trim());put('want',W||WANTS[o?0:3]);
    put('msg',fm.querySelector('#fx').value.trim()+(o?' · '+model(o)+' '+(o.storage||'')+' '+(num(o)?peso(num(o)):''):''));put('page',location.href.split('#')[0]+(o?'#'+o.code:''));
    fetch(F.action,{method:'POST',mode:'no-cors',body:fd}).then(function(){
      slot.innerHTML='<div class="okmsg">Got it, '+esc(nm.split(' ')[0])+'! We\'ll message you soon'+(o?' about '+esc(o.code):'')+'. Salamat, KA-KITANG!</div>'+(C.MESSENGER?'<a class="btn l" style="width:100%;margin-top:10px" target="_blank" rel="noopener" href="'+esc(mUrl(o))+'">Want it faster? Chat us on Messenger</a>':'')})
     .catch(function(){bt.disabled=false;bt.textContent='Send — we\'ll message you';er.hidden=false;er.textContent='Not sent. Please try again or message us on Messenger.'})}}
function openForm(o,want){var d=document.createElement('div');d.className='pp';d.innerHTML='<div class="ppbar"><button class="back">← Back</button></div><div class="ppin" style="max-width:640px"><div class="box"><h3>Tell us what you\'re looking for</h3><p class="ps" style="margin:0">We\'ll message you when a phone that fits lands.</p><div id="fs2"></div></div></div>';
  document.body.appendChild(d);document.body.style.overflow='hidden';formInto(d.querySelector('#fs2'),o,want);d.querySelector('.back').onclick=function(){d.remove();document.body.style.overflow=''}}
/* ── header, footer, boot ── */
function setBig(on){document.documentElement.classList.toggle('big',on);$('bigt').setAttribute('aria-pressed',on);$('bigt').textContent=on?'A−':'A+';$('bigt').setAttribute('aria-label',on?'Normal text size':'Bigger text');store.set('ka_big',on)}
$('bigt').onclick=function(){setBig(!document.documentElement.classList.contains('big'))};setBig(!!store.get('ka_big',false));
$('savedN').textContent=SAVED.length;$('savedBtn').onclick=function(){SAVEDONLY=!SAVEDONLY;draw();$('rh').scrollIntoView({block:'start'})};
$('sf').onsubmit=function(e){e.preventDefault();$('q').blur();draw();$('rh').scrollIntoView({block:'start'})};
var tm;$('q').oninput=function(){clearTimeout(tm);tm=setTimeout(function(){draw()},220)};$('so').onchange=function(){draw()};
$('more').onclick=function(){SHOWN+=PAGE;draw(true)};$('lfBtn').onclick=function(){openForm(null,'Looking for a phone (not listed)')};
$('trust').innerHTML=(C.PROMISES||[]).map(function(x){return '<div>'+esc(x)+'</div>'}).join('');
if(C.MESSENGER){$('fab').href=mUrl(null);$('fab').hidden=false}
var lk=[];if(C.MESSENGER)lk.push('<a href="'+esc(C.MESSENGER)+'" target="_blank" rel="noopener">Messenger</a>');if(C.FACEBOOK)lk.push('<a href="'+esc(C.FACEBOOK)+'" target="_blank" rel="noopener">Follow our page</a>');
if(C.HUB_GROUP)lk.push('<a href="'+esc(C.HUB_GROUP)+'" target="_blank" rel="noopener">Join the Inventory Hub</a>');if(phone())lk.push('<a href="tel:'+phone()+'">'+esc(C.PHONE_SHOW||C.PHONE)+'</a>');
$('ft').innerHTML='<b style="font-size:1.15rem;color:#B9F227">'+esc(C.SHOP_NAME||'')+'</b><div>'+esc(C.ADDRESS||'')+'</div>'+(lk.length?'<div class="lk">'+lk.join('')+'</div>':'')+
 '<h3>How to buy</h3><ol><li>Pick a phone and tap it to see photos and condition.</li><li>Message us or send the form with the item code.</li><li>Pay a down payment to reserve. We ship in 24–48 hrs, or pick it up in Batasan Hills.</li></ol>'+
 '<div style="opacity:.75;margin-top:14px">Prices and stock update every hour. One unit each · Paunahan lang!</div>';
fetch('data/catalog.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){ALL=d.items||[];
  var up=d.updated?new Date(d.updated):null,wp=ALL.filter(function(o){return o.front}).length;
  $('sub').innerHTML='<b style="color:#B9F227">'+ALL.length+' phones</b> available now'+(up?' · updated '+up.toLocaleTimeString('en-PH',{hour:'numeric',minute:'2-digit'}):'');
  ['fmin','fmax','fbr','fst','fcd','fuse'].forEach(function(i){var e=$(i);if(e)e[e.tagName==='SELECT'?'onchange':'oninput']=function(){fcount();draw()}});if($('fclr'))$('fclr').onclick=function(){['fmin','fmax','fbr','fst','fcd','fuse'].forEach(function(i){$(i).value=''});fcount();draw()};
  quick();draw();soldSweep();setInterval(soldSweep,90000);var h=location.hash.slice(1).toUpperCase(),buy=/-BUY$/.test(h);h=h.replace(/-BUY$/,'');if(h){var o=ALL.find(function(x){return x.code===h});if(o){try{history.replaceState(null,'',location.pathname)}catch(e){}open(o);if(buy)setTimeout(function(){var g=PP&&PP.querySelector('.btn.get');if(g)g.click()},400)}}})
 .catch(function(){$('sub').textContent='Could not load the phones. Please refresh the page.'});
/* Nov 30 · SOLD is immediate: ask the shop which of these phones were just encoded as sold (Shop Circle › _SOLD NOW, ~1 min after the sale) and hide them. */
var SOLDSET={};
function soldAsk(codes){var u=(C.ORDER||{}).URL;if(!u||!codes.length)return Promise.resolve([]);return fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({t:'sold',codes:codes})}).then(function(r){return r.json()}).then(function(j){return (j&&j.ok&&j.sold)||[]}).catch(function(){return []})}
var FULLC={};
function soldHide(list){if(!list.length)return;list.forEach(function(c){SOLDSET[c]=1;var o=ALL.find(function(x){return x.code===c});if(o)FULLC[c]=o});var before=ALL.length;ALL=ALL.filter(function(o){return !SOLDSET[o.code]});if(ALL.length!==before){var s=$('sub');if(s)s.innerHTML=s.innerHTML.replace(/\d+ phones/,ALL.length+' phones');draw(true)}
 var pp=document.querySelector('.pp:not(.ord)'),k=pp&&pp.getAttribute('data-code');if(k&&SOLDSET[k])soldMark(pp)}
/* Dec 7 · NAUNAHAN screen: lively but polite, with the 3 closest phones right away (checkout, phone page, checkout links shared to many people) */
function mine(c){try{return JSON.parse(localStorage.getItem('ka_mine')||'[]').indexOf(c)>=0}catch(e){return false}}
function goneHtml(o,paid){if(mine(o.code))return '<div class="ogone ok"><div class="gb">💪</div><h2>This unit is yours!</h2><p>Your downpayment for <b>'+esc(o.code)+'</b> is verified. We will message you for the next steps.</p>'+(C.MESSENGER?'<a class="btn l" target="_blank" rel="noopener" href="'+esc(mUrl(o))+'">Message us</a>':'')+'</div>';
  var sl=similar(o).slice(0,3);
  return '<div class="ogone"><div class="gb">😱</div><h2>Oh no! Naunahan ka na.</h2><p><b>'+esc(o.code)+'</b> ('+esc(nice(model(o)))+') is now sold. Another buyer got their downpayment verified first. One unit lang kasi each.</p>'+
   (paid?'<div class="opaid">Already sent a DP? No worries. We will move it to another unit or refund it. Just message us with your screenshot.</div>':'')+
   '<h3>Similar phones, still available</h3><div class="ogl">'+(sl.length?sl.map(function(x){return '<button class="ogi" data-goto="'+esc(x.code)+'"><img src="img/t/'+esc(x.code)+'-F.jpg" alt="" onerror="this.style.visibility=\'hidden\'"><span><b>'+esc(nice(model(x)))+'</b><small>'+esc(specs(x))+'</small><i>'+(num(x)?peso(num(x)):'')+'</i></span><em>View →</em></button>'}).join(''):'<p class="ps">No similar phone right now. Message us and we will find one for you.</p>')+'</div>'+
   '<a class="btn p" href="reco.html?like='+encodeURIComponent(o.code)+'">See more options</a>'+(C.MESSENGER?'<a class="btn l" target="_blank" rel="noopener" href="'+esc(mUrl(null))+'">Ask us on Messenger</a>':'')+'</div>'}
window.KA_GONE=goneHtml;
document.addEventListener('click',function(e){var g=e.target.closest&&e.target.closest('[data-goto]');if(!g)return;e.preventDefault();var o=ALL.find(function(x){return x.code===g.dataset.goto});[].forEach.call(document.querySelectorAll('.pp.ord'),function(z){z.remove()});if(o)open(o)});
function soldMark(pp){if(!pp||pp.querySelector('.ogone'))return;var k=pp.getAttribute('data-code'),o=k&&(ALL.find(function(x){return x.code===k})||FULLC[k]);if(!o)return;var cta=pp.querySelector('.cta');var b=document.createElement('div');b.innerHTML=goneHtml(o,false);b=b.firstChild;if(cta){cta.parentNode.insertBefore(b,cta);cta.style.display='none'}else pp.appendChild(b);[].forEach.call(pp.querySelectorAll('[data-a=reserve],.btn.get'),function(x){x.style.display='none'});var dk=pp.querySelector('.dock');if(dk)dk.style.display='none'}
function soldSweep(){soldAsk(ALL.map(function(o){return o.code})).then(soldHide)}
window.KA_SOLD={ask:soldAsk,set:SOLDSET,mark:soldMark,hide:soldHide};
window.KA_APP={nice:nice,num:num,model:model,phone:phone,condRows:condRows,copyTxt:copyTxt,mUrl:mUrl,toast:toast,specs:specs,save:save,soon:soon};
})();

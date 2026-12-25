/* MNIMONIO TSEPIS - assets/field.js | Βοηθητικό πεδίου. ΟΧΙ οδηγός. Καμία εγγραφή στο δίκτυο. */
(function(){
"use strict";
var S=window.SOURCES||{}, P=window.PENALTIES||{meta:{},dioikitika:[],poinika:[],miEpalithevmena:[]};
var K=window.MN_CONTENT||{cells:{},dich:[],traps:[],scenes:[],doubts:[]};
var PEND={"A0.2":{t:"ΠΚ 2 — επιεικέστερος νόμος",x:"ΔΕΝ έχει διαβαστεί. Για πράξη ΠΡΙΝ από αλλαγή διάταξης δεν εφαρμόζουμε μόνοι μας την παλαιότερη μορφή. Ασφαλής ενέργεια: ακριβής χρόνος πράξης στην καταγραφή, ενημέρωση εισαγγελέα."},
"A0.3":{t:"Λοιποί όροι σύλληψης",x:"Η έγκληση είναι ΑΝΑΓΚΑΙΑ ΟΧΙ ΙΚΑΝΗ. Δεν έχει συντεθεί πλήρης κατάλογος όρων (ΚΠΔ 242, 275, 278). Ασφαλής ενέργεια: ενημέρωση ΑΥ / εισαγγελέα πριν τη σύλληψη."}};
var MODE=window.MN_MODE||"embedded";
function el(i){return document.getElementById(i);}
var main=el("main"),crumb=el("crumb"),rail=el("rail");
var st={view:"home",scene:null,doubt:null,opt:0,dich:null,tab:"dio",q:"",sort:"az",payer:"all",only:false,openRow:null,pins:[],recent:[]};
var cfg={fs:16,day:false,vib:true};
try{var a=localStorage.getItem("mn_cfg");if(a)cfg=Object.assign(cfg,JSON.parse(a));}catch(e){}
try{var b=localStorage.getItem("mn_pins");if(b)st.pins=JSON.parse(b)||[];}catch(e){}
try{var c=localStorage.getItem("mn_recent");if(c)st.recent=JSON.parse(c)||[];}catch(e){}
function save(){try{localStorage.setItem("mn_cfg",JSON.stringify(cfg));localStorage.setItem("mn_pins",JSON.stringify(st.pins));localStorage.setItem("mn_recent",JSON.stringify(st.recent));}catch(e){}}
function norm(s){s=(s==null?"":String(s));try{s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,"");}catch(e){}return s.toUpperCase();}
function esc(s){return (s==null?"":String(s)).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function buzz(ms){if(!cfg.vib)return;try{if(navigator.vibrate)navigator.vibrate(ms||12);}catch(e){}}
function toast(m){var t=el("toast");t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("on");},1700);}
function eur(n){return n==null?null:Number(n).toLocaleString("el-GR");}
function money(a){if(a==null)return null;if(typeof a==="number")return eur(a)+" €";
if(Array.isArray(a))return a.map(eur).join(" / ")+" €";
if(a.min!=null&&a.max!=null)return eur(a.min)+"–"+eur(a.max)+" €";
if(a.min!=null)return "≥ "+eur(a.min)+" €";if(a.max!=null)return "≤ "+eur(a.max)+" €";
if(a.kapnistis!=null)return eur(a.kapnistis)+" / "+eur(a.ypeythynos)+" €";return null;}
function dlText(d){if(!d||d.n==null)return null;var u=d.eidos==="μήνες"?(d.n===1?"μήνα":"μήνες"):(d.n===1?"ημέρα":"ημέρες");
var q=d.eidos==="εργάσιμες"?" ΕΡΓΑΣΙΜΕΣ":(d.eidos==="ημερολογιακές"?" ΗΜΕΡΟΛΟΓΙΑΚΕΣ":"");return d.n+" "+u+q+(d.from?" από "+d.from:"");}
function lvl(ids){var any=false,un=false,mono=false,soft=false;
(ids||[]).forEach(function(id){var s=S[id];if(!s){un=true;return;}any=true;if(s.status==="Ε")un=true;
if(!s.deyteriPigi)mono=true;if(s.status==="Α"||s.status==="Δ"||!s.read)soft=true;});
if(!any||un)return "unk";if(mono||soft)return "part";return "ok";}
function lvlLabel(l){return l==="ok"?"ΠΛΗΡΗΣ ΒΑΣΗ":(l==="part"?"ΜΕ ΕΠΙΦΥΛΑΞΗ":"ΜΗ ΕΠΑΛΗΘΕΥΜΕΝΟ");}
function ansLvl(o){var l=lvl(o.src);if(o.open&&o.open.length&&l==="ok")l="part";return l;}
function vclass(v){if(v==="ΝΑΙ")return "v-yes";if(v==="ΟΧΙ")return "v-no";if(v==="ΕΞΑΡΤΑΤΑΙ")return "v-dep";
if(v==="ΑΡΙΘΜΟΣ")return "v-num";if(v==="ΥΠΟΧΡΕΩΤΙΚΑ")return "v-must";return "v-unk";}
function sName(id){for(var i=0;i<K.scenes.length;i++)if(K.scenes[i][0]===id)return K.scenes[i][1];return id;}
function dName(id){for(var i=0;i<K.doubts.length;i++)if(K.doubts[i][0]===id)return K.doubts[i][1];return id;}
function ck(){return st.scene+"|"+st.doubt;}
function curOpt(){var cc=K.cells[ck()];return cc?(cc.opts[st.opt]||null):null;}
function pushRecent(k){st.recent=st.recent.filter(function(x){return x!==k;});st.recent.unshift(k);st.recent=st.recent.slice(0,5);save();}
function findE(id){var r=null;P.miEpalithevmena.forEach(function(x){if(x.id===id)r=x;});return r;}
function nowInfo(){var d=new Date(),m=d.getMonth()+1,t=d.getHours()*60+d.getMinutes();
var summer=(m>=4&&m<=9);
var q=summer?[[900,1050],[1380,1800],[0,420]]:[[930,1050],[1320,1800],[0,450]];
var inQ=false;for(var i=0;i<q.length;i++){if(t>=q[i][0]&&t<q[i][1])inQ=true;}
var ns=summer?1260:1200,ne=summer?300:360,isN=(t>=ns)||(t<ne);
function pad(n){return (n<10?"0":"")+n;}
return {summer:summer,inQ:inQ,isN:isN,clock:pad(d.getHours())+":"+pad(d.getMinutes()),
qs:summer?"15:00–17:30 · 23:00–07:00":"15:30–17:30 · 22:00–07:30",ns:summer?"21:00–05:00":"20:00–06:00"};}
function paintNow(){var n=nowInfo();
el("now").innerHTML='<span class="chip"><b>'+n.clock+'</b></span><span class="chip">'+(n.summer?"ΘΕΡΙΝΟ":"ΧΕΙΜΕΡΙΝΟ")+' ωράριο</span>'+
'<span class="chip '+(n.inQ?"hot":"cool")+'">Ησυχία <b>'+(n.inQ?"ΤΩΡΑ ΝΑΙ":"τώρα όχι")+'</b></span><span class="chip">'+esc(n.qs)+'</span>'+
'<span class="chip '+(n.isN?"hot":"")+'">Νύχτα ΚΠΔ <b>'+(n.isN?"ΝΑΙ":"όχι")+'</b> '+esc(n.ns)+'</span>';}
function paintCrumb(){var h=[];
if(st.view==="home")h.push('<b>ΑΡΧΙΚΗ</b>');else h.push('<button data-act="home">ΑΡΧΙΚΗ</button>');
if(st.view==="scene"||st.view==="doubt"||st.view==="answer"){h.push('<span>›</span>');
if(st.view==="scene")h.push('<b>'+esc(sName(st.scene))+'</b>');else h.push('<button data-act="scene" data-s="'+st.scene+'">'+esc(sName(st.scene))+'</button>');}
if(st.view==="doubt"||st.view==="answer"){h.push('<span>›</span>');
if(st.view==="doubt")h.push('<b>'+esc(dName(st.doubt))+'</b>');else h.push('<button data-act="doubt" data-d="'+st.doubt+'">'+esc(dName(st.doubt))+'</button>');}
if(st.view==="answer")h.push('<span>›</span><b>ΑΠΑΝΤΗΣΗ</b>');
if(st.view==="tables")h.push('<span>›</span><b>ΠΙΝΑΚΕΣ</b>');
if(st.view==="traps")h.push('<span>›</span><b>ΝΟΜΙΖΩ ΟΤΙ…</b>');
if(st.view==="coverage")h.push('<span>›</span><b>ΚΑΛΥΨΗ</b>');
if(st.view==="info")h.push('<span>›</span><b>ΣΤΟΙΧΕΙΑ</b>');
if(st.view==="dich")h.push('<span>›</span><b>ΔΙΧΑΣΜΟΣ</b>');
crumb.innerHTML=h.join("");}
function openList(op){var h=['<div class="openbox"><b>ΕΚΚΡΕΜΗ ΣΚΕΛΟΣ — ΔΕΝ ΤΟ ΚΛΕΙΝΩ</b>'];
(op||[]).forEach(function(id){var e=findE(id);
if(e)h.push('<p><b style="display:inline;color:var(--magenta)">'+esc(e.case)+'</b><br>'+esc(e.fieldRule)+'</p>');
else if(PEND[id])h.push('<p><b style="display:inline;color:var(--magenta)">'+esc(PEND[id].t)+'</b><br>'+esc(PEND[id].x)+'</p>');
else h.push('<p>'+esc(id)+'</p>');});h.push('</div>');return h.join("");}
function vHome(){var h=['<div class="grid">'],cls=["","a2","a3","a4","a5","a6"];
K.scenes.forEach(function(s,i){var n=0;K.doubts.forEach(function(d){var cc=K.cells[s[0]+"|"+d[0]];if(cc)n+=cc.opts.length;});
h.push('<button class="tile '+cls[i]+'" data-act="scene" data-s="'+s[0]+'"><u>'+n+'</u><b>'+esc(s[1])+'</b><i>'+esc(s[2])+'</i></button>');});
h.push('<button class="tile util" data-act="tables"><u>'+(P.dioikitika.length+P.poinika.length)+'</u><b>ΠΙΝΑΚΕΣ</b><i>ΠΡΟΣΤΙΜΑ · ΠΟΙΝΕΣ</i></button>');
h.push('<button class="tile util2" data-act="traps"><u>'+K.traps.length+'</u><b>ΝΟΜΙΖΩ ΟΤΙ…</b><i>ΠΑΓΙΔΕΣ</i></button></div>');
var mix=st.pins.concat(st.recent).slice(0,6);
if(mix.length){h.push('<div class="sect"><h2>ΚΑΡΦΙΤΣΩΜΕΝΑ / ΠΡΟΣΦΑΤΑ</h2><span class="ln"></span></div><div class="rel" style="padding:0">');
mix.forEach(function(k){var pp=k.split("|"),cc=K.cells[pp[0]+"|"+pp[1]];if(!cc)return;var oo=cc.opts[parseInt(pp[2],10)];if(!oo)return;
h.push('<button data-act="jump" data-k="'+k+'">'+(st.pins.indexOf(k)>=0?"★ ":"")+esc(oo.label)+'</button>');});h.push('</div>');}
h.push('<div class="sect"><h2>ΕΤΟΙΜΟΙ ΔΙΧΑΣΜΟΙ — ΕΝΑ TAP</h2><span class="ln"></span></div>');
K.dich.forEach(function(d){h.push('<div class="dich"><button data-act="dich" data-id="'+d.id+'">'+esc(d.t)+'<span class="ar">'+(st.dich===d.id?"▾":"▸")+'</span></button>');
if(st.dich===d.id){h.push('<div class="bands"><div class="band"><em>ΑΝ…</em><p><b>'+esc(d.a.when)+'</b> → '+esc(d.a.then)+'</p>'+
(d.cell?'<button data-act="jumpcell" data-c="'+d.cell+'">ΠΕΡΙΣΣΟΤΕΡΑ</button>':'')+'</div><div class="band b"><em>ΑΝ…</em><p><b>'+esc(d.b.when)+
'</b> → '+esc(d.b.then)+'</p><button data-act="srcs" data-ids="'+d.src.join(",")+'" data-open="'+(d.open||[]).join(",")+'">Η ΒΑΣΗ</button></div></div>');}
h.push('</div>');});
h.push('<div class="sect"><h2>ΕΛΕΓΧΟΣ</h2><span class="ln"></span></div><div class="grid">'+
'<button class="tile a4" data-act="coverage"><b>ΚΑΛΥΨΗ</b><i>ΚΕΝΑ ΑΝΑ ΚΛΑΔΟ</i></button>'+
'<button class="tile" data-act="info"><b>ΣΤΟΙΧΕΙΑ</b><i>ΠΗΓΕΣ · ΟΡΙΑ</i></button></div>');
h.push('<p class="note">Βοηθητικό, όχι οδηγός. Κάθε απάντηση δίνει τον όρο που αλλάζει την κρίση. Η Αναφορά δεν περιλαμβάνεται σε αυτή την έκδοση.</p>');
return h.join("");}
function vScene(){var h=['<div class="q">'+esc(sName(st.scene))+' — τι σε απασχολεί;</div><div class="grid">'];
K.doubts.forEach(function(d){var cc=K.cells[st.scene+"|"+d[0]];
h.push('<button class="tile '+(cc?"":"a4")+'" data-act="doubt" data-d="'+d[0]+'"><u>'+(cc?cc.opts.length:0)+'</u><b>'+esc(d[1])+'</b><i>'+esc(d[2])+'</i></button>');});
h.push('</div><p class="note">Ίδιες θέσεις σε κάθε κλάδο. Διαλέγεις το είδος της αμφιβολίας, όχι το άρθρο.</p>');return h.join("");}
function vDoubt(){var cc=K.cells[ck()];
if(!cc)return '<div class="empty">Δεν υπάρχει επαληθευμένο περιεχόμενο για αυτόν τον συνδυασμό.<br><br><b>Ασφαλής ενέργεια:</b> καταγραφή, ενημέρωση ΑΥ / εισαγγελέα, αναμονή οδηγιών. Δεν αναστέλλουμε υποχρεωτική ενέργεια.</div>';
var h=['<div class="q">'+esc(cc.q)+'</div><div class="opts">'];
cc.opts.forEach(function(o,i){var l=ansLvl(o);
h.push('<button class="opt" data-act="opt" data-i="'+i+'"><span class="n">'+(i+1)+'</span><span>'+esc(o.label)+
'</span><span class="badge '+l+'" style="margin:0;padding:3px 8px;font-size:.6em">'+(l==="ok"?"●":(l==="part"?"◐":"○"))+'</span></button>');});
h.push('</div><p class="note">● πλήρης βάση · ◐ με επιφύλαξη · ○ μη επαληθευμένο</p>');return h.join("");}
function vAnswer(){var o=curOpt();if(!o)return vDoubt();var l=ansLvl(o),h=[];
h.push('<div class="ans"><div class="verdict '+vclass(o.verdict)+'"><h3>'+esc(o.verdict)+'</h3><p>'+esc(o.line)+'</p></div>');
h.push('<span class="badge '+l+'">'+lvlLabel(l)+'</span>');
if(o.disc)h.push('<div class="zone"><em>Ο ΟΡΟΣ ΠΟΥ ΤΟ ΑΛΛΑΖΕΙ</em><p>'+esc(o.disc)+'</p></div>');
if(o.limit)h.push('<div class="zone limit"><em>ΟΡΙΟ</em><p>'+esc(o.limit)+'</p></div>');
if(o.notify)h.push('<div class="zone notify"><em>ΕΙΔΟΠΟΙΗΣΕ ΚΑΙ</em><p>'+esc(o.notify)+'</p></div>');
if(o.open&&o.open.length){h.push('<div class="stripes"></div>'+openList(o.open));}
h.push('<button class="srcbtn" data-act="srcs" data-ids="'+o.src.join(",")+'" data-open="'+(o.open||[]).join(",")+'">Η ΒΑΣΗ — '+o.src.length+' ΠΗΓΕΣ</button>');
var key=ck()+"|"+st.opt,pin=st.pins.indexOf(key)>=0;
h.push('<div class="rel"><button data-act="pin" data-k="'+key+'">'+(pin?"★ ΚΑΡΦΙΤΣΩΜΕΝΟ":"☆ ΚΑΡΦΙΤΣΩΣΕ")+'</button>');
var cc=K.cells[ck()];if(cc)cc.opts.forEach(function(x,i){if(i!==st.opt)h.push('<button data-act="opt" data-i="'+i+'">'+esc(x.label)+'</button>');});
h.push('</div></div>');return h.join("");}
function vDich(){var d=null;K.dich.forEach(function(x){if(x.id===st.dich)d=x;});if(!d)return vHome();
var l=lvl(d.src);if(d.open&&d.open.length&&l==="ok")l="part";
var h=['<div class="q">'+esc(d.t)+'</div><span class="badge '+l+'">'+lvlLabel(l)+'</span><div class="dich" style="margin-top:10px"><div class="bands">'+
'<div class="band"><em>ΑΝ…</em><p><b>'+esc(d.a.when)+'</b><br>'+esc(d.a.then)+'</p></div>'+
'<div class="band b"><em>ΑΝ…</em><p><b>'+esc(d.b.when)+'</b><br>'+esc(d.b.then)+'</p></div></div></div>'];
if(d.open&&d.open.length)h.push(openList(d.open));
h.push('<button class="srcbtn" data-act="srcs" data-ids="'+d.src.join(",")+'" data-open="'+(d.open||[]).join(",")+'">Η ΒΑΣΗ</button>');
if(d.cell)h.push('<div class="rel"><button data-act="jumpcell" data-c="'+d.cell+'">ΑΝΟΙΓΕ ΣΤΟΝ ΣΥΝΘΕΤΗ</button></div>');
return h.join("");}
function vTraps(){var h=['<div class="q">Νομίζω ότι… — τι ισχύει σήμερα</div>'];
K.traps.forEach(function(t){h.push('<div class="card"><h4>'+esc(t.q)+'</h4><p><span class="no">'+esc(t.a)+'</span> — '+esc(t.x)+'</p>'+
'<div class="rel" style="padding:6px 0 0"><button data-act="srcs" data-ids="'+t.src.join(",")+'" data-open="'+(t.open||[]).join(",")+'">Η ΒΑΣΗ</button></div></div>');});
return h.join("");}
function inScope(r){var a=norm(r.authority);return a.indexOf("ΕΛΑΣ")>=0||a.indexOf("ΑΣΤΥΝΟΜ")>=0;}
function amtNum(a){if(a==null)return -1;if(typeof a==="number")return a;if(Array.isArray(a))return a[0];
if(a.min!=null)return a.min;if(a.kapnistis!=null)return a.kapnistis;if(a.max!=null)return a.max;return -1;}
function rows(){var q=norm(st.q),out=st.tab==="dio"?P.dioikitika.slice():(st.tab==="poi"?P.poinika.slice():P.miEpalithevmena.slice());
if(st.only&&st.tab==="dio")out=out.filter(inScope);
if(st.payer!=="all"&&st.tab==="dio")out=out.filter(function(r){var a=norm(r.authority);
if(st.payer==="dhmos")return a.indexOf("ΔΗΜ")>=0;if(st.payer==="lim")return a.indexOf("ΛΙΜΕΝ")>=0;
if(st.payer==="other")return a.indexOf("ΕΛΑΣ")<0&&a.indexOf("ΑΣΤΥΝΟΜ")<0;return true;});
if(q)out=out.filter(function(r){return norm((r.case||r.offense||"")+" "+(r.refs||"")+" "+(r.note||"")+" "+(r.why||"")+" "+(r.authority||"")).indexOf(q)>=0;});
function key(r){return norm(r.case||r.offense||"");}
if(st.sort==="az")out.sort(function(x,y){return key(x)<key(y)?-1:1;});
else if(st.sort==="za")out.sort(function(x,y){return key(x)>key(y)?-1:1;});
else if(st.sort==="hi")out.sort(function(x,y){return amtNum(y.amountEuro)-amtNum(x.amountEuro);});
else if(st.sort==="lo")out.sort(function(x,y){return amtNum(x.amountEuro)-amtNum(y.amountEuro);});
return out;}
function vTables(){var h=['<div class="tabs"><button class="'+(st.tab==="dio"?"on":"")+'" data-act="tab" data-t="dio">ΔΙΟΙΚΗΤΙΚΑ '+P.dioikitika.length+
'</button><button class="'+(st.tab==="poi"?"on":"")+'" data-act="tab" data-t="poi">ΠΟΙΝΙΚΑ '+P.poinika.length+
'</button><button class="'+(st.tab==="unk"?"on unk":"")+'" data-act="tab" data-t="unk">ΜΗ ΕΠΑΛ. '+P.miEpalithevmena.length+'</button></div>'];
h.push('<div class="tools"><div class="full"><input id="q" type="search" placeholder="Αναζήτηση χωρίς τόνους…" value="'+esc(st.q)+'"></div>'+
'<select id="sort"><option value="az"'+(st.sort==="az"?" selected":"")+'>Α → Ω</option><option value="za"'+(st.sort==="za"?" selected":"")+'>Ω → Α</option>'+
(st.tab==="dio"?'<option value="lo"'+(st.sort==="lo"?" selected":"")+'>Ποσό ↑</option><option value="hi"'+(st.sort==="hi"?" selected":"")+'>Ποσό ↓</option>':'')+'</select>'+
(st.tab==="dio"?'<select id="payer"><option value="all"'+(st.payer==="all"?" selected":"")+'>Όλες οι αρχές</option><option value="dhmos"'+(st.payer==="dhmos"?" selected":"")+'>Δήμος</option><option value="lim"'+(st.payer==="lim"?" selected":"")+'>Λιμενικό</option><option value="other"'+(st.payer==="other"?" selected":"")+'>Άλλο όργανο</option></select>':'<select disabled><option>—</option></select>')+'</div>');
if(st.tab==="unk")h.push('<div class="openbox" style="margin:0 0 10px"><b>ΞΕΧΩΡΙΣΤΟ ΤΜΗΜΑ</b><p>Καμία δεν μπαίνει σε κάρτα και καμία δεν αναμειγνύεται με τα επαληθευμένα. Κάθε μία έχει ορισμένη ασφαλή ενέργεια πεδίου.</p></div>');
if(st.tab==="poi")h.push('<p class="note">'+esc(P.meta.monadesSimeiosi||"")+'</p>');
var rs=rows(),letters={};rs.forEach(function(r){letters[norm(r.case||r.offense||"").charAt(0)]=1;});
h.push('<div class="alpha">');"ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ".split("").forEach(function(L){
h.push('<button class="'+(letters[L]?"has":"")+'" data-act="letter" data-l="'+L+'">'+L+'</button>');});h.push('</div>');
if(!rs.length)h.push('<div class="empty">Καμία γραμμή με αυτά τα φίλτρα.<br>Πάτα ΜΗΔΕΝΙΣΜΟΣ στη μπάρα κάτω.</div>');
rs.forEach(function(r,i){var L=norm(r.case||r.offense||"").charAt(0),open=st.openRow===r.id,id='L-'+L+'-'+i;
if(st.tab==="unk"){h.push('<div class="row unk" id="'+id+'"><button data-act="row" data-id="'+r.id+'"><span class="amt na">ΜΗ ΕΠΑΛ.</span><span class="cs">'+esc(r.case)+'</span></button>');
if(open)h.push('<div class="det"><div><em>ΓΙΑΤΙ</em>'+esc(r.why)+'</div><div class="op"><em>ΑΣΦΑΛΗΣ ΕΝΕΡΓΕΙΑ</em>'+esc(r.fieldRule)+'</div><div><em>ΠΗΓΗ</em>'+esc(r.sourceId)+'</div></div>');
h.push('</div>');return;}
if(st.tab==="dio"){var m=money(r.amountEuro);
h.push('<div class="row" id="'+id+'"><button data-act="row" data-id="'+r.id+'"><span class="amt'+(m?"":" na")+'">'+(m||"—")+'</span><span class="cs">'+esc(r.case)+(r.per?'<i>ανά '+esc(r.per)+'</i>':'')+'</span></button>');
if(open){var dl=dlText(r.deadline);
h.push('<div class="det"><div><em>ΑΡΧΗ ΒΕΒΑΙΩΣΗΣ</em>'+esc(r.authority||"—")+'</div><div><em>ΕΝΔΙΚΟ ΒΟΗΘΗΜΑ</em>'+(r.remedy?esc(r.remedy):'<span class="op">ΔΕΝ ΕΧΕΙ ΕΠΑΛΗΘΕΥΤΕΙ</span>')+
'</div><div><em>ΠΡΟΘΕΣΜΙΑ</em>'+(dl?esc(dl):'<span class="op">ΔΕΝ ΔΙΝΕΤΑΙ ΝΟΥΜΕΡΟ</span>')+'</div><div class="ms"><em>ΔΙΟΙΚΗΤΙΚΟ ΜΕΤΡΟ</em>'+esc(r.adminMeasure||"—")+
'</div><div><em>ΠΗΓΗ</em>'+esc(r.source||r.sourceId)+' · '+esc(r.refs||"")+'</div>'+(r.note?'<div class="op"><em>ΕΠΙΦΥΛΑΞΗ</em>'+esc(r.note)+'</div>':'')+
'<div class="rel" style="padding:4px 0 0"><button data-act="srcs" data-ids="'+r.sourceId+'" data-open="">ΑΝΟΙΓΕ ΤΗΝ ΠΗΓΗ</button></div></div>');}
h.push('</div>');return;}
var un=r.imerisiesMonades?("έως "+r.imerisiesMonades.max+" μ."):null,eu=money(r.xrimatikiEuro);
h.push('<div class="row" id="'+id+'"><button data-act="row" data-id="'+r.id+'"><span class="amt'+((un||eu)?"":" na")+'">'+esc(un||eu||"—")+'</span><span class="cs">'+esc(r.offense)+'<i>'+esc(r.eidos||"")+'</i></span></button>');
if(open){var mu=r.imerisiesMonades?("έως "+r.imerisiesMonades.max+" μονάδες"+(r.imerisiesMonades.timiMonadasEuro?(" × "+r.imerisiesMonades.timiMonadasEuro.min+"–"+r.imerisiesMonades.timiMonadasEuro.max+" € (ρητό εύρος του νόμου)"):" — τιμή μονάδας ΔΕΝ δίνεται")):"ο νόμος δεν γράφει μονάδες";
h.push('<div class="det"><div><em>ΦΥΛΑΚΙΣΗ / ΚΑΘΕΙΡΞΗ</em>'+esc(r.filakisi||"—")+'</div><div><em>ΧΡΗΜΑΤΙΚΗ ΣΕ ΗΜΕΡΗΣΙΕΣ ΜΟΝΑΔΕΣ</em>'+esc(mu)+
'</div><div><em>ΧΡΗΜΑΤΙΚΗ ΣΕ ΕΥΡΩ (ΡΗΤΑ)</em>'+(eu||"δεν δίνεται")+'</div><div><em>ΔΙΩΞΗ</em>'+esc(r.dioxi||"—")+
'</div><div class="ms"><em>ΔΙΟΙΚΗΤΙΚΟ ΜΕΤΡΟ</em>'+esc(r.adminMeasure||"—")+'</div>'+(r.note?'<div class="op"><em>ΣΗΜΕΙΩΣΗ</em>'+esc(r.note)+'</div>':'')+
'<div class="rel" style="padding:4px 0 0"><button data-act="srcs" data-ids="'+r.sourceId+'" data-open="">ΑΝΟΙΓΕ ΤΗΝ ΠΗΓΗ</button></div></div>');}
h.push('</div>');});
h.push('<p class="note">'+rs.length+' γραμμές. Κάθε ποσό δείχνει την πηγή του. Όσα δεν επαληθεύτηκαν βρίσκονται στην τρίτη καρτέλα, όχι εδώ.</p>');
return h.join("");}
function vCoverage(){var h=['<div class="q">Κάλυψη — αμφιβολία × κλάδος</div><table class="mx"><tr><th class="rh">ΚΛΑΔΟΣ</th>'];
K.doubts.forEach(function(d){h.push('<th>'+esc(d[1].replace(";",""))+'</th>');});h.push('</tr>');
var zero=0,part=0,full=0;
K.scenes.forEach(function(s){h.push('<tr><th class="rh">'+esc(s[1])+'</th>');
K.doubts.forEach(function(d){var cc=K.cells[s[0]+"|"+d[0]];
if(!cc){zero++;h.push('<td class="zero">0</td>');return;}
var bu=0,bp=0;cc.opts.forEach(function(o){var L=ansLvl(o);if(L==="unk")bu++;else if(L==="part")bp++;});
var cls=(bu===cc.opts.length)?"zero":((bu+bp===0)?"full":"part");
if(cls==="full")full++;else if(cls==="part")part++;else zero++;
h.push('<td class="'+cls+'"><button data-act="cov" data-s="'+s[0]+'" data-d="'+d[0]+'">'+cc.opts.length+'</button></td>');});
h.push('</tr>');});
h.push('</table><div class="grid" style="margin-top:12px"><div class="card"><h4 style="color:var(--green)">'+full+'</h4><p>κελιά με πλήρη βάση</p></div>'+
'<div class="card"><h4 style="color:var(--amber)">'+part+'</h4><p>με επιφύλαξη</p></div>'+
'<div class="card"><h4 style="color:var(--magenta)">'+zero+'</h4><p>κενά / μη επαληθευμένα</p></div>'+
'<div class="card"><h4>'+(K.scenes.length*K.doubts.length)+'</h4><p>συνολικά κελιά</p></div></div>');
h.push('<p class="note">Η πλοήγηση δεν εγγυάται κάλυψη. Το κενό φαίνεται εδώ ως αριθμός. Κριτήριο: όλα τα σημεία όπου εμπλέκεται η αστυνομία — όχι όλα τα άρθρα του νόμου.</p>');
return h.join("");}
function vInfo(){var n=Object.keys(S).length,mono=0,un=0;
Object.keys(S).forEach(function(k){if(!S[k].deyteriPigi)mono++;if(S[k].status==="Ε")un++;});
var h=['<div class="q">Στοιχεία &amp; όρια</div>'];
h.push('<div class="card"><h4>Δεδομένα</h4><p>Πηγές <b>'+n+'</b> · Διοικητικά <b>'+P.dioikitika.length+'</b> · Ποινικά <b>'+P.poinika.length+'</b> · Μη επαληθευμένα <b>'+P.miEpalithevmena.length+'</b></p>'+
'<p>Μονοπηγή <b>'+mono+'</b> · Επιπέδου Ε <b>'+un+'</b> · Ενημέρωση <b>'+esc(P.meta.updated||"—")+'</b></p><p>Φόρτωση: <b>'+(MODE==="external"?"εξωτερικά αρχεία data/":"ενσωματωμένο στιγμιότυπο")+'</b></p></div>');
h.push('<div class="card"><h4>Τι είναι</h4><p>Καθαρά <b>βοηθητική</b>, όχι οδηγός. Ο αστυνομικός ξέρει γενικά τι κάνει — θέλει γρήγορη και σίγουρη συμβουλή όταν αμφιβάλλει.</p>'+
'<p>Μόνο οι λίγες ενέργειες του πληρώματος στο σημείο. Η παράδοση στο Τμήμα είναι δική μας ενέργεια. Ηχομετρήσεις και σφραγίσεις εντός. Ποινές μόνο ως «τι ανακοινώνω».</p>'+
'<p>Εκτός: ΚΟΚ, επιδόσεις/ΠΒΠ/αφαιρέσεις αδειών, ναρκωτικά/όπλα ως κατηγορίες, ΑΥ/δικογραφία. <b>Η Αναφορά είναι παρκαρισμένη για το τέλος.</b></p></div>');
h.push('<div class="card"><h4>Κανόνες ακεραιότητας</h4><p>Κάθε απάντηση δένεται σε <b>έκδοση διάταξης</b> με ημερομηνία ανάγνωσης και δεύτερη πηγή. Η βεβαιότητα είναι ο <b>αδύναμος κρίκος</b>, όχι μέσος όρος.</p>'+
'<p>Όπου λείπει επαλήθευση φαίνεται <b>ρητά</b> με ασφαλή ενέργεια. Η ασφαλής ενέργεια <b>δεν αναστέλλει ποτέ υποχρεωτική ενέργεια</b> (π.χ. σφράγιση).</p>'+
'<p>Ημερήσιες μονάδες όπως ο νόμος. Μετατροπή σε ευρώ <b>δεν</b> υπολογίζεται αυτόματα.</p></div>');
h.push('<div class="card"><h4>Γιατί δεν έχει ήχο</h4><p>Χρησιμοποιείται σε ζωντανό περιστατικό με κόσμο γύρω. Οποιοσδήποτε ήχος μπορεί να εκθέσει το πλήρωμα. Αντ\u2019 αυτού υπάρχει <b>δόνηση</b> με διακόπτη στην κορυφή.</p></div>');
h.push('<div class="card"><h4>Ανοιχτά κρίσιμα</h4><p><b>Α0.2</b> ΠΚ 2 (επιεικέστερος νόμος) — δεν διαβάστηκε.</p><p><b>Α0.3</b> λοιποί όροι σύλληψης — η έγκληση δεν αρκεί μόνη.</p><p><b>ν.5187/2025 ά.95Α</b> — μονοπηγή, δεν μπαίνει σε κάρτα.</p></div>');
h.push('<p class="note">Κανένα υπάρχον αρχείο δεν αλλάζει από αυτή τη σελίδα. modals, μορφή PDF, signs και ids/πεδία του data.js μένουν αμετάβλητα.</p>');
return h.join("");}
function bindT(){var s=el("sort");if(s)s.onchange=function(){st.sort=this.value;render();};
var p=el("payer");if(p)p.onchange=function(){st.payer=this.value;render();};
var q=el("q");if(q)q.oninput=function(){st.q=this.value;var pos=this.selectionStart;main.innerHTML=vTables();bindT();var n=el("q");if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(e){}}};}
function paintRail(){rail.innerHTML='<button class="home" data-act="home">ΑΡΧΙΚΗ</button><button class="sz" data-act="fs" data-v="-1">A−</button>'+
'<button class="sz" data-act="fs" data-v="1">A+</button><button class="'+(cfg.day?"on":"")+'" data-act="day">ΗΜΕΡΑ</button>'+
'<button class="'+(cfg.vib?"on":"")+'" data-act="vib">ΔΟΝΗΣΗ</button>'+(st.view==="tables"?'<button class="'+(st.only?"on":"")+'" data-act="only">ΜΟΝΟ ΕΛ.ΑΣ.</button>':'')+
'<button data-act="reset">ΜΗΔΕΝΙΣΜΟΣ</button><button data-act="coverage">ΚΑΛΥΨΗ</button><button data-act="info">ΣΤΟΙΧΕΙΑ</button>';}
function render(){var v=st.view,h="";
if(v==="home")h=vHome();else if(v==="scene")h=vScene();else if(v==="doubt")h=vDoubt();else if(v==="answer")h=vAnswer();
else if(v==="dich")h=vDich();else if(v==="tables")h=vTables();else if(v==="traps")h=vTraps();
else if(v==="coverage")h=vCoverage();else h=vInfo();
main.innerHTML=h;paintCrumb();paintRail();bindT();window.scrollTo(0,0);}
function applyCfg(){document.documentElement.style.setProperty("--fs",cfg.fs+"px");
document.body.classList.toggle("day",!!cfg.day);
el("bDay").classList.toggle("on",!!cfg.day);el("bVib").classList.toggle("on",!!cfg.vib);
el("bDay").textContent=cfg.day?"ΝΥΧΤΑ":"ΗΜΕΡΑ";el("bVib").textContent=cfg.vib?"ΔΟΝΗΣΗ ✓":"ΔΟΝΗΣΗ ✕";save();}
function measure(){var hh=el("hdr").getBoundingClientRect().height;document.documentElement.style.setProperty("--hh",hh+"px");}
function openSheet(ids,opens){var list=(ids||"").split(",").filter(Boolean),h=[];
list.forEach(function(id){var s=S[id];
if(!s){h.push('<div class="src"><h4>'+esc(id)+'</h4><small>Δεν βρέθηκε στο μητρώο πηγών.</small></div>');return;}
var tags='<span class="tag '+(s.status==="Π"?"p":(s.status==="Ε"?"e":"w"))+'">'+esc(s.status)+'</span><span class="tag">βάρος '+s.weight+
'</span><span class="tag '+(s.deyteriPigi?"p":"w")+'">'+(s.deyteriPigi?"2 πηγές":"ΜΟΝΟΠΗΓΗ")+'</span><span class="tag">'+(s.read?("αναγν. "+esc(s.read)):"ΔΕΝ ΔΙΑΒΑΣΤΗΚΕ")+'</span>';
h.push('<div class="src"><h4>'+esc(s.title)+'</h4><div class="meta">'+tags+'</div><small>'+esc(s.law||"")+' · '+esc(s.fek||"")+'</small>'+
(s.verbatim?'<div class="vb">'+esc(s.verbatim)+'</div>':'<div class="vb">Δεν υπάρχει αυτούσιο — το κείμενο δεν διαβάστηκε ολόκληρο.</div>')+
'<small><b>Πού βρέθηκε:</b> '+esc(s.found||"—")+'</small>'+(s.overturns?'<div class="ov"><b>Τι ανατρέπει:</b> '+esc(s.overturns)+'</div>':'')+
(s.pending?'<div class="pd"><b>Τι εκκρεμεί:</b> '+esc(s.pending)+'</div>':'')+'</div>');});
var op=(opens||"").split(",").filter(Boolean);
if(op.length){h.push('<div class="src" style="border-color:var(--magenta)"><h4 style="color:var(--magenta)">ΕΚΚΡΕΜΗ</h4>');
op.forEach(function(id){var e=findE(id);
if(e)h.push('<div class="pd">'+esc(e.case)+'<br>'+esc(e.why)+'<br><b>'+esc(e.fieldRule)+'</b></div>');
else if(PEND[id])h.push('<div class="pd">'+esc(PEND[id].t)+'<br>'+esc(PEND[id].x)+'</div>');});h.push('</div>');}
el("sheetBody").innerHTML=h.join("");el("scrim").classList.add("on");el("sheet").classList.add("on");buzz(10);}
function closeSheet(){el("scrim").classList.remove("on");el("sheet").classList.remove("on");}
document.addEventListener("click",function(ev){
var t=(ev.target&&ev.target.closest)?ev.target.closest("[data-act]"):null;if(!t)return;
var a=t.getAttribute("data-act");buzz(12);
if(a==="home"){st.view="home";st.scene=null;st.doubt=null;st.dich=null;render();}
else if(a==="scene"){st.scene=t.getAttribute("data-s")||st.scene;st.view="scene";render();}
else if(a==="doubt"){st.doubt=t.getAttribute("data-d")||st.doubt;st.view="doubt";render();}
else if(a==="opt"){st.opt=parseInt(t.getAttribute("data-i"),10)||0;st.view="answer";pushRecent(ck()+"|"+st.opt);render();}
else if(a==="jump"){var p=t.getAttribute("data-k").split("|");st.scene=p[0];st.doubt=p[1];st.opt=parseInt(p[2],10)||0;st.view="answer";render();}
else if(a==="jumpcell"){var c=t.getAttribute("data-c").split("|");st.scene=c[0];st.doubt=c[1];st.view="doubt";render();}
else if(a==="cov"){st.scene=t.getAttribute("data-s");st.doubt=t.getAttribute("data-d");st.view="doubt";render();}
else if(a==="dich"){var id=t.getAttribute("data-id");if(st.view==="home"){st.dich=(st.dich===id?null:id);render();}else{st.dich=id;st.view="dich";render();}}
else if(a==="tables"){st.view="tables";st.openRow=null;render();}
else if(a==="tab"){st.tab=t.getAttribute("data-t");st.openRow=null;if(st.tab!=="dio"&&(st.sort==="hi"||st.sort==="lo"))st.sort="az";render();}
else if(a==="row"){var rid=t.getAttribute("data-id");st.openRow=(st.openRow===rid?null:rid);main.innerHTML=vTables();bindT();}
else if(a==="letter"){var L=t.getAttribute("data-l"),n=document.querySelector('[id^="L-'+L+'-"]');if(n)n.scrollIntoView({behavior:"smooth",block:"center"});else toast("Δεν υπάρχει γραμμή στο "+L);}
else if(a==="traps"){st.view="traps";render();}
else if(a==="coverage"){st.view="coverage";render();}
else if(a==="info"){st.view="info";render();}
else if(a==="srcs"){openSheet(t.getAttribute("data-ids"),t.getAttribute("data-open"));}
else if(a==="pin"){var k=t.getAttribute("data-k"),i=st.pins.indexOf(k);
if(i>=0){st.pins.splice(i,1);toast("Ξεκαρφιτσώθηκε");}else{st.pins.unshift(k);st.pins=st.pins.slice(0,6);toast("Καρφιτσώθηκε");}save();main.innerHTML=vAnswer();bindT();}
else if(a==="fs"){cfg.fs=Math.max(13,Math.min(23,cfg.fs+parseInt(t.getAttribute("data-v"),10)));applyCfg();measure();toast("Γράμματα "+cfg.fs+"px");}
else if(a==="day"){cfg.day=!cfg.day;applyCfg();}
else if(a==="vib"){cfg.vib=!cfg.vib;applyCfg();if(cfg.vib)buzz(25);toast(cfg.vib?"Δόνηση ενεργή":"Δόνηση ανενεργή");}
else if(a==="only"){st.only=!st.only;render();}
else if(a==="reset"){st.q="";st.sort="az";st.payer="all";st.only=false;st.openRow=null;render();toast("Μηδενίστηκε");}
else if(a==="closeSheet"){closeSheet();}});
el("bDay").onclick=function(){cfg.day=!cfg.day;applyCfg();buzz(12);};
el("bVib").onclick=function(){cfg.vib=!cfg.vib;applyCfg();if(cfg.vib)buzz(25);};
el("bInfo").onclick=function(){st.view="info";render();buzz(12);};
el("scrim").onclick=closeSheet;
window.addEventListener("resize",measure);
window.addEventListener("orientationchange",function(){setTimeout(measure,220);});
applyCfg();paintNow();measure();render();
setInterval(paintNow,30000);setTimeout(measure,300);setTimeout(measure,1200);
})();

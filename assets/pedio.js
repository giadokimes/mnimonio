/* Μνημόνιο Τσέπης — assets/pedio.js
   Ροή πεδίου εμπνευσμένη από pedio.html: σκηνές → υποκατηγορίες → γραμμές με <details>,
   όλα inline, μία οθόνη, μεγάλα κουμπιά, χρώμα ανά κλάδο. Δουλεύει πάνω στα ίδια
   MNIM_FINES / MNIM_POINES / MNIM_LEGAL — καμία δεύτερη πηγή δεδομένων.
   Ενισχύσεις: υποκατηγορία «Ανήλικοι και ευάλωτοι», scenes() προτάσσει dv για ανήλικο,
   certTag() = αδύναμος κρίκος από MNIM_LEGAL, μετρητής σημείων προσοχής [!] ανά υποκατηγορία.
   Δεν αγγίζει core.js, domains, legal.js, penalties.js, modals, PDF, signs, ids/πεδία. */
(function () {
  "use strict";
  if (window.__mnPedio) return;
  window.__mnPedio = true;

  var CSS = [
    "#pedView .pf-wrap{min-height:calc(100dvh - 76px);display:flex;flex-direction:column;gap:10px;padding:4px 2px 12px}",
    "#pedView .pf-wrap.end{justify-content:flex-end}",
    "#pedView .pf-wrap.start{justify-content:flex-start}",
    "#pedView h1.pf-h{font-size:1.5rem;line-height:1.2;background:var(--c,#2d4270);color:#fff;padding:14px;border-radius:12px;margin:0}",
    "#pedView .pf-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;grid-auto-rows:1fr}",
    "#pedView .pf-grid button{font:inherit;font-weight:800;color:#fff;background:var(--c,#2d4270);border:0;border-radius:12px;min-height:128px;font-size:1.55rem;text-align:center;padding:14px;cursor:pointer;line-height:1.15}",
    "#pedView .pf-grid button small{display:block;font-size:.92rem;font-weight:500;color:rgba(255,255,255,.85);margin-top:6px}",
    "#pedView .pf-grid button:active{transform:scale(.98);filter:brightness(.94)}",
    "#pedView .pf-subs{display:flex;flex-direction:column;gap:10px}",
    "#pedView .pf-subs button{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:76px;font:inherit;font-weight:800;font-size:1.35rem;border:0;border-radius:12px;border-left:14px solid var(--c,#2d4270);background:var(--surface);color:var(--ink);padding:12px 16px;cursor:pointer;text-align:left}",
    "#pedView .pf-subs button:active{transform:scale(.99)}",
    "#pedView .pf-subs em{color:#ff5a6a;font-style:normal;font-size:.95rem;font-weight:800}",
    "#pedView input.pf-q{font:inherit;width:100%;min-height:52px;padding:0 14px;border-radius:12px;border:2px solid var(--line2);background:var(--surface);color:var(--ink)}",
    "#pedView h2.pf-sec{font-size:.92rem;color:var(--mute);margin:10px 0 6px;font-weight:800;letter-spacing:.04em}",
    "#pedView details.pf-row{border-radius:0;background:none;border-bottom:2px solid var(--line);border-left:8px solid var(--c,#2d4270);padding:0 0 0 12px;margin:0}",
    "#pedView details.pf-row>summary{display:block;padding:12px 0;font-weight:400;cursor:pointer;list-style:none}",
    "#pedView details.pf-row>summary::-webkit-details-marker{display:none}",
    "#pedView details.pf-row small{display:block;font-size:.8rem;color:var(--mute)}",
    "#pedView details.pf-row strong{display:block;font-size:1.5rem;line-height:1.25;font-weight:800}",
    "#pedView details.pf-row em{font-style:normal;font-weight:800;font-size:.86rem}",
    "#pedView details.pf-row em.pf-warn{color:#ff5a6a}",
    "#pedView details.pf-row em.pf-cert{color:var(--violet)}",
    "#pedView details.pf-row p{padding:4px 0 12px;font-size:1rem;line-height:1.5;white-space:pre-line}",
    "#pedView details.pf-row p b{color:var(--mute);font-size:.78rem;letter-spacing:.06em}",
    "#pedView .pf-all{font:inherit;font-weight:800;color:var(--cyan);background:var(--overlay);border:1px solid var(--line2);border-radius:12px;min-height:56px;padding:12px;cursor:pointer;width:100%}",
    "#pedView .pf-empty{color:var(--mute);padding:18px;text-align:center}",
    "#pedView .pf-home{display:flex;flex-direction:column;justify-content:flex-end;gap:12px;min-height:calc(100dvh - 150px);padding:8px 2px}",
    "#pedView .pf-hometitle{font-size:1.05rem;font-weight:800;letter-spacing:.04em;color:var(--ink);margin:0 0 2px}",
    "#pedView .pf-homesub{font-size:.82rem;color:var(--mute);margin:0 0 14px;line-height:1.5}",
    "#pedView .pf-scenegrid{display:grid;grid-template-columns:1fr 1fr;gap:11px;grid-auto-rows:1fr}",
    "#pedView .pf-scene{position:relative;overflow:hidden;border:0;border-radius:14px;min-height:132px;padding:16px 15px;font:inherit;font-weight:800;font-size:1.6rem;line-height:1.12;text-align:left;color:#fff;cursor:pointer;background:linear-gradient(160deg,var(--c),color-mix(in srgb,var(--c) 72%,#000));box-shadow:0 8px 22px rgba(0,0,0,.32)}",
    "#pedView .pf-scene::after{content:'';position:absolute;inset:0;background:radial-gradient(120px 80px at 85% 12%,rgba(255,255,255,.22),transparent 70%);pointer-events:none}",
    "#pedView .pf-scene small{display:block;font-size:.82rem;font-weight:600;color:rgba(255,255,255,.82);margin-top:8px;letter-spacing:.03em}",
    "#pedView .pf-scene .pf-cnt{position:absolute;top:12px;right:13px;font-size:.74rem;font-weight:800;background:rgba(0,0,0,.28);border-radius:999px;padding:3px 9px;letter-spacing:.04em}",
    "#pedView .pf-scene:active{transform:scale(.97);filter:brightness(.95)}",
    "#pedView .pf-quick{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}",
    "#pedView .pf-quick button{flex:1 1 auto;min-height:52px;border-radius:12px;border:1px solid var(--line2);background:var(--surface);color:var(--ink);font:inherit;font-weight:700;font-size:.82rem;cursor:pointer;padding:10px 12px}",
    "#pedView .pf-quick button:active{transform:scale(.98);border-color:var(--cyan);color:var(--cyan)}",
    "@media(max-width:360px){#pedView .pf-scene{font-size:1.4rem;min-height:118px}}",
    "@media(prefers-reduced-motion:reduce){#pedView .pf-scene{transition:none}}"
  ].join("");
  function inject(){ if(document.getElementById("mn-pedio-css"))return; var s=document.createElement("style"); s.id="mn-pedio-css"; s.textContent=CSS; document.head.appendChild(s); }

var SC=[["episodes","ΚΑΒΓΑΣ","ΑΝΘΡΩΠΟΙ"],["shops","ΜΑΓΑΖΙ","ΚΥΕ / ΕΜΠΟΡΙΟ"],["animals","ΖΩΟ","ΟΠΟΙΟΔΗΠΟΤΕ"],["dv","ΣΠΙΤΙ","ΕΝΔΟΟΙΚΟΓΕΝΕΙΑΚΗ"],["noise","ΔΡΟΜΟΣ","ΗΣΥΧΙΑ / ΘΟΡΥΒΟΣ"],["planning","ΕΡΓΟΤΑΞΙΟ","ΑΥΘΑΙΡΕΤΟ"]];
var COL={episodes:"#a3123a",shops:"#6b2fa0",animals:"#8a4b00",dv:"#0847a6",noise:"#00665c",planning:"#4a5563"};
var SUB={episodes:[["Σωματική βλάβη",/ΠΚ 3(0[89]|1[0-4])/],["Κατά αστυνομικού / υπαλλήλου",/ΠΚ 16[78]/],["Απειλή και εξύβριση",/ΠΚ (333|36)/],["Ανήλικοι και ευάλωτοι",/ανήλικ|παιδ|ΚΠΔ 99Β|α\.15/i],["Λοιπά",/zzz/]],
shops:[["Κάπνισμα",/Κάπνισμα/],["Υπαίθριο, λαϊκή, καντίνα",/παίθρι|αϊκ|ΑΝΤΙΝΑ|πλανόδι/i],["Μουσική, πνευματικά",/2121|φωνογραφ|Οπτικοακ|Υλικοί|Η\/Υ/],["Ησυχία",/ησυχ|ηχοστάθμ/i],["Άδειες και λειτουργία",/./]],
animals:[["Κακοποίηση, εγκατάλειψη",/Κακοπ|Εγκατάλ|βασαν|Φόνος|ΚΛΟΠΗ|ακρωτηρ|μικροτσίπ/i],["Σήμανση, έγγραφα, στείρωση",/σήμανσ|διαβατ|στείρωσ|βιβλιαρ|chip/i],["Περίπατος, διαμέρισμα",/περίπατ|περιττ|διαμέρ|απορρίμ|κλουβί$/i],["Μεταφορά",/Μεταφορά|Μετακίνηση/],["Εμπορία, εκθέσεις, θεάματα",/μπορί|κθεσ|θεάμ|τσίρκο|PET|κδήλωσ|α\.23/i],["Ανήλικοι και ευάλωτοι",/ανήλικ|παιδ|ΚΠΔ 99Β|α\.15/i],["Λοιπά",/zzz/]],
dv:[["Βία και απειλή",/σωματική|απειλή|Απειλή|ΠΚ 3(0|1)/],["Παραβίαση μέτρων",/169Α|18§4/],["Ανήλικοι και ευάλωτοι",/ανήλικ|παιδ|ΚΠΔ 99Β|α\.15/i],["Λοιπά",/zzz/]]};
window.__MN_TRAP_COUNT={"pk-468":1,"pk-18":1,"pk-51":1,"n3904-31":1,"n3904-31-8":1,"n5369-58":1,"pk-167-2026":1,"pk-167":1,"pk-313":1,"pk-189":1,"pk-309":1,"pk-309-2021":1,"pk-310":1,"pk-310-2021":1,"pk-312-2024":1,"pk-315a":1,"pk-361":1,"pk-361-2024":1,"pk-363":1,"pk-368":1,"pk-114":1,"pk-114-v":1,"pk-117":1,"kpd-275":1,"kpd-275-2":1,"kpd-242":1,"kpd-256":1,"pk-57-2024":1,"pk-57-v2024":1,"pk-52-2024":1,"pk-52-v2024":1,"n4637-10":1,"n4055-37":1,"n4055-37-3":1,"a5-3010-4":1,"ad3-1996":1,"n4249-57":1,"n4442-15":1,"n4442-34":1,"n4442-15-34":1,"kya16228-14":1,"kya-16228-14":1,"kya80727":1,"kya-80727-2019":1,"n4633-16":1,"n2121-65a":1,"kya358834":1,"kya-358834-2025":1,"n4830-34":1,"n4830-35":1,"n5143-48":1,"n4830-33":1,"n4830-24":1,"n4830-9":1,"n4830-15":1,"n4830-10":1,"n4830-37":1,"n4830-25":1,"n4830-19":1,"n3500":1,"n5172":1,"pk-330-2025":1,"pk-311":1,"n4495-46":1,"n4495-94":1,"n4495-92":1,"n4264-30":1,"n4264-31":1,"n4264-32":1,"n4264-33":1,"n4403-53":1,"n3169-3":1,"pd141-74":1,"pd141-96":1,"pd254-2004":1,"diatagi-2024":1,"diatagi-5-4-2024":1,"n5344-14a":1,"kpd-99b":1,"ak-1532":1,"ak-924":1,"n5369-59":1,"pk-323b":1,"n5314-721":1,"n4478":1,"n4139":1,"n2168":1,"kok-5209":1};
var m=document.getElementById("pedBody"),back=document.getElementById("pedBack");
function e(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return"&#"+c.charCodeAt(0)+";"})}
function num(a){if(a==null)return"";if(typeof a!=="object")return a.toLocaleString("el-GR");if(a.kapnistis!=null)return num(a.kapnistis)+" (καπνίζων) / "+num(a.ypeythynos)+" (υπεύθυνος)";if(Array.isArray(a))return a.map(num).join(" / ");if(a.min!=null&&a.max!=null)return num(a.min)+"–"+num(a.max);return a.min!=null?"από "+num(a.min):a.max!=null?"έως "+num(a.max):""}
function scenes(x){
  var t=(x.case||x.offense)+" "+x.legal+" "+x.sourceId+" "+(x.note||"");
  var minor=/ανήλικ|παιδ|ΚΠΔ 99Β|α\.15|νηλίκ/i.test(t);
  if(/4495/.test(t))return minor?["planning","dv"]:["planning"];
  if(/3500/.test(t))return["dv"];
  if(/ησυχ|ηχοστάθμ/i.test(t))return minor?["noise","dv","shops"]:["noise","shops"];
  if(/4830/.test(t))return minor?["animals","dv"]:["animals"];
  if(/ΠΚ (312|330|333|169Α)/.test(t))return["episodes","dv"];
  if(/ΠΚ /.test(t))return minor?["episodes","dv"]:["episodes"];
  return minor?["shops","dv"]:["shops"]}
function line(k,v){return v?"<p><b>"+k+":</b> "+e(v)+"</p>":""}
function row(x){
  var fine=!!x.case,name=x.case||x.offense,ref="",i=name.indexOf(" — ");
  if(!fine&&i>0){ref=name.slice(0,i);name=name.slice(i+3)}
  var pen,d=x.deadline||{},u=x.imerisiesMonades;
  if(fine)pen=x.amountEuro!=null?num(x.amountEuro)+" €":"Ποσό: δες λεπτομέρειες";
  else pen=[x.filakisi,x.xrimatikiEuro!=null?"χρηματική "+num(x.xrimatikiEuro)+" €":"",u&&u.max?"έως "+u.max+" ημερήσιες μονάδες":""].filter(Boolean).join(" · ")||"Δεν αναγράφεται";
  var body=fine?line("Ανά",x.per)+line("Μέτρο",x.adminMeasure)+line("Αντιρρήσεις",[x.remedy,d.n?d.n+" "+(d.eidos||"ημέρες")+(d.from?" από "+d.from:""):""].filter(Boolean).join(" — "))+line("Αρχή",x.authority)+line("Βάση",x.source||x.refs)
    :line("Είδος",x.eidos)+line("Μέτρο",x.adminMeasure)+line("Σημείωση",x.note);
  return '<details class="row"><summary><small>'+e(ref)+"</small>"+e(name)+"<strong>"+e(pen)+"</strong>"+(x.dioxi?"<em>Δίωξη: "+e(x.dioxi)+"</em>":"")+(certTag(x))+"</summary>"+body+"</details>"}
function certTag(x){
  var L=window.MNIM_LEGAL||[],map={};L.forEach(function(l){if(l&&l.id)map[l.id]=l});
  var ids=String(x.legal||"").split(/[\s,]+/).filter(Boolean);
  if(!ids.length)return x.status==="Π"?"":'<em> Με επιφύλαξη</em>';
  var worst="ok";
  ids.forEach(function(id){var l=map[id];if(!l){worst="unk";return}if(l.status!=="verified"||!l.verbatim||!l.verified){if(worst==="ok")worst="part"}});
  return worst==="ok"?'':worst==="unk"?'<em> Μη επαληθευμένο</em>':'<em> Με επιφύλαξη</em>';
}
function pfRender(){
  var k=history.state,h;
  if(!k){
      var counts={};
      SC.forEach(function(s){counts[s[0]]=0});
      (window.MNIM_FINES||[]).concat(window.MNIM_POINES||[]).forEach(function(x){ scenes(x).forEach(function(sc){ if(counts[sc]!=null) counts[sc]++; }); });
      var W=window.__MN_TRAP_COUNT||{};
      var trapTotal=0; (window.MNIM_FINES||[]).concat(window.MNIM_POINES||[]).forEach(function(x){ String(x.legal||"").split(/[\s,]+/).forEach(function(i){ if(W[i]) trapTotal++; }); });
      h='<div class="pf-home">'+
        '<p class="pf-hometitle">Τι έχεις μπροστά σου;</p>'+
        '<p class="pf-homesub">Διάλεξε σκηνή. Όλα ανοίγουν εδώ — ποσά, ποινές, μέτρα, αντιρρήσεις. Χωρίς μετάβαση σε άλλη οθόνη.</p>'+
        '<div class="pf-scenegrid">'+SC.map(function(s){
          return '<button class="pf-scene" style="--c:'+COL[s[0]]+'" data-s="'+s[0]+'"><span class="pf-cnt">'+(counts[s[0]]||0)+'</span>'+s[1]+'<small>'+s[2]+'</small></button>';
        }).join("")+'</div>'+
        '<div class="pf-quick">'+
          '<button id="pedAll">Όλες οι κάρτες</button>'+
          (trapTotal?'<button data-s="traps">Σημεία προσοχής · '+trapTotal+' [!]</button>':'')+
        '</div>'+
      '</div>';
    }
  else if(k==="__traps"){
      var W=window.__MN_TRAP_COUNT||{};
      var rows=[];
      (window.MNIM_FINES||[]).concat(window.MNIM_POINES||[]).forEach(function(x){
        var ids=String(x.legal||"").split(/[\s,]+/);
        ids.forEach(function(i){ if(W[i]){ rows.push(x); } });
      });
      /* μοναδικές εγγραφές */
      var seen={},uniq=[]; rows.forEach(function(x){ var key=x.id||(x.case||x.offense); if(!seen[key]){seen[key]=1;uniq.push(x);} });
      h='<h1 class="pf-h" style="--c:#b00012">ΣΗΜΕΙΑ ΠΡΟΣΟΧΗΣ</h1><p class="pf-homesub" style="margin-bottom:10px">Διατάξεις με παγίδα, νέα τροποποίηση ή αμφιβολία. Ανοίγουν επιτόπου.</p><div style="--c:#b00012">'+uniq.map(row).join("")+'</div>';
    }
  else{
    var p=k.split("|"),id=p[0],s=SC.filter(function(a){return a[0]===id})[0],subs=SUB[id];
    var mine=function(list){return(list||[]).filter(function(x){return scenes(x).indexOf(id)>-1})};
    var sub=function(x){var t=(x.case||x.offense)+" "+x.sourceId;for(var i=0;i<subs.length;i++)if(subs[i][1].test(t))return i};
    var pick=function(list){var r=mine(list);return subs&&p[1]!=null&&p[1]!=="all"?r.filter(function(x){return sub(x)==p[1]}):r};
    var head='<h1 style="--c:'+COL[id]+'">'+s[1]+(subs&&p[1]>=0?" · "+subs[p[1]][0]:"")+"</h1>";
    if(subs&&p[1]==null){
      var all=mine(window.MNIM_POINES).concat(mine(window.MNIM_FINES));
      h=head+'<div class="subs" style="--c:'+COL[id]+'">'+subs.map(function(u,i){var c=all.filter(function(x){return sub(x)===i}).length;var TRAPN=function(list){var W=window.__MN_TRAP_COUNT||{};var n=0;list.forEach(function(x){var ids=String(x.legal||"").split(/[\s,]+/);ids.forEach(function(i){if(W[i])n++})});return n};var wn=TRAPN(all.filter(function(x){return sub(x)===i}));return c?'<button data-s="'+id+"|"+i+'"><span>'+u[0]+(wn?' <em style="color:#b00012;font-style:normal">· '+wn+' [!]</em>':'')+"</span><span>"+c+"</span></button>":""}).join("")+'<button data-s="'+id+'|all"><span>Όλα και αναζήτηση'+(TRAPN(all)?' <em style="color:#b00012;font-style:normal">· '+TRAPN(all)+' [!]</em>':'')+"</span><span>"+all.length+"</span></button></div>";
    }else{
      var sec=function(t,list){var r=pick(list);return r.length?"<h2>"+t+" ("+r.length+")</h2>"+'<div style="--c:'+COL[id]+'">'+r.map(row).join("")+"</div>":""};
      h=head+"<input id=q type=search placeholder='Φίλτρο: λέξη ή άρθρο'>"+sec("Ποινές",window.MNIM_POINES)+sec("Διοικητικά πρόστιμα",window.MNIM_FINES)}}
  m.innerHTML=h;m.style.justifyContent=!k||m.querySelector(".subs")?"flex-end":"flex-start";back.disabled=!k;scrollTo(0,0)}
function n(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
m.oninput=function(ev){var q=n(ev.target.value);[].forEach.call(m.querySelectorAll(".row"),function(r){r.hidden=n(r.textContent).indexOf(q)<0})};
m.onclick=function(ev){var b=ev.target.closest("[data-s]");if(b){push(b.dataset.s)}};
back.onclick=function(){pop()};
pfRender();


  var stack = [];
  function push(s){ stack.push(s); pfRender(); syncBack(); }
  function pop(){ if(!stack.length){ return false; } stack.pop(); pfRender(); syncBack(); return true; }
  function current(){ return stack.length ? stack[stack.length-1] : null; }
  function syncBack(){ var b=document.getElementById("pedBack"); if(b) b.disabled = !stack.length; }

  /* Το pfRender διαβάζει history.state· το προσομοιώνουμε με getter. */
  try { Object.defineProperty(window.history, "state", { configurable:true, get:function(){ return current(); } }); } catch(e){}

  m.onclick = function(ev){
    var b=ev.target.closest("[data-s]");
    if(b){
      if(b.dataset.s==="traps"){ push("__traps"); return; }
      push(b.dataset.s);
    }
  };
  var backEl = document.getElementById("pedBack");
  if(backEl) backEl.onclick = function(){ if(!pop()) close(); };
  var allEl = document.getElementById("pedAll");
  if(allEl) allEl.onclick = function(){ close(); };

  var view = document.getElementById("pedView");
  function open(){
    if(!view) return;
    stack = [];
    inject();
    view.classList.add("open");
    view.setAttribute("aria-hidden","false");
    pfRender();
    syncBack();
    var bb=document.getElementById("pedBody"); if(bb) bb.scrollTop=0;
  }
  function close(){
    if(!view) return;
    view.classList.remove("open");
    view.setAttribute("aria-hidden","true");
    stack = [];
  }
  function isOpen(){ return !!(view && view.classList.contains("open")); }

  document.addEventListener("click", function(e){
    var t=e.target; if(!t||!t.closest) return;
    if(t.closest("#pedOpen")){ e.preventDefault(); open(); return; }
  }, true);
  document.addEventListener("keydown", function(e){
    if(e.key==="Escape" && isOpen()){ e.preventDefault(); if(!pop()) close(); }
  });

  window.MN_PEDIO = { open: open, close: close, isOpen: isOpen };
})();

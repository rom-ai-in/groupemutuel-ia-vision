(function(){"use strict";
var D=window.__DATA__||{},LANGS=["fr","de","it","en"],I18N=D.i18n||{},DI=D.data_i18n||{},ENUMS=D.enums||{},UIFR=D.ui_fr||{};
var qs=new URLSearchParams(location.search);
var lang=qs.get("lang")||(function(){try{return localStorage.getItem("gm_lang")}catch(e){return null}})()||"fr";if(LANGS.indexOf(lang)<0)lang="fr";
if(qs.get("static"))document.body.classList.add("static");
var FR={};
function u(k){var t=lang!=="fr"&&I18N[lang]&&I18N[lang]["ui."+k];if(t)return t;if(k==="grp"||k==="cat"){var o={},b=UIFR[k]||{};for(var x in b){o[x]=(lang!=="fr"&&I18N[lang]&&I18N[lang]["ui."+k+"."+x])||b[x]}return o}var v=UIFR[k];return v===undefined?k:v}
function T(k){var d=I18N[lang];return(lang!=="fr"&&d&&d[k])?d[k]:FR[k]}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function nf(n,d){if(n==null||isNaN(n))return"–";var neg=n<0;n=Math.abs(n);var s=Number(n).toFixed(d||0).split(".");s[0]=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,"'");return(neg?"−":"")+s.join(lang==="en"?".":",")}
function mio(n){return nf(n/1e6,1)}
function $(id){return document.getElementById(id)||document.createElement("div")}
function has(id){return !!document.getElementById(id)}
var BASE=document.documentElement.getAttribute("data-base")||"";
var FRN=D.fr_new||{};function S(k){var d=I18N[lang];return(lang!=="fr"&&d&&d[k])||FRN[k]||k}
/* ---------- data ---------- */
var BASEU=D.use_cases||[],BASEP=D.processes||[],UCS=[],PROCS=[];
var TEXTF=["name","actor","description","current_pain","agent_actions","human_in_the_loop","calculation","other_benefits","legal_notes","integration","security","kpis","steps","step_details","actors","systems","legal_basis","documents","deadlines","frictions","ai_opportunities","note"];
function merge(base,kind){var tr=lang!=="fr"&&DI[lang]&&DI[lang][kind];if(!tr)return base.slice();var m={};tr.forEach(function(x){m[x.id]=x});
 return base.map(function(x){var t=m[x.id],o={};for(var k in x)o[k]=x[k];if(!t)return o;TEXTF.forEach(function(f){var v=t[f];if(v!=null&&v!==""&&!(Array.isArray(v)&&!v.length))o[f]=v});
  if(t.volume&&x.volume){o.volume={};for(var k2 in x.volume)o.volume[k2]=x.volume[k2];if(t.volume.unit)o.volume.unit=t.volume.unit;if(t.volume.basis)o.volume.basis=t.volume.basis}
  if(t.annual_volume&&x.annual_volume){o.annual_volume={};for(var k3 in x.annual_volume)o.annual_volume[k3]=x.annual_volume[k3];if(t.annual_volume.unit)o.annual_volume.unit=t.annual_volume.unit}return o})}
function enumL(kind,v){if(kind==="priority"&&/^(qw|ps|co|ad)$/.test(v))return u("q."+v);if(lang==="fr"&&kind==="priority"&&v==="Quick win")return u("qwFr");var e=ENUMS[kind]&&ENUMS[kind][v];return(e&&e[lang])||v}
function load(){UCS=merge(BASEU,"use_cases");PROCS=merge(BASEP,"processes")}
function gk(s){s=(s||"").toLowerCase();if(s.indexOf("ass")===0)return"ass";if(s.indexOf("ent")===0)return"ent";if(s.indexOf("ges")===0)return"ges";if(s.indexOf("pil")===0)return"pil";return"ass"}
function ucG(x){return gk(x.group)}function prC(p){return gk(p.id)}
function lvl(r){var s=String(r||"").toLowerCase();return s.indexOf("faible")===0?1:s.indexOf("moyen")===0?2:s.indexOf("élev")===0?3:0}
function gtype(x){var mu=MUC[x.id];if(mu)return(mu.method==="DUREE"||mu.method==="INDUS")?"fin":"cap";var t=(x.gain_type||"capacité").toLowerCase();return t.indexOf("capac")===0?"cap":t.indexOf("financ")===0?"fin":"emp"}
function prioCls(p){if(p==="qw"||p==="ps"||p==="co"||p==="ad")return p==="qw"?"qw":"mt";p=String(p||"").toLowerCase();return p.indexOf("quick")===0?"qw":p==="poc"?"poc":"mt"}
function ucById(id){for(var i=0;i<UCS.length;i++)if(UCS[i].id===id)return UCS[i]}
function prById(id){for(var i=0;i<PROCS.length;i++)if(PROCS[i].id===id)return PROCS[i]}
/* ---------- gains (dashboard hypotheses) ---------- */
var H={rate:110,am:100},EC={},MUC={};
function ENG(h,list){h=h||H;var key=h.rate+"|"+h.am+"|"+(list?list.map(function(x){return x.id}).join(","):"*");if(EC[key])return EC[key];
 var m=D.scoring;if(list)m=JR.subset(m,list.map(function(x){return x.id}));return EC[key]=JR.compute(m,{TAUX_H:h.rate,MULT_ADOPT:h.am/100})}
function gains(x,h){var R=ENG(h);return[0,1,2].map(function(i){var r=R.rows[x.id+"|"+i];return r?r.ss:0})}
function totals(list,h){var R=ENG(h,list),S3=R.scen;return{cap:S3.map(function(t){return t.cap_net}),net:S3.map(function(t){return t.cap_net}),fin:S3.map(function(t){return t.fin}),tot:S3.map(function(t){return t.ss}),fte:S3[1].fte}}
function engineSync(){if(!D.scoring||!JR)return;(D.scoring.use_cases||[]).forEach(function(u){MUC[u.id]=u});var R=JR.compute(D.scoring),Q={q_qw:"qw",q_sb:"ps",q_fi:"co",q_dp:"ad"};
 R.scores.forEach(function(r){var x=null;BASEU.forEach(function(b){if(b.id===r.id)x=b});if(!x)return;x.priority=Q[r.quadrant];x.feasibility=Math.round(r.feas_adj*10)/10;x.value=Math.round(r.impact*10)/10;x.risk=MUC[r.id].risk;x._rank=r.rank})}
/* ---------- sheet ---------- */
var MLAB={TEMPS:"m.TEMPS",COUTS:"m.COUTS",NONMON:"m.NONMON",DUREE:"m.DUREE",INDUS:"m.INDUS"};
function calcSec(x){var mu=MUC[x.id];if(!mu)return"";var r=ENG().rows[x.id+"|1"];
 var basis=x.volume&&x.volume.basis;
 return'<h4>'+u("calc")+'</h4><p>'+esc(S("uc.calc").replace("{vol}",nf(mu.volume,0)+" "+(mu.volume_unit||"")).replace("{ad}",nf(mu.adoption[1]*100,0)).replace("{x}",nf(mu.x[1],mu.x[1]%1?1:0)+" "+(mu.x_unit||"")).replace("{g}",mio(r.ss)))+'</p><p style="font-size:13px;color:var(--grey);margin-top:4px">'+esc(S(MLAB[mu.method]||"m.TEMPS"))+(basis?" "+esc(S("uc.vol"))+" "+esc(basis):"")+'</p><p><a class="lk" href="'+BASE+'outils/simulateur.html">'+esc(S("uc.sim"))+'</a></p>'}
function openSheet(t,html){$("shT").innerHTML=t;$("shB").innerHTML=html;$("shB").scrollTop=0;document.body.classList.add("sheet-on")}
function closeSheet(){document.body.classList.remove("sheet-on")}
function ucSheet(id){var x=ucById(id);if(!x)return;var g=gains(x),t=gtype(x);
 var h='<p style="margin-bottom:10px"><span class="tag '+prioCls(x.priority)+'">'+esc(enumL("priority",x.priority))+'</span> <span class="lvl l'+lvl(x.risk)+'">'+u("risk")+" "+esc(enumL("risk",x.risk))+'</span> <span class="tag">'+u("ax.impact")+" "+x.value+'/5</span> <span class="tag">'+u("feas")+" "+x.feasibility+'/5</span></p>';
 h+=t==="emp"?'<p class="note">'+u("empT")+'</p>':'<div class="gl3"><div><b>'+mio(g[0])+'</b><span>'+u("low")+'</span></div><div class="m"><b>'+mio(g[1])+'</b><span>'+u("mid")+'</span></div><div><b>'+mio(g[2])+'</b><span>'+u("high")+'</span></div></div><p style="font-size:12px;color:var(--mid);margin-top:6px">CHF '+u("mio")+" "+u("perYear")+" · "+u(t==="cap"?"capT":"finT")+'</p>';
 function sec(k,v){if(!v||(Array.isArray(v)&&!v.length))return"";return'<h4>'+u(k)+'</h4>'+(Array.isArray(v)?'<ul>'+v.map(function(a){return"<li>"+esc(a)+"</li>"}).join("")+'</ul>':'<p>'+esc(v)+'</p>')}
 h+=sec("desc",x.description)+sec("pain",x.current_pain)+sec("agent",x.agent_actions)+sec("human",x.human_in_the_loop);
 h+='<h4>'+u("impacted")+'</h4><div class="ucl">'+(x.process_ids||[]).map(function(pid){var p=prById(pid);return'<button data-gop="'+esc(pid)+'"><span>'+esc(pid)+" · "+esc(p?p.name:"")+'</span><b>›</b></button>'}).join("")+'</div>';
 h+=calcSec(x)+sec("integration",x.integration)+sec("security",x.security)+sec("legalN",x.legal_notes)+sec("kpis",x.kpis)+sec("other",x.other_benefits);
 if(x.sources&&x.sources.length)h+='<h4>'+u("sources")+'</h4><p style="font-size:12px;word-break:break-all">'+x.sources.map(function(s){return/^https?:/.test(s)?'<a href="'+esc(s)+'" target="_blank" rel="noopener">'+esc(s)+'</a>':esc(s)}).join("<br>")+'</p>';
 h+='<p class="note">'+u("hypNote")+'</p>';
 openSheet(esc(x.id)+" · "+esc(x.name),h)}
document.addEventListener("click",function(e){var b=e.target.closest("[data-uc]");if(b){e.preventDefault();ucSheet(b.getAttribute("data-uc"));return}
 var p=e.target.closest("[data-gop]");if(p){e.preventDefault();closeSheet();goProc(p.getAttribute("data-gop"))}});
/* ---------- processes ---------- */
var PS={cat:"ass",sel:null,open:-1};
function goProc(id){if(!has("pdet")){location.href=BASE+"outils/processus.html#"+id;return}var p=prById(id);if(!p)return;PS.cat=prC(p);PS.sel=id;PS.open=-1;renderProc();$("pdet").scrollIntoView({behavior:"smooth",block:"start"})}
function renderProc(){var seg=$("pseg");if(!PROCS.length){$("pdet").innerHTML='<div class="empty">'+u("empty").replace("{f}","data/processes.json")+'</div>';return}
 seg.innerHTML=["ass","ent","ges","pil"].map(function(c){var n=PROCS.filter(function(p){return prC(p)===c}).length;return'<button data-c="'+c+'" class="'+(PS.cat===c?"on":"")+'">'+u("cat")[c]+' <span class="c">'+n+'</span></button>'}).join("");
 var ps=PROCS.filter(function(p){return prC(p)===PS.cat});if(!PS.sel||!ps.some(function(p){return p.id===PS.sel}))PS.sel=ps[0]&&ps[0].id;
 $("pchips").innerHTML=ps.map(function(p){var n=UCS.filter(function(x){return(x.process_ids||[]).indexOf(p.id)>=0}).length;return'<button class="pchip'+(p.id===PS.sel?" on":"")+'" data-p="'+p.id+'"><b>'+p.id+'</b><span>'+esc(p.name)+'</span><em>'+n+" "+u("ucs")+'</em></button>'}).join("");
 var p=prById(PS.sel),sd=p.step_details||[],linked=UCS.filter(function(x){return(x.process_ids||[]).indexOf(p.id)>=0});
 var h='<div class="lbl">'+esc(p.id)+" · "+u("cat")[prC(p)]+'</div><h3>'+esc(p.name)+'</h3>';
 if(p.annual_volume&&p.annual_volume.value)h+='<p class="pmeta"><b>'+u("volume")+' :</b> '+nf(p.annual_volume.value)+" "+esc(p.annual_volume.unit||"")+'</p>';
 h+='<div class="pgrid"><div><div class="lbl">'+u("steps")+' <span style="text-transform:none;letter-spacing:0;font-weight:400">· '+u("tapStep")+'</span></div><ol class="steps">';
 (p.steps||[]).forEach(function(s,i){var d=sd[i]||{},has=d.friction&&d.friction!=="—";
  h+='<li class="stp'+(PS.open===i?" open":"")+'" data-i="'+i+'"><button><span class="k">'+(i+1)+'</span><span class="t">'+esc(s)+'</span>'+(has?'<span class="fl" title="'+u("friction")+'"></span>':"")+'<svg class="ic chev"><path d="M6 9l6 6 6-6"/></svg></button><div class="bd">'+
  (d.system&&d.system!=="—"?'<div><b>'+u("system")+' :</b> '+esc(d.system)+'</div>':"")+(d.documents_deadline&&d.documents_deadline!=="—"?'<div><b>'+u("docs")+' :</b> '+esc(d.documents_deadline)+'</div>':"")+
  (has?'<div class="fr"><b>'+u("friction")+' :</b> '+esc(d.friction)+'</div>':"")+(d.ai_opportunity?'<div class="op"><b>'+u("opp")+' :</b> '+esc(d.ai_opportunity)+'</div>':"")+'</div></li>'});
 h+='</ol></div><div><div class="lbl">'+u("linked")+'</div><div class="ucl">'+(linked.length?linked.map(function(x){return'<button data-uc="'+x.id+'"><span>'+x.id+" · "+esc(x.name)+'</span><b>'+(gtype(x)==="emp"?"–":mio(gains(x)[1]))+'</b></button>'}).join(""):'<p>'+u("noLink")+'</p>')+'</div>';
 h+='<div class="lbl" style="margin-top:16px">'+u("actors")+'</div><p style="font-size:14px;color:var(--grey)">'+(p.actors||[]).map(esc).join(" · ")+'</p>';
 h+='<div class="lbl" style="margin-top:14px">'+u("systems")+'</div><div>'+(p.systems||[]).map(function(s){return'<span class="chip">'+esc(s)+'</span>'}).join("")+'</div>';
 if(p.deadlines&&p.deadlines.length)h+='<div class="lbl" style="margin-top:14px">'+u("deadlines")+'</div><p style="font-size:13.5px;color:var(--grey)">'+p.deadlines.map(esc).join("<br>")+'</p>';
 if(p.legal_basis&&p.legal_basis.length)h+='<div class="lbl" style="margin-top:14px">'+u("legal")+'</div><p style="font-size:12.5px;color:var(--mid)">'+p.legal_basis.map(esc).join("<br>")+'</p>';
 h+='</div></div>';$("pdet").innerHTML=h;
 var on=$("pchips").querySelector(".on");if(on&&on.scrollIntoView){var c=$("pchips");c.scrollLeft=on.offsetLeft-c.offsetLeft-8}}
function bindProc(){$("pseg").addEventListener("click",function(e){var b=e.target.closest("button");if(b){PS.cat=b.dataset.c;PS.sel=null;PS.open=-1;renderProc()}});
 $("pchips").addEventListener("click",function(e){var b=e.target.closest(".pchip");if(b){PS.sel=b.dataset.p;PS.open=-1;renderProc()}});
 $("pdet").addEventListener("click",function(e){var b=e.target.closest(".stp>button");if(b){var i=+b.parentNode.dataset.i;PS.open=PS.open===i?-1:i;b.parentNode.parentNode.querySelectorAll(".stp").forEach(function(li){li.classList.toggle("open",+li.dataset.i===PS.open)})}})}
/* ---------- use cases ---------- */
var UG="all";
function renderUC(){var seg=$("ucseg");seg.innerHTML=[["all",u("all")]].concat(["ass","ent","ges","pil"].map(function(g){return[g,u("grp")[g]]})).map(function(a){var n=a[0]==="all"?UCS.length:UCS.filter(function(x){return ucG(x)===a[0]}).length;return'<button data-g="'+a[0]+'" class="'+(UG===a[0]?"on":"")+'">'+a[1]+' <span class="c">'+n+'</span></button>'}).join("");
 var list=UCS.filter(function(x){return UG==="all"||ucG(x)===UG}),mx=Math.max.apply(null,UCS.map(function(x){return gains(x)[2]}))||1;
 $("ucgrid").innerHTML=list.map(function(x){var g=gains(x),t=gtype(x);return'<button class="uc '+(prioCls(x.priority)==="qw"?"qw":"")+'" data-uc="'+x.id+'"><div class="r1"><span class="id">'+x.id+" · "+u("grp")[ucG(x)]+'</span><span class="tag '+prioCls(x.priority)+'">'+esc(enumL("priority",x.priority))+'</span></div><h4>'+esc(x.name)+'</h4>'+
  (t==="emp"?'<div class="g"><span class="u">'+u("empT")+'</span></div>':'<div class="g"><span class="v">'+mio(g[1])+'</span><span class="u">CHF '+u("mio")+" "+u("perYear")+(t==="fin"?" · "+u("finT"):"")+'</span></div><div class="rg">'+u("range")+" "+mio(g[0])+"–"+mio(g[2])+'</div><div class="bar3"><i style="left:0;width:'+(g[2]/mx*100)+'%"></i><i class="m" style="left:0;width:'+(g[1]/mx*100)+'%"></i></div>')+'</button>'}).join("")}
/* ---------- scoring model ---------- */
var SM=null;
function rankScore(vals,v){var s=vals.slice().sort(function(a,b){return a-b}),i=0;while(i<s.length&&s[i]<v)i++;return 1+Math.round(4*i/Math.max(1,s.length-1))}
function buildModel(){var real=D.scoring;
 if(real&&real.axes&&real.axes.impact&&real.use_cases){var L=(real.labels&&real.labels.fr)||real.labels||{},m={real:true,v2:true,axes:[],scores:{}};
  real.axes.impact.forEach(function(a){m.axes.push({id:a.id,kind:"impact",w:a.weight*10,w0:a.weight*10,label:L["ax_"+a.id]||a.id,desc:a.what||""})});
  real.axes.feasibility.forEach(function(a){m.axes.push({id:a.id,kind:"feas",w:a.weight*10,w0:a.weight*10,label:L["ax_"+a.id]||a.id,desc:a.what||""})});
  real.use_cases.forEach(function(x){var o={};for(var k in x.scores)o[k]=x.scores[k].score;m.scores[x.id]=o;m.risk=m.risk||{};m.risk[x.id]=x.risk});return m}
 if(real&&real.axes&&real.ucs){var m={real:true,axes:real.axes.map(function(a){return{id:a.id,kind:/feas|faisa/i.test(a.kind||a.group||a.dimension||"")?"feas":"impact",w:+(a.weight!=null?a.weight:(real.weights&&real.weights[a.id])||1),label:a.label||a.name||a.id,desc:a.description||a.desc||""}}),scores:{},fin:{},costs:real.costs||{},scen:real.scenarios||{}};
  real.ucs.forEach(function(x){m.scores[x.id]=x.scores||{};m.fin[x.id]=x.finance||{}});return m}
 var gm=BASEU.map(function(x){return(x.gain_chf||{}).mid||0}),vo=BASEU.map(function(x){return(x.volume&&x.volume.value)||0});
 var m={real:false,axes:[{id:"value",kind:"impact",w:3},{id:"gain",kind:"impact",w:3},{id:"reach",kind:"impact",w:1},{id:"tech",kind:"feas",w:2},{id:"data",kind:"feas",w:2},{id:"org",kind:"feas",w:1},{id:"legal",kind:"feas",w:2},{id:"cost",kind:"feas",w:1}],scores:{},fin:{},costs:{},scen:{}};
 BASEU.forEach(function(x){var f=+x.feasibility||3,lg={1:5,2:3,3:1}[lvl(x.risk)]||3;m.scores[x.id]={value:+x.value||3,gain:rankScore(gm,(x.gain_chf||{}).mid||0),reach:rankScore(vo,(x.volume&&x.volume.value)||0),tech:f,data:f,org:f,legal:lg,cost:f}});
 return m}
function axLabel(a){var L=(D.scoring&&D.scoring.labels&&(D.scoring.labels[lang]||D.scoring.labels.fr))||{};return L["ax_"+a.id]||a.label||u("ax."+a.id)}function axDesc(a){var L=(D.scoring&&D.scoring.labels&&(D.scoring.labels[lang]||D.scoring.labels.fr))||{};return L["ax_"+a.id+"_what"]||(SM.real?(a.desc||""):u("axd."+a.id))}
var P={sc:1,port:"all",adopt:100,rate:110,realcap:80,costm:100,r1:30,r2:70,overlap:20,build:250,run:20,platform:1000,disc:3};
var P0=JSON.parse(JSON.stringify(P));
function scoreOf(id){if(SM.v2)return scoreReal(id);var s=SM.scores[id]||{},I=0,Iw=0,F=0,Fw=0;SM.axes.forEach(function(a){var v=s[a.id];if(v==null)return;if(a.kind==="impact"){I+=a.w*v;Iw+=a.w}else{F+=a.w*v;Fw+=a.w}});return{i:Iw?I/Iw:0,f:Fw?F/Fw:0}}
var RM=null;function runReal(list){var m=D.scoring,ov={TAUX_H:P.rate,MULT_ADOPT:P.adopt/100,TAUX_ACT:P.disc/100,REAL_CAP:P.realcap/100,MULT_COUT:P.costm/100};
 if(list){var ids={};list.forEach(function(x){ids[x.id]=1});m=Object.assign({},m,{use_cases:m.use_cases.filter(function(u){return ids[u.id]})})}return JR.compute(m,ov)}
function scoreReal(id){var sc=D.scoring.scoring,s=Object.assign({},SM.scores[id]||{}),v=RM.rows[id+"|"+(sc.i1_scenario-1)];v=v?v.ss:0;
 s.I1=1+sc.i1_thresholds_chf.filter(function(t){return v>=t}).length;var I=0,Iw=0,F=0,Fw=0;
 SM.axes.forEach(function(a){var x=s[a.id];if(x==null)return;if(a.kind==="impact"){I+=a.w*x;Iw+=a.w}else{F+=a.w*x;Fw+=a.w}});
 var f=Fw?F/Fw:0,pen=sc.risk_penalty[(SM.risk||{})[id]]||0;return{i:Iw?I/Iw:0,f:Math.max(1,f-pen),fr:f,pen:pen}}
function quad(s){return s.i>=3?(s.f>=3?"qw":"ps"):(s.f>=3?"co":"ad")}
function finOf(x){if(SM.v2){var r=RM.rows[x.id+"|"+P.sc]||{ss:0,fte:0};return{G:r.ss,t:gtype(x),fte:r.fte,hours:r.fte*1680}}var K=["low","mid","high"][P.sc],h={rate:P.rate,adopt:[null,null,null]},g=gains(x,h),t=gtype(x),G=g[P.sc]*(t==="cap"?P.adopt/100:1);
 var fr=SM.fin[x.id]||{};if(SM.real&&fr.annual_gain_chf){var ag=fr.annual_gain_chf;G=(typeof ag==="object"?ag[K]:ag)*(t==="cap"?P.adopt/100*P.rate/80:1)}
 if(t==="cap")G*=1-P.overlap/100;if(t==="emp")G=0;
 var build=(fr.build_cost_chf!=null?fr.build_cost_chf:P.build*1000),run=(fr.run_cost_chf!=null?fr.run_cost_chf:build*P.run/100);
 return{G:G,t:t,build:build,run:run,hours:t==="cap"?G/P.rate:0}}
function portfolio(){return UCS.filter(function(x){var q=quad(scoreOf(x.id));return P.port==="all"||(P.port==="top"&&(q==="qw"||q==="ps"))||(P.port==="qw"&&q==="qw")})}
function finance(list){if(SM.v2){var R=runReal(list),t=R.scen[P.sc];return{G:t.ss,cap:t.cap_net,fin:t.fin,costs:t.cost5,net:t.net5,npv:t.npv,pay:t.payback,fte:t.fte,n:list.length,bcr:t.bcr}}var ramp=[P.r1/100,P.r2/100,1,1,1],r=P.disc/100,G=0,build=P.platform*1000,run=P.platform*1000*P.run/100,hours=0,cap=0,fn=0;
 list.forEach(function(x){var f=finOf(x);G+=f.G;build+=f.build;run+=f.run;hours+=f.hours;if(f.t==="cap")cap+=f.G;else fn+=f.G});
 var npv=-build,cum=-build,pay=null,netc=0,costs=build;for(var y=0;y<5;y++){var cf=G*ramp[y]-run;costs+=run;npv+=cf/Math.pow(1+r,y+1);var prev=cum;cum+=cf;netc+=cf;if(pay===null&&cum>=0&&cf>0)pay=y+(-prev/cf)}
 return{G:G,cap:cap,fin:fn,costs:costs,net:netc-build,npv:npv,pay:pay,fte:hours/1680,n:list.length}}
function renderMethod(){var q=[["qw","q.qw","q.qwd"],["ps","q.ps","q.psd"],["co","q.co","q.cod"],["ad","q.ad","q.add"]];
 $("method").innerHTML='<div class="cards c4">'+[1,2,3,4].map(function(i){return'<div class="card n"><div class="msg"><div class="num" style="font-size:36px">'+i+'</div><div><h3>'+u("m.s"+i)+'</h3><p>'+u("m.s"+i+"d")+'</p></div></div></div>'}).join("")+'</div>'+
 '<div class="cards c4" style="margin-top:14px">'+q.map(function(a){return'<div class="card" style="border-left-color:'+QC[a[0]]+'"><h3>'+u(a[1])+'</h3><p>'+u(a[2])+'</p></div>'}).join("")+'</div>'}
var QC={qw:"#003D4C",ps:"#447684",co:"#C4A15A",ad:"#B7C6CC"};
function slider(id,label,min,max,step,val,suf){return'<label class="sl"><span class="sll">'+label+'</span><span class="slr"><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output id="'+id+'_o">'+val+(suf||"")+'</output></span></label>'}
function renderPrioApp(){var el=$("prioApp");if(!UCS.length){el.innerHTML='<div class="empty">'+u("empty").replace("{f}","data/use_cases.json")+'</div>';return}
 var ax=function(kind){return SM.axes.filter(function(a){return a.kind===kind}).map(function(a){return slider("w_"+a.id,axLabel(a)+'<small>'+esc(axDesc(a))+'</small>',0,5,0.5,a.w,"")}).join("")};
 el.innerHTML='<div class="pa">'+
 '<div class="pa-ctl panel" id="paCtl"><button class="ctlt" id="ctlT"><span>'+u("ctlT")+'</span><svg class="ic chev"><path d="M6 9l6 6 6-6"/></svg></button><div class="ctlb"><div class="lbl">'+u("weights")+'</div><div class="axk">'+u("ax.impact")+'</div>'+ax("impact")+'<div class="axk">'+u("ax.feas")+'</div>'+ax("feas")+
 '<div class="lbl" style="margin-top:16px">'+u("assump")+'</div>'+
 (SM.v2?slider("p_adopt",u("a.adoptM"),20,150,5,P.adopt,"%")+slider("p_rate",u("a.rate"),40,160,5,P.rate,"")+slider("p_realcap",u("a.realcap"),40,100,5,P.realcap,"%")+slider("p_costm",u("a.costm"),50,200,10,P.costm,"%")+slider("p_disc",u("a.disc"),0,8,0.5,P.disc,"%"):"")+(SM.v2?"":slider("p_adopt",u("a.adopt"),20,150,5,P.adopt,"%")+slider("p_rate",u("a.rate"),40,160,5,P.rate,"")+slider("p_r1",u("a.ramp1"),0,100,5,P.r1,"%")+slider("p_r2",u("a.ramp2"),0,100,5,P.r2,"%")+slider("p_overlap",u("a.overlap"),0,50,5,P.overlap,"%")+
 slider("p_build",u("a.build"),0,1500,50,P.build,"")+slider("p_run",u("a.run"),0,50,5,P.run,"%")+slider("p_platform",u("a.platform"),0,5000,250,P.platform,"")+slider("p_disc",u("a.disc"),0,8,0.5,P.disc,"%"))+
 '<button class="linkbtn" id="pReset">'+u("reset")+'</button><p class="note">'+u(SM.real?"modelNote":"stubNote")+'</p></div></div>'+
 '<div class="pa-main pa-top"><div class="panel"><div class="seg" id="scSeg" style="margin-bottom:8px">'+[0,1,2].map(function(i){return'<button data-s="'+i+'" class="'+(P.sc===i?"on":"")+'">'+u(["low","mid","high"][i])+'</button>'}).join("")+'</div>'+
 '<div class="seg" id="ptSeg">'+[["all","pAll"],["top","pTop"],["qw","pQw"]].map(function(a){return'<button data-p="'+a[0]+'" class="'+(P.port===a[0]?"on":"")+'">'+u(a[1])+'</button>'}).join("")+'</div></div>'+
 '<div class="panel"><div class="lbl">'+u("matrixT")+'</div><div class="scat" id="scat"></div><div class="prio-info" id="scInfo"></div></div>'+
 '<div class="fin" id="finBox"></div></div><div class="pa-main pa-bot">'+
 '<div class="panel"><div class="lbl">'+u("rankT")+' <span style="text-transform:none;letter-spacing:0;font-weight:400">· '+u("rankSub")+'</span></div><ol class="rank" id="rank"></ol><button class="linkbtn" id="rkMore">'+u("more")+'</button></div>'+
 '<div class="panel"><div class="lbl">'+u("byScen")+'</div><div class="tblwrap" style="box-shadow:none;padding:0" id="byScen"></div></div>'+
 '<div class="panel"><div class="lbl">'+u("byProc")+'</div><p style="font-size:12.5px;color:var(--mid);margin-bottom:6px">'+u("byProcSub")+'</p><div id="byProc"></div><button class="linkbtn" id="bpMore">'+u("more")+'</button></div>'+
 '</div></div><div class="summary" id="summary"></div>';
 el.querySelectorAll('input[type=range]').forEach(function(inp){inp.addEventListener("input",function(){var id=inp.id,v=parseFloat(inp.value);
  if(id.indexOf("w_")===0){SM.axes.forEach(function(a){if("w_"+a.id===id)a.w=v})}else P[id.slice(2)]=v;
  var o=$(id+"_o");if(o)o.textContent=v+(/adopt|r1|r2|overlap|run|disc|realcap|costm/.test(id)?"%":"");updPrio()})});
 $("scSeg").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;P.sc=+b.dataset.s;this.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b)});updPrio()});
 $("ptSeg").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;P.port=b.dataset.p;this.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b)});updPrio()});
 $("ctlT").addEventListener("click",function(){$("paCtl").classList.toggle("open")});
 $("pReset").addEventListener("click",function(){P=JSON.parse(JSON.stringify(P0));SM=buildModel();renderPrioApp()});
 $("rkMore").addEventListener("click",function(){RK=!RK;this.textContent=u(RK?"less":"more");updPrio()});
 $("bpMore").addEventListener("click",function(){BP=!BP;this.textContent=u(BP?"less":"more");updPrio()});
 buildScatter();updPrio()}
var RK=false,BP=false,SEL=null;
function buildScatter(){var sm=innerWidth<720,W=sm?360:640,Hh=sm?340:420,pad=sm?30:44,fs=sm?11:13;var s='<svg viewBox="0 0 '+W+' '+Hh+'" role="img">';
 var x0=pad,y0=Hh-pad,xw=W-pad-(sm?22:30),yh=Hh-pad-(sm?24:28);function X(v){return x0+(v-1)/4*xw}function Y(v){return y0-(v-1)/4*yh}
 s+='<rect x="'+X(3)+'" y="'+Y(5)+'" width="'+(X(5)-X(3))+'" height="'+(Y(3)-Y(5))+'" fill="#e5f1f4"/><rect x="'+X(1)+'" y="'+Y(5)+'" width="'+(X(3)-X(1))+'" height="'+(Y(3)-Y(5))+'" fill="#eef5f6"/><rect x="'+X(3)+'" y="'+Y(3)+'" width="'+(X(5)-X(3))+'" height="'+(Y(1)-Y(3))+'" fill="#fff6df"/><rect x="'+X(1)+'" y="'+Y(3)+'" width="'+(X(3)-X(1))+'" height="'+(Y(1)-Y(3))+'" fill="#f4f6f8"/>';
 s+='<text x="'+(X(5)-6)+'" y="'+(Y(5)+16)+'" text-anchor="end" font-size="'+fs+'" font-weight="700" fill="#003D4C">'+esc(u("q.qw"))+'</text><text x="'+(X(1)+6)+'" y="'+(Y(5)+16)+'" font-size="'+fs+'" font-weight="700" fill="#447684">'+esc(u("q.ps"))+'</text><text x="'+(X(5)-6)+'" y="'+(Y(1)-8)+'" text-anchor="end" font-size="'+fs+'" font-weight="700" fill="#8A5A00">'+esc(u("q.co"))+'</text><text x="'+(X(1)+6)+'" y="'+(Y(1)-8)+'" font-size="'+fs+'" font-weight="700" fill="#7A8C93">'+esc(u("q.ad"))+'</text>';
 s+='<line x1="'+x0+'" y1="'+y0+'" x2="'+(W-8)+'" y2="'+y0+'" stroke="#1c2228" stroke-width="1.5"/><line x1="'+x0+'" y1="'+y0+'" x2="'+x0+'" y2="8" stroke="#1c2228" stroke-width="1.5"/>';
 for(var v=1;v<=5;v++)s+='<text x="'+X(v)+'" y="'+(y0+16)+'" text-anchor="middle" font-size="11" fill="#8a939c">'+v+'</text><text x="'+(x0-8)+'" y="'+(Y(v)+4)+'" text-anchor="end" font-size="11" fill="#8a939c">'+v+'</text>';
 s+='<text x="'+(W-10)+'" y="'+(Hh-6)+'" text-anchor="end" font-size="12" fill="#4f5964">'+esc(u("ax.feas"))+' →</text><text x="12" y="16" font-size="12" fill="#4f5964">↑ '+esc(u("ax.impact"))+'</text>';
 s+='<g id="dots">'+UCS.map(function(x){return'<g class="dt" data-id="'+x.id+'" style="transform:translate(0px,0px);transition:transform .6s cubic-bezier(.2,.8,.2,1)"><circle r="10" fill="#003D4C" fill-opacity=".85" stroke="#fff" stroke-width="1.5"/><text text-anchor="middle" dy="4" font-size="10" font-weight="700" fill="#fff">'+x.id.replace(/^UC-?0?/,"")+'</text></g>'}).join("")+'</g></svg>';
 $("scat").innerHTML=s;SC={X:X,Y:Y};
 $("scat").addEventListener("click",function(e){var g=e.target.closest(".dt");if(!g)return;SEL=g.dataset.id;updPrio()})}
var SC=null;
function updPrio(){if(!$("scat"))return;if(SM.v2)RM=runReal(null);var port=portfolio(),inP={};port.forEach(function(x){inP[x.id]=1});
 var mx=Math.max.apply(null,UCS.map(function(x){return finOf(x).G}))||1,pos={};
 UCS.forEach(function(x){var s=scoreOf(x.id),f=finOf(x),k=(Math.round(s.f*4)/4)+"_"+(Math.round(s.i*4)/4);pos[k]=(pos[k]||0)+1;var n=pos[k]-1,ang=n*2.4,rad=n?9+n*3:0;
  var g=$("scat").querySelector('.dt[data-id="'+x.id+'"]');if(!g)return;var px=SC.X(Math.max(1,Math.min(5,s.f)))+Math.cos(ang)*rad,py=SC.Y(Math.max(1,Math.min(5,s.i)))+Math.sin(ang)*rad;
  g.style.transform="translate("+px.toFixed(1)+"px,"+py.toFixed(1)+"px)";var c=g.querySelector("circle");c.setAttribute("r",((innerWidth<720?6:8)+Math.sqrt(f.G/mx)*(innerWidth<720?11:16)).toFixed(1));c.setAttribute("fill",QC[quad(s)]);c.setAttribute("fill-opacity",inP[x.id]?".9":".25");c.setAttribute("stroke",SEL===x.id?"#1c2228":"#fff");c.setAttribute("stroke-width",SEL===x.id?"3":"1.5")});
 if(SEL){var x=ucById(SEL),s=scoreOf(SEL),f=finOf(x);$("scInfo").innerHTML='<b style="color:var(--ink)">'+x.id+" · "+esc(x.name)+'</b><br>'+u("ax.impact")+" "+nf(s.i,1)+" · "+u("ax.feas")+" "+nf(s.f,1)+' · <span class="tag" style="background:'+QC[quad(s)]+';color:#fff">'+u("q."+quad(s))+'</span> · CHF '+mio(f.G)+" "+u("mio")+" "+u("yr")+' <button class="linkbtn" data-uc="'+x.id+'">›</button>'}
 else $("scInfo").innerHTML='<span style="color:var(--mid)">'+u("tapHint")+'</span>';
 var rk=UCS.map(function(x){var s=scoreOf(x.id);return{x:x,s:s,sc:SM.v2?(D.scoring.scoring.alpha*s.i+(1-D.scoring.scoring.alpha)*s.f):s.i*s.f,G:finOf(x).G}}).sort(function(a,b){return b.sc-a.sc||b.G-a.G});
 $("rank").innerHTML=rk.slice(0,RK?25:8).map(function(r,i){return'<li data-uc="'+r.x.id+'"><span class="rn">'+(i+1)+'</span><span class="rt"><b>'+r.x.id+'</b> '+esc(r.x.name)+'<small><span class="qd" style="background:'+QC[quad(r.s)]+'"></span>'+u("q."+quad(r.s))+" · I "+nf(r.s.i,1)+" · F "+nf(r.s.f,1)+'</small></span><span class="rg2">'+mio(r.G)+'</span></li>'}).join("");
 var F=finance(port);
 $("finBox").innerHTML='<div class="dk">'+[["r.gross",mio(F.G),"m"],["r.npv",mio(F.npv),""],["r.net",mio(F.net),""],["r.cost",mio(F.costs),""],["r.payback",F.pay===null?u("never"):nf(F.pay,1)+" "+u("years"),""],["r.fte",nf(F.fte,0),""]].map(function(k){return'<div class="k '+k[2]+'"><div class="v">'+k[1]+'</div><div class="l">'+u(k[0])+(k[0]==="r.payback"||k[0]==="r.fte"?"":" (CHF "+u("mio")+")")+'</div></div>'}).join("")+'</div>';
 var sv=P.sc,rows=[0,1,2].map(function(i){P.sc=i;var f=finance(port);return f});P.sc=sv;
 $("byScen").innerHTML='<table class="t"><thead><tr><th></th>'+[0,1,2].map(function(i){return'<th class="n">'+u(["low","mid","high"][i])+'</th>'}).join("")+'</tr></thead><tbody>'+
  [["r.gross","G"],["r.cost","costs"],["r.npv","npv"],["r.fte","fte"]].map(function(r){return'<tr class="'+(r[1]==="npv"?"tot":"")+'"><td>'+u(r[0])+'</td>'+rows.map(function(f){return'<td class="n">'+(r[1]==="fte"?nf(f.fte,0):mio(f[r[1]]))+'</td>'}).join("")+'</tr>'}).join("")+'</tbody></table>';
 var bp={};port.forEach(function(x){var ids=x.process_ids||[],g=finOf(x).G;ids.forEach(function(id){bp[id]=(bp[id]||0)+g/ids.length})});
 var arr=Object.keys(bp).map(function(id){return{id:id,g:bp[id]}}).sort(function(a,b){return b.g-a.g}),mxp=arr.length?arr[0].g:1;
 $("byProc").innerHTML=arr.slice(0,BP?arr.length:6).map(function(a){var p=prById(a.id);return'<button class="bp" data-gop="'+a.id+'"><span class="bpn">'+a.id+" · "+esc(p?p.name:"")+'</span><span class="bpv">'+mio(a.g)+'</span><span class="bpb"><i style="width:'+(a.g/mxp*100)+'%"></i></span></button>'}).join("");
 $("summary").innerHTML='<div class="sumgrid"><div><div class="sv">CHF '+mio(F.net)+' '+u("mio")+'</div><div class="sl2">'+u("sum1")+'</div></div><div><div class="sv">'+nf(F.fte,0)+'</div><div class="sl2">'+u("sum2")+'</div></div><div><div class="sv">'+F.n+'</div><div class="sl2">'+u("sum3")+'</div></div></div><p class="sumn">'+u("hypNote")+'</p>'}
/* ---------- dashboard ---------- */
var DS={g:"",pr:"",rk:"",q:"",p:null,view:"list",sort:"gain",dir:-1};
function renderDash(){var el=$("dash");if(!UCS.length){el.innerHTML='<div class="empty">'+u("empty").replace("{f}","data/use_cases.json")+'</div>';return}
 var prios=["qw","ps","co","ad"].filter(function(q){return BASEU.some(function(x){return x.priority===q})});
 function opt(v,l,s){return'<option value="'+esc(v)+'"'+(s===v?" selected":"")+'>'+esc(l)+'</option>'}
 el.innerHTML='<div class="dk" id="dK"></div><div class="dmain"><div class="panel"><div class="filters">'+
 '<label>'+u("group")+'<select id="dG">'+opt("",u("all"),DS.g)+["ass","ent","ges","pil"].map(function(g){return opt(g,u("grp")[g],DS.g)}).join("")+'</select></label>'+
 '<label>'+u("priority")+'<select id="dPr">'+opt("",u("all"),DS.pr)+prios.map(function(p){return opt(p,enumL("priority",p),DS.pr)}).join("")+'</select></label>'+
 '<label>'+u("risk")+'<select id="dRk">'+opt("",u("all"),DS.rk)+["faible","moyen","élevé"].map(function(r){return opt(r,enumL("risk",r),DS.rk)}).join("")+'</select></label>'+
 '<label>'+u("search")+'<input id="dQ" type="search" value="'+esc(DS.q)+'"></label></div>'+
 '<div class="hypo"><div class="ttl"><span>'+u("hypTitle")+'</span><button class="linkbtn" id="dReset">'+u("reset")+'</button></div>'+'<label>'+u("a.adoptM")+' (%)<input type="number" inputmode="numeric" id="dAm" min="10" max="200" value="'+H.am+'"></label>'+'<label>'+u("rate")+'<input type="number" inputmode="numeric" id="dRate" min="20" max="250" value="'+H.rate+'"></label></div></div>'+
 '<div class="panel"><div class="dproc" id="dP"></div></div>'+
 '<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px"><b id="dN" style="font-size:14px"></b><div class="seg" id="dV" style="padding:3px"><button data-v="list" class="'+(DS.view==="list"?"on":"")+'">'+u("list")+'</button><button data-v="matrix" class="'+(DS.view==="matrix"?"on":"")+'">'+u("matrix")+'</button></div></div><div id="dL"></div></div></div>';
 function on(id,ev,fn){$(id).addEventListener(ev,fn)}
 on("dG","change",function(e){DS.g=e.target.value;updDash()});on("dPr","change",function(e){DS.pr=e.target.value;updDash()});on("dRk","change",function(e){DS.rk=e.target.value;updDash()});on("dQ","input",function(e){DS.q=e.target.value;updDash()});
 on("dRate","input",function(e){var v=parseFloat(e.target.value);H.rate=isNaN(v)||v<=0?110:v;updDash();renderUC()});
 on("dAm","input",function(e){var v=parseFloat(e.target.value);H.am=isNaN(v)||v<=0?100:Math.min(300,v);updDash();renderUC()});
 on("dReset","click",function(){H={rate:110,am:100};DS.g=DS.pr=DS.rk=DS.q="";DS.p=null;renderDash();renderUC()});
 on("dP","click",function(e){var b=e.target.closest("button");if(!b)return;DS.p=b.dataset.p||null;updDash()});
 on("dV","click",function(e){var b=e.target.closest("button");if(!b)return;DS.view=b.dataset.v;this.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b)});updDash()});
 updDash()}
function dFilter(){var q=DS.q.toLowerCase();return UCS.filter(function(x){if(DS.g&&ucG(x)!==DS.g)return false;if(DS.pr&&x.priority!==DS.pr)return false;if(DS.rk&&x.risk!==DS.rk)return false;if(q&&(x.id+" "+x.name+" "+(x.description||"")).toLowerCase().indexOf(q)<0)return false;return true})}
function updDash(){var list=dFilter(),t=totals(list);
 $("dK").innerHTML=[["tot",u("total"),"m"],["net",u("net"),""],["fin",u("fin"),""]].map(function(k){return'<div class="k '+k[2]+'"><div class="v">'+mio(t[k[0]][1])+'</div><div class="l">'+k[1]+" · CHF "+u("mio")+'</div><div class="r">'+mio(t[k[0]][0])+"–"+mio(t[k[0]][2])+'</div></div>'}).join("")+'<div class="k"><div class="v">'+nf(t.fte,0)+'</div><div class="l">'+u("fte")+'</div><div class="r">'+list.length+" "+u("ucs")+'</div></div>';
 $("dP").innerHTML='<button class="'+(!DS.p?"on":"")+'" data-p="">'+u("allProcs")+'</button>'+PROCS.map(function(p){var n=list.filter(function(x){return(x.process_ids||[]).indexOf(p.id)>=0}).length;return'<button class="'+(DS.p===p.id?"on":"")+'" data-p="'+p.id+'" title="'+esc(p.name)+'">'+p.id+" "+esc(p.name.length>28?p.name.slice(0,27)+"…":p.name)+'<i>'+n+'</i></button>'}).join("");
 var vis=DS.p?list.filter(function(x){return(x.process_ids||[]).indexOf(DS.p)>=0}):list;
 $("dN").textContent=u("showing").replace("{n}",vis.length)+(DS.p?" · "+DS.p:"");
 if(DS.view==="list"){var sv=function(x,k){return k==="gain"?gains(x)[1]:k==="feas"?+x.feasibility:k==="val"?+x.value:k==="risk"?lvl(x.risk):k==="prio"?prioCls(x.priority):x.id};
  vis=vis.slice().sort(function(a,b){var A=sv(a,DS.sort),B=sv(b,DS.sort);return(A>B?1:A<B?-1:0)*DS.dir});
  var sb='<div class="sortbar">'+u("sort")+[["gain","sGain"],["id","sId"],["feas","sFeas"],["val","sVal"],["risk","sRisk"],["prio","sPrio"]].map(function(s){return'<button data-s="'+s[0]+'" class="'+(DS.sort===s[0]?"on":"")+'">'+u(s[1])+(DS.sort===s[0]?(DS.dir>0?" ↑":" ↓"):"")+'</button>'}).join("")+'</div>';
  $("dL").innerHTML=sb+(DS.p?'<button class="linkbtn" data-gop="'+DS.p+'">'+u("openMap")+' ›</button>':"")+'<div class="dlist">'+vis.map(function(x){var g=gains(x),t=gtype(x);return'<button class="drow" data-uc="'+x.id+'"><span class="nm">'+x.id+" · "+esc(x.name)+'<small>'+u("grp")[ucG(x)]+" · "+(x.process_ids||[]).join(", ")+'</small></span><span class="gv">'+(t==="emp"?"–":mio(g[1]))+'<small>'+(t==="emp"?"":mio(g[0])+"–"+mio(g[2]))+'</small></span><span class="tg2"><span class="tag '+prioCls(x.priority)+'">'+esc(enumL("priority",x.priority))+'</span><span class="lvl l'+lvl(x.risk)+'">'+esc(enumL("risk",x.risk))+'</span><span class="tag">'+u("ax.impact")+' '+x.value+'</span><span class="tag">'+u("feas")+' '+x.feasibility+'</span>'+(t==="fin"?'<span class="tag">'+u("finT")+'</span>':"")+'</span></button>'}).join("")+'</div><p class="note">'+u("hypNote")+'</p>';
  $("dL").querySelector(".sortbar").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var s=b.dataset.s;if(DS.sort===s)DS.dir*=-1;else{DS.sort=s;DS.dir=s==="id"?1:-1}updDash()});
 }else{var h='<div class="mxwrap"><table class="mx"><thead><tr><th></th>'+list.map(function(x){return'<th class="v" data-uc="'+x.id+'">'+x.id+'</th>'}).join("")+'</tr></thead><tbody>';
  PROCS.forEach(function(p){var hl=DS.p===p.id;h+='<tr class="'+(hl?"hl":"")+'"><th data-mp="'+p.id+'" title="'+esc(p.name)+'">'+p.id+'</th>'+list.map(function(x){var o=(x.process_ids||[]).indexOf(p.id)>=0;return'<td class="'+(o?"x":"")+(hl?" hl":"")+'"'+(o?' data-uc="'+x.id+'"':"")+' title="'+esc(p.id+" × "+x.id)+'"></td>'}).join("")+'</tr>'});
  $("dL").innerHTML=h+'</tbody></table></div><p class="note">'+u("tapHint")+'</p>';
  $("dL").querySelectorAll("[data-mp]").forEach(function(th){th.addEventListener("click",function(){DS.p=th.dataset.mp;updDash()})})}}
/* ---------- misc ui ---------- */
function bindMisc(){
 $("jseg").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;this.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b)});document.querySelectorAll(".jp").forEach(function(p){p.hidden=p.dataset.a!==b.dataset.a});animJ()});
 $("ba").addEventListener("click",function(e){var b=e.target.closest(".bt button");if(!b)return;var c=b.closest(".ba");c.querySelectorAll(".bt button").forEach(function(x){x.classList.toggle("on",x===b)});c.querySelectorAll(".pane").forEach(function(p){p.classList.toggle("on",p.dataset.p===b.dataset.p)})});
 $("ph3").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;this.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b)});document.querySelectorAll(".phpanel").forEach(function(p){p.classList.toggle("on",p.dataset.p===b.dataset.p)})});
 $("ucseg").addEventListener("click",function(e){var b=e.target.closest("button");if(b){UG=b.dataset.g;renderUC()}});
 $("shX").onclick=closeSheet;$("sheetBg").onclick=closeSheet;$("upBtn").onclick=function(){window.scrollTo({top:0,behavior:"smooth"})};
 document.addEventListener("keydown",function(e){if(e.key==="Escape"){closeSheet();return}if(!secs.length)return;var t=e.target.tagName;if(t==="INPUT"||t==="SELECT"||t==="TEXTAREA")return;
  var y=window.scrollY+130,idx=-1;secs.forEach(function(s,i){if(s.offsetTop<=y)idx=i});
  if(e.key==="ArrowRight"||e.key==="PageDown"){e.preventDefault();secs[Math.min(idx+1,secs.length-1)].scrollIntoView({behavior:"smooth"})}
  if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();if(idx<=0)window.scrollTo({top:0,behavior:"smooth"});else secs[idx-1].scrollIntoView({behavior:"smooth"})}});
 // swipe down on sheet grab to close
 var sy=null;$("sheet").addEventListener("touchstart",function(e){if(e.target.closest(".grab,.sh"))sy=e.touches[0].clientY},{passive:true});
 $("sheet").addEventListener("touchend",function(e){if(sy!==null&&e.changedTouches[0].clientY-sy>60)closeSheet();sy=null},{passive:true});
 document.querySelectorAll("#langs button").forEach(function(b){b.onclick=function(){lang=b.dataset.l;try{localStorage.setItem("gm_lang",lang)}catch(e){}applyLang()}})}
var JT=[];function animJ(){JT.forEach(clearTimeout);JT=[];var p=document.querySelector(".jp:not([hidden])");if(!p)return;var st=[].slice.call(p.querySelectorAll(".jstep"));
 st.forEach(function(s,i){if(document.body.classList.contains("static")){s.classList.add("lit");return}s.classList.remove("lit");JT.push(setTimeout(function(){s.classList.add("lit")},200+i*320))})}
var links=[],secs=[];
function spy(){var y=window.scrollY+140,k=-1;secs.forEach(function(s,i){if(s.offsetTop<=y)k=i});links.forEach(function(a,i){var o=i===k;if(o!==a.classList.contains("on")){a.classList.toggle("on",o);if(o){var n=$("tabs");n.scrollTo({left:a.offsetLeft-n.clientWidth/2+a.clientWidth/2,behavior:"smooth"})}}});
 var h=document.documentElement;$("prog").style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+"%"}
function heroK(){var t=totals(UCS,{rate:110,am:100});$("kTot").textContent="CHF "+mio(t.tot[0])+"–"+mio(t.tot[2])+" "+u("mio");$("kFte").textContent=nf(t.fte,0);$("kUc").textContent=UCS.length;$("kPr").textContent=PROCS.length}
function applyLang(){document.documentElement.lang=lang;document.querySelectorAll("[data-k]").forEach(function(el){var v=T(el.getAttribute("data-k"));if(v!=null)el.innerHTML=v});
 document.querySelectorAll("a.mail").forEach(function(a){a.href="mailto:romain.magnin@gmail.com?subject="+encodeURIComponent(S("mail.sub"))});
 document.querySelectorAll("#langs button").forEach(function(b){b.classList.toggle("on",b.dataset.l===lang)});
 load();if(has("kTot"))heroK();if(has("pdet"))renderProc();if(has("ucgrid"))renderUC();if(has("method"))renderMethod();if(has("prioApp"))renderPrioApp();if(has("dash"))renderDash();(window.JRUI.hooks||[]).forEach(function(f){f(lang)})}

/* wide tables: edge shadows + visible scrollbar when the table scrolls horizontally */
function twStick(w,o){var t=w.querySelector("table");if(!t)return;var hr=t.tHead&&t.tHead.rows.length?t.tHead.rows[t.tHead.rows.length-1]:t.rows[0];if(!hr)return;
 var cells=[].slice.call(hr.cells),n=1;if(cells.length>2&&cells[0].getBoundingClientRect().width<48)n=2;
 var lefts=[],acc=0;for(var k=0;k<n;k++){lefts.push(acc);acc+=cells[k].getBoundingClientRect().width}
 var rows=[].slice.call(t.rows);rows.forEach(function(r){[].slice.call(r.cells).forEach(function(c){c.classList.remove("stk","stke");c.style.left=""})});
 for(var k=0;k<n;k++){if(cells[k].colSpan!==1)break;rows.forEach(function(r){var c=r.cells[k];if(c&&c.colSpan===1){c.classList.add("stk");c.style.left=Math.round(lefts[k])+"px";if(k===n-1)c.classList.add("stke")}})}
 o.style.setProperty("--stickw",Math.round(acc)+"px");o.classList.toggle("nostk",acc>w.clientWidth*0.6)}
function twUpd(w){var o=w.parentNode;if(!o||!o.classList.contains("twx"))return;var x=w.scrollWidth-w.clientWidth,ov=x>2,end=w.scrollLeft>=x-2;
 o.classList.toggle("ovf",ov);o.classList.toggle("more-r",ov&&!end);o.classList.toggle("more-l",ov&&w.scrollLeft>2);twStick(w,o);var sb=o.querySelector(".twsb");if(sb){var inn=sb.firstChild;var want=(w.scrollWidth+ (sb.clientWidth-w.clientWidth))+"px";if(inn.style.width!==want)inn.style.width=want;sb.style.marginLeft=(w.offsetLeft)+"px";sb.style.width=w.clientWidth+"px";var track=sb.clientWidth,tw=Math.max(36,track*w.clientWidth/w.scrollWidth),max=w.scrollWidth-w.clientWidth;inn.style.width=Math.round(tw)+"px";inn.style.transform="translateX("+Math.round((track-tw)*(max>0?w.scrollLeft/max:0))+"px)";sb.setAttribute("aria-valuemin","0");sb.setAttribute("aria-valuemax","100");sb.setAttribute("aria-valuenow",String(Math.round(max>0?w.scrollLeft/max*100:0)))}}
function twEnh(){document.querySelectorAll(".tw,.tblwrap,.mxwrap").forEach(function(w){if(w.parentNode.classList.contains("twx"))return twUpd(w);var o=document.createElement("div");o.className="twx";w.parentNode.insertBefore(o,w);var sb=document.createElement("div");sb.className="twsb";sb.appendChild(document.createElement("div"));sb.setAttribute("role","scrollbar");sb.setAttribute("aria-orientation","horizontal");sb.setAttribute("tabindex","0");sb.setAttribute("aria-label",S("tw.aria"));
 (function(sb,w){var drag=null;sb.addEventListener("pointerdown",function(e){var r=sb.getBoundingClientRect(),th=sb.firstChild.getBoundingClientRect(),max=w.scrollWidth-w.clientWidth;if(e.clientX>=th.left&&e.clientX<=th.right){drag={x:e.clientX,sl:w.scrollLeft};sb.setPointerCapture(e.pointerId)}else{var tw=th.width,track=r.width-tw;var p=(e.clientX-r.left-tw/2)/Math.max(1,track);w.scrollLeft=Math.max(0,Math.min(1,p))*max}});sb.addEventListener("pointermove",function(e){if(!drag)return;var r=sb.getBoundingClientRect(),tw=sb.firstChild.getBoundingClientRect().width,max=w.scrollWidth-w.clientWidth;w.scrollLeft=drag.sl+(e.clientX-drag.x)*max/Math.max(1,r.width-tw)});sb.addEventListener("pointerup",function(){drag=null});sb.addEventListener("pointercancel",function(){drag=null});sb.addEventListener("keydown",function(e){var st=Math.max(40,w.clientWidth*0.2);if(e.key==="ArrowRight"){w.scrollLeft+=st;e.preventDefault()}else if(e.key==="ArrowLeft"){w.scrollLeft-=st;e.preventDefault()}else if(e.key==="Home"){w.scrollLeft=0}else if(e.key==="End"){w.scrollLeft=w.scrollWidth}})})(sb,w);o.appendChild(sb);
 o.appendChild(w);
 
 ["l","r"].forEach(function(s){var d=document.createElement("div");d.className="tws "+s;d.setAttribute("aria-hidden","true");o.appendChild(d)});
 w.setAttribute("tabindex","0");w.setAttribute("role","region");w.setAttribute("aria-label",S("tw.aria"));
 w.addEventListener("scroll",function(){twUpd(w)},{passive:true});twUpd(w)})}
var twT=0;new MutationObserver(function(){clearTimeout(twT);twT=setTimeout(twEnh,60)}).observe(document.documentElement,{childList:true,subtree:true});
window.addEventListener("resize",function(){document.querySelectorAll(".twx>.tw,.twx>.tblwrap,.twx>.mxwrap").forEach(twUpd)});
if(window.ResizeObserver){var twR=new ResizeObserver(function(){document.querySelectorAll(".twx>.tw,.twx>.tblwrap,.twx>.mxwrap").forEach(twUpd)});document.addEventListener("DOMContentLoaded",function(){document.querySelectorAll(".twx>.tw,.twx>.tblwrap,.twx>.mxwrap").forEach(function(w){twR.observe(w)})})}
document.addEventListener("click",function(){setTimeout(function(){document.querySelectorAll(".twx>.tw,.twx>.tblwrap,.twx>.mxwrap").forEach(twUpd)},80)});
function costView(R){var C=D.scoring.costs,B=C.breakdown||{},p=R.params,cf=p.MULT_COUT*(1+p.UPLIFT),th=C.tier_thresholds;
 function sc(parts,target){var s=0;parts.forEach(function(x){s+=x});return s?parts.map(function(x){return x/s*target}):parts.map(function(){return 0})}
 return [0,1,2].map(function(s){var k=D.scoring.scenarios.cost_index[s]-1,t=R.scen[s],build=0,change=0,risk=0;
  D.scoring.use_cases.forEach(function(u){if(!R.rows[u.id+"|"+s])return;var f1=u.scores.F1.score,tier=f1>=th.t1_min_F1?1:(f1>=th.t2_min_F1?2:3),b=C.tier_build[String(tier)][k];build+=b;change+=b*C.change_pct[k];risk+=(C.risk_addon[u.risk]||[0,0,0])[k]});
  var setup=sc([B.poc[k]||0,B.integ_setup[k]||0,B.host_setup[k]||0],C.platform_onetime[k]),ann=sc([B.host_annual[k]||0,B.ops_annual[k]||0,B.gov_annual[k]||0],C.governance_annual[k]);
  var postes=[{id:"poc",once:setup[0]*cf,year:0},{id:"integ",once:(setup[1]+change+build)*cf,year:0},{id:"host",once:setup[2]*cf,year:ann[0]*cf},{id:"model",once:0,year:t.inf},{id:"ops",once:0,year:ann[1]*cf+t.run},{id:"gov",once:risk*cf,year:ann[2]*cf}];
  var once=0,year=0;postes.forEach(function(x){once+=x.once;year+=x.year});
  return {s:s,t:t,postes:postes,once:once,year:year,threshold:t.bcr?t.ss/t.bcr:null}})}
window.JRUI={ucs:function(){return UCS},procs:function(){return PROCS},hooks:window.JRUI_H||[],lang:function(){return lang},nf:nf,mio:mio,u:u,S:S,esc:esc,openSheet:openSheet,ucSheet:ucSheet,D:D,QC:function(){return QC},costView:costView};window.__ui={goProc:goProc,ucSheet:ucSheet,closeSheet:closeSheet,P:function(){return P}};
document.addEventListener("DOMContentLoaded",function(){
 document.querySelectorAll("[data-k]").forEach(function(el){FR[el.getAttribute("data-k")]=el.innerHTML});
 engineSync();SM=buildModel();links=[].slice.call(document.querySelectorAll("#tabs a"));secs=links.map(function(a){return document.querySelector(a.getAttribute("href"))});
 if(has("pdet")||has("pseg"))bindProc();bindMisc();applyLang();
 function hashGo(){var h=decodeURIComponent(location.hash.slice(1));if(/^UC-\d+/.test(h)&&ucById(h))ucSheet(h);else if(prById(h)&&has("pdet"))goProc(h)}hashGo();window.addEventListener("hashchange",hashGo);
 window.addEventListener("scroll",spy,{passive:true});spy();
 if("IntersectionObserver"in window&&!document.body.classList.contains("static")){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target);if(x.target.closest("#parcours"))animJ()}})},{threshold:.08});document.querySelectorAll(".reveal").forEach(function(r){io.observe(r)});var jp=document.querySelector("#parcours .jsteps");if(jp){jp.classList.add("reveal");io.observe(jp)}}
 else{document.querySelectorAll(".reveal").forEach(function(r){r.classList.add("in")});animJ()}
});
})();

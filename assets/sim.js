/* Simulateur financier – remplace le classeur Excel. Moteur : engine.js (port de finance/calc.py) */
(function(){var UI=window.JRUI,D=UI.D,M0=D.scoring,M=JSON.parse(JSON.stringify(M0)),SC=(M.parameters.SCEN_ACTIF.value||2)-1,TAB="syn",R=null,raf=0;
var ALL=M0.use_cases.map(function(u){return u.id}),SEL=ALL.slice(),PRE="all",RF=null,STAFF={cons:null,cai:null};
function rankFull(){return RF.scores.slice().sort(function(a,b){return a.rank-b.rank})}
function preset(p){PRE=p;if(p==="all")SEL=ALL.slice();else if(p==="qw")SEL=RF.scores.filter(function(r){return r.quadrant==="q_qw"}).map(function(r){return r.id});
 else if(p==="top8")SEL=rankFull().slice(0,8).map(function(r){return r.id});else if(p==="w1")SEL=M.use_cases.filter(function(u){return u.wave===1}).map(function(u){return u.id})}
function readHash(){var h=decodeURIComponent(location.hash.slice(1)),m=/scope=([^&]+)/.exec(h);if(!m)return;var v=m[1];
 if(v.indexOf("custom:")===0){PRE="custom";SEL=v.slice(7).split(",").filter(function(i){return ALL.indexOf(i)>=0})}else if(/^(all|qw|top8|w1)$/.test(v))PRE=v}
function writeHash(){var v=PRE==="custom"?"custom:"+SEL.join(","):PRE;try{history.replaceState(null,"","#scope="+v)}catch(e){location.hash="scope="+v}}
function nUC(){return SEL.length}
function forN(){return S("sc.for").replace("{n}",nUC())}
var GR=[["core",["TAUX_H","H_EPT","REAL_CAP","REAL_FIN","TAUX_ACT","UPLIFT","TAUX_H_EMP","VALO_EMP","PART_BUDGET"]],["mult",["MULT_ADOPT","MULT_MIN","MULT_JOURS","MULT_INDUS","MULT_COUT","MULT_INF"]],["ref",["PRIMES","PRESTATIONS","CONTROLE_FACTURES","ASSURES_AOS","CLIENTS_ENT","USERS_ESPACE","ENVELOPPE"]],["ctrl",["SCEN_ACTIF","MODE_CTRL"]]];
function S(k){return UI.S(k)}function nf(n,d){return UI.nf(n,d)}function esc(s){return UI.esc(s)}function m(n){return nf(n/1e6,1)}
function el(id){return document.getElementById(id)}
function pb(v){return v==null?S("sim.never"):nf(v,1)+" "+S("sim.years")}
function pct(v){return v==null?"–":nf(v*100,0)+" %"}
function st(s){s=String(s||"").toLowerCase();return s.indexOf("sourc")===0?S("sim.st.sourced"):s.indexOf("dériv")===0?S("sim.st.der"):s.indexOf("choix")===0?S("sim.st.choice"):S("sim.st.hyp")}
function isPct(p){return p.unit==="%"}
function shell(){var root=el("sim");
 root.innerHTML='<div class="scope"><div class="sch"><b id="scN"></b></div><nav class="seg txt" id="scP">'+[["all","sc.all"],["qw","sc.qw"],["top8","sc.top8"],["w1","sc.w1"],["custom","sc.custom"]].map(function(a){return'<button data-p="'+a[0]+'">'+S(a[1])+'</button>'}).join("")+'</nav><div id="scL" class="sclist" hidden></div></div>'+
 '<div class="seg txt" id="scT">'+[0,1,2].map(function(i){return'<button data-s="'+i+'">'+S(["sim.low","sim.mid","sim.high"][i])+'</button>'}).join("")+'</div>'+
 '<div class="kfig" id="kf"></div><p class="kline" id="kl"></p><p class="kline">'+S("sim.how")+'</p><details class="tang"><summary>'+S("tg.t")+'</summary><ul id="tg"></ul></details><div id="sent"></div>'+
 '<div class="acts"><button class="linkbtn" id="bXls">'+S("sim.xls")+'</button><button class="linkbtn" id="bCsv">'+S("sim.csv")+'</button><button class="linkbtn" id="bPr">'+S("sim.print")+'</button><button class="linkbtn" id="bRs">'+S("sim.reset")+'</button></div>'+
 '<nav class="ttabs" id="tt" role="tablist">'+["syn","scen","hyp","uc","cost","sens","proc"].map(function(t){return'<button role="tab" data-t="'+t+'">'+S("sim.tab."+t)+'</button>'}).join("")+'</nav>'+
 ["syn","scen","hyp","uc","cost","sens","proc"].map(function(t){return'<section class="tp" id="tp_'+t+'" data-t="'+t+'"><h2 class="ponly">'+S("sim.tab."+t)+'</h2><div id="tb_'+t+'"></div></section>'}).join("")+'<aside class="sumchip" id="sumchip" aria-live="polite"></aside>';
 if("IntersectionObserver"in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){document.body.classList.toggle("sum-on",!e.isIntersecting&&e.boundingClientRect.top<120)})},{rootMargin:"-120px 0px 0px 0px"});io.observe(el("sent"))}
 el("scP").onclick=function(e){var b=e.target.closest("button");if(!b)return;if(b.dataset.p==="custom"){PRE="custom";el("scL").hidden=!el("scL").hidden}else{preset(b.dataset.p);el("scL").hidden=true}writeHash();draw(false)};
 el("scL").addEventListener("click",function(e){var b=e.target.closest("[data-all]");if(!b)return;SEL=b.dataset.all==="1"?ALL.slice():[];PRE="custom";writeHash();draw(false)});
 root.addEventListener("change",function(e){var c=e.target;if(c.dataset&&c.dataset.inc){var id=c.dataset.inc;if(c.checked){if(SEL.indexOf(id)<0)SEL.push(id)}else SEL=SEL.filter(function(x){return x!==id});SEL.sort();PRE="custom";writeHash();draw(false)}
  if(c.dataset&&c.dataset.st){var v=parseFloat(c.value);STAFF[c.dataset.st]=isNaN(v)||v<=0?null:v;draw(false)}});
 el("scT").onclick=function(e){var b=e.target.closest("button");if(!b)return;SC=+b.dataset.s;M.parameters.SCEN_ACTIF.value=SC+1;draw()};
 el("tt").onclick=function(e){var b=e.target.closest("button");if(!b)return;TAB=b.dataset.t;tabs()};
 el("bPr").onclick=function(){window.print()};el("bCsv").onclick=function(){download("csv")};el("bXls").onclick=function(){download("xls")};
 el("bRs").onclick=function(){M=JSON.parse(JSON.stringify(M0));PRE="all";SEL=ALL.slice();writeHash();SC=(M.parameters.SCEN_ACTIF.value||2)-1;draw(true)};
 root.addEventListener("input",function(e){var i=e.target;if(!i.dataset)return;var v=parseFloat(String(i.value).replace(/'/g,"").replace(",","."));if(isNaN(v))return;
  if(i.dataset.p){var p=M.parameters[i.dataset.p];p.value=isPct(p)?v/100:v;if(i.dataset.p==="SCEN_ACTIF")SC=Math.max(0,Math.min(2,Math.round(v)-1))}
  else if(i.dataset.c){var path=i.dataset.c.split("."),o=M.costs;for(var j=0;j<path.length-1;j++)o=o[path[j]];o[path[path.length-1]]=i.dataset.pc?v/100:v}
  else if(i.dataset.r!=null){M.ramp_profile.values[+i.dataset.r]=v/100}
  cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){draw(false)})});
 root.addEventListener("click",function(e){var b=e.target.closest("[data-reset]");if(!b)return;var k=b.dataset.reset;M.parameters[k].value=M0.parameters[k].value;draw(true)})}
function tabs(){document.querySelectorAll("#tt button").forEach(function(b){var on=b.dataset.t===TAB;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});document.querySelectorAll(".tp").forEach(function(p){p.classList.toggle("on",p.dataset.t===TAB)})}
function draw(full){RF=JR.compute(M);if(PRE!=="custom")preset(PRE);R=SEL.length===ALL.length?RF:JR.compute(JR.subset(M,SEL));var t=R.scen[SC];scopeUI();
 document.querySelectorAll("#scT button").forEach(function(b){b.classList.toggle("on",+b.dataset.s===SC)});
 el("kf").innerHTML=[[m(t.ss),S("sim.mio")+" CHF",S("sim.k.ss")],[nf(t.fte,0),"",S("sim.k.fte")],[m(t.npv),S("sim.mio")+" CHF",S("sim.k.npv")],[pb(t.payback),"",S("sim.k.pb")]].map(function(x,i){return'<div><div class="v'+(i===2&&t.npv<0?" neg":"")+(i===0?" r":"")+'">'+x[0]+(x[1]?' <small>'+x[1]+'</small>':"")+'</div><div class="l">'+x[2]+'</div></div>'}).join("");
 el("sumchip").innerHTML='<span class="cs">'+esc(S("sc.n").replace("{n}",nUC()).replace("{t}",ALL.length))+'</span><span><b>'+m(t.ss)+'</b> '+esc(S("sim.mio"))+' '+esc(S("chip.yr"))+'</span><span>'+esc(S("chip.npv"))+' <b>'+m(t.npv)+'</b> '+esc(S("sim.mio"))+'</span>';
 el("kl").textContent=forN()+" · "+S("sim.k.cost5")+" CHF "+m(t.cost5)+" "+S("sim.mio")+" · "+S("sim.k.roi")+" "+pct(t.roi)+" · "+S("sim.k.bcr")+" "+(t.bcr==null?"–":nf(t.bcr,2));
 tang();syn();scen();ucT();sens();proc();if(full!==false||!el("tb_hyp").innerHTML){hyp();cost()}else{hypMarks()}tabs()}
function tbl(head,rows,cls){return'<div class="tw"><table class="t '+(cls||"")+'"><thead><tr>'+head.map(function(h,i){return'<th'+(i?' class="n"':'')+'>'+h+'</th>'}).join("")+'</tr></thead><tbody>'+rows.map(function(r){return'<tr'+(r.cls?' class="'+r.cls+'"':'')+'>'+r.map(function(c,i){return'<td'+(i?' class="n"':'')+'>'+c+'</td>'}).join("")+'</tr>'}).join("")+'</tbody></table></div>'}
function syn(){var t=R.scen[1],g=R.groups,lo=R.scen[0],hi=R.scen[2];
 var p='<p class="body">'+esc(S("sim.syn.1").replace("{fte}",nf(t.fte,0)).replace("{ss}",m(t.ss)))+'</p><p class="body">'+esc(S("sim.syn.2").replace("{npv}",m(t.npv)).replace("{cost}",m(t.cost5)).replace("{pb}",pb(t.payback)))+'</p><p class="body">'+esc(S("sim.syn.3").replace("{lo}",m(lo.npv)).replace("{hi}",m(hi.npv)))+'</p>';
 var rows=[["sim.k.capn","cap_net"],["sim.k.fin","fin"],["sim.k.ss","ss"],["sim.k.netss","net_ss"],["sim.k.budget","budget_ss"],["sim.k.onetime","onetime_all"],["sim.k.cost5","cost5"],["sim.k.npv","npv"]].map(function(r){var a=R.scen.map(function(s){return m(s[r[1]])});a.unshift(S(r[0]));if(r[1]==="npv")a.cls="tot";return a});
 rows.push([S("sim.k.fte")].concat(R.scen.map(function(s){return nf(s.fte,0)})),[S("sim.k.pb")].concat(R.scen.map(function(s){return pb(s.payback)})),[S("sim.k.env")].concat(R.scen.map(function(s){return pct(s.share_envelope)})));
 if(UI.costView){var view=UI.costView(R);rows.push([S("p.r.th")].concat(view.map(function(v){return m(v.threshold)})))}
 var gr=Object.keys(g).map(function(k){return[esc(k),m(g[k].ss[0]),m(g[k].ss[1]),m(g[k].ss[2]),nf(g[k].fte[1],0)]});
 var neg="";if(UI.costView&&R.scen[0].npv<0){var v0=UI.costView(R)[0];neg='<p class="body">'+esc(S("sim.low"))+'. '+esc(S("p.neg").replace("{npv}",m(v0.t.npv)).replace("{net}",m(v0.t.net_ss)).replace("{th}",m(v0.threshold)).replace("{ss}",m(v0.t.ss)))+'</p>'}
 el("tb_syn").innerHTML='<h3>'+S("sim.syn.t")+' · '+forN()+'</h3>'+p+tbl(["CHF "+S("sim.mio"),S("sim.low"),S("sim.mid"),S("sim.high")],rows)+neg+'<h3>'+S("sim.syn.g")+'</h3>'+tbl([S("sim.grp"),S("sim.low"),S("sim.mid"),S("sim.high"),S("sim.c.fte")+" ("+S("sim.mid").toLowerCase()+")"],gr)}
function scen(){var t=R.scen[SC],Y=[1,2,3,4,5];
 var rows=[[S("sim.ben")].concat(t.ben.map(m)),[S("sim.costs")].concat(t.cost.map(m)),[S("sim.cf")].concat(t.cf.map(m)),[S("sim.cum")].concat(t.cum.map(m))];rows[3].cls="tot";
 var mx=Math.max.apply(null,t.ben.concat(t.cost).map(Math.abs).concat(t.cum.map(Math.abs)))||1,W=600,H=220,pad=30,bw=(W-pad*2)/5,z=H/2,sc=(H/2-16)/mx,s='<svg viewBox="0 0 '+W+' '+H+'" class="chart" role="img">';
 s+='<line x1="'+pad+'" x2="'+(W-pad)+'" y1="'+z+'" y2="'+z+'" stroke="#beced4"/>';
 Y.forEach(function(y,i){var x=pad+i*bw+bw*.18,w=bw*.3;s+='<rect x="'+x+'" y="'+(z-t.ben[i]*sc)+'" width="'+w+'" height="'+(t.ben[i]*sc)+'" fill="#003D4C"/><rect x="'+(x+w+2)+'" y="'+z+'" width="'+w+'" height="'+(t.cost[i]*sc)+'" fill="#c9ced3"/><text x="'+(pad+i*bw+bw/2)+'" y="'+(H-2)+'" text-anchor="middle" font-size="12" fill="#426570">'+S("sim.y")+' '+y+'</text>'});
 s+='<polyline fill="none" stroke="#003D4C" stroke-width="2" points="'+t.cum.map(function(c,i){return(pad+i*bw+bw/2)+","+(z-c*sc)}).join(" ")+'"/>'+t.cum.map(function(c,i){return'<circle cx="'+(pad+i*bw+bw/2)+'" cy="'+(z-c*sc)+'" r="3" fill="#F2A900"/>'}).join("")+'</svg>';
 var leg='<p class="legend"><i style="background:#003D4C"></i>'+S("sim.ben")+' <i style="background:#c9ced3"></i>'+S("sim.costs")+' <i style="background:#F2A900;height:2px"></i>'+S("sim.cum")+'</p>';
 var cmp=[["sim.k.ss","ss",m],["sim.k.cost5","cost5",m],["sim.k.npv","npv",m],["sim.k.pb","payback",pb],["sim.k.roi","roi",pct],["sim.k.bcr","bcr",function(v){return v==null?"–":nf(v,2)}],["sim.k.fte","fte",function(v){return nf(v,0)}]].map(function(r){return[S(r[0])].concat(R.scen.map(function(s){return r[2](s[r[1]])}))});
 el("tb_scen").innerHTML=tbl(["",S("sim.low"),S("sim.mid"),S("sim.high")],cmp)+'<h3>'+forN()+' · '+S("sim.cfT")+' '+S(["sim.low","sim.mid","sim.high"][SC]).toLowerCase()+' (CHF '+S("sim.mio")+')</h3>'+s+leg+tbl([S("sim.y")].concat(Y.map(String)),rows)}
function hyp(){var P=M.parameters,h="";
 GR.forEach(function(g,gi){h+='<details class="grp"'+(gi===0?" open":"")+'><summary>'+S("sim.p.group."+g[0])+'</summary>'+g[1].map(function(k){var p=P[k];if(!p)return"";var der=typeof p.value==="string",v=der?R.params[k]:p.value;
  var inp=der?'<output>'+nf(v,2)+'</output>':'<input inputmode="decimal" type="number" step="any" data-p="'+k+'" value="'+(isPct(p)?+(v*100).toFixed(4):v)+'">';
  var lab=S("pl."+k);if(!lab||lab===("pl."+k))lab=p.label;var cmt=S("pc."+k);if(!cmt||cmt===("pc."+k))cmt=p.comment||"";
  return'<div class="prow" data-k="'+k+'"><div class="pl">'+esc(lab)+'<small>'+st(p.status)+(p.source?" · "+esc(p.source):"")+(cmt?" · "+esc(cmt):"")+'</small></div><div class="pv">'+inp+'<span class="u">'+esc(isPct(p)?"%":p.unit)+'</span><button class="linkbtn rs" data-reset="'+k+'" hidden>'+S("sim.resetOne")+'</button></div></div>'}).join("")+'</details>'});
 h+='<details class="grp"><summary>'+S("st.t")+'</summary><p class="src">'+S("st.l")+'</p>'+[["cons","st.cons"],["cai","st.cai"]].map(function(a){return'<div class="prow"><div class="pl">'+S(a[1])+'<small>'+S("sim.st.hyp")+'</small></div><div class="pv"><input type="number" min="0" step="10" data-st="'+a[0]+'" value="'+(STAFF[a[0]]||"")+'" placeholder="–"></div></div>'}).join("")+'</details>';
 h+='<details class="grp"><summary>'+S("sim.ramp")+'</summary><div class="ramp">'+M.ramp_profile.values.map(function(v,i){return'<label>'+S("sim.y")+' '+(i+1)+'<input type="number" step="5" data-r="'+i+'" value="'+Math.round(v*100)+'"><span class="u">%</span></label>'}).join("")+'</div><p class="src">'+esc(st(M.ramp_profile.status))+' · '+esc(M.ramp_profile.note||"")+'</p></details>';
 el("tb_hyp").innerHTML=h;hypMarks()}
function hypMarks(){document.querySelectorAll("#tb_hyp .prow[data-k]").forEach(function(r){var k=r.dataset.k,mod=M.parameters[k].value!==M0.parameters[k].value;r.classList.toggle("mod",mod);var b=r.querySelector(".rs");if(b)b.hidden=!mod;var o=r.querySelector("output");if(o)o.textContent=nf(R.params[k],2)})}
function cost(){var C=M.costs,lv=[1,2,3].map(function(i){return S("sim.cost.l"+i)});
 function row(lbl,path,arr,pc){return'<tr><td>'+lbl+'</td>'+arr.map(function(v,i){return'<td class="n"><input type="number" step="any" data-c="'+path+'.'+i+'"'+(pc?' data-pc="1"':'')+' value="'+(pc?+(v*100).toFixed(2):v)+'"></td>'}).join("")+'</tr>'}
 var r="";["1","2","3"].forEach(function(t){r+=row(S("sim.cost.tier")+" "+t+" (CHF)","tier_build."+t,C.tier_build[t])});
 r+=row(S("sim.cost.change")+" (%)","change_pct",C.change_pct,1)+row(S("sim.cost.run")+" (%)","run_pct",C.run_pct,1)+row(S("sim.cost.inf"),"inference_chf_per_tx",C.inference_chf_per_tx);
 Object.keys(C.risk_addon).forEach(function(k){r+=row(S("sim.cost.risk")+" "+esc(k)+" (CHF)","risk_addon."+k,C.risk_addon[k])});
 r+=row(S("sim.cost.plat")+" (CHF)","platform_onetime",C.platform_onetime)+row(S("sim.cost.gov")+" (CHF)","governance_annual",C.governance_annual);
 el("tb_cost").innerHTML='<p class="body">'+S("sim.cost.note")+'</p><div class="tw"><table class="t inp"><thead><tr><th>'+S("sim.cost.lvl")+'</th>'+lv.map(function(l){return'<th class="n">'+l+'</th>'}).join("")+'</tr></thead><tbody>'+r+'</tbody></table></div><p class="src">'+esc(st(C.status))+'</p>'+postesHtml()+'<div id="costY"></div>';costY()}
function postesHtml(){if(!UI.costView)return"";var view=UI.costView(R),ids=["poc","integ","host","model","ops","gov"];
 var head=[S("p.p.h")];view.forEach(function(v,i){head.push(S("p.p.once")+" · "+S(["sim.low","sim.mid","sim.high"][i]));head.push(S("p.p.year")+" · "+S(["sim.low","sim.mid","sim.high"][i]))});
 var rows=ids.map(function(id){var row=[S("p.p."+id)];view.forEach(function(v){var p=null;v.postes.forEach(function(x){if(x.id===id)p=x});row.push(m(p.once));row.push(m(p.year))});return row});
 var tot=[S("sim.costs")];view.forEach(function(v){tot.push(m(v.once));tot.push(m(v.year))});tot.cls="tot";rows.push(tot);
 return '<h3>'+S("p.p.h")+'</h3><p class="body">'+S("p.p.l")+'</p>'+tbl(head,rows,"wide")}
function costY(){var t=R.scen[SC];var e=el("costY");if(!e)return;e.innerHTML='<h3>'+S("sim.costs")+' · '+S(["sim.low","sim.mid","sim.high"][SC])+' (CHF '+S("sim.mio")+')</h3>'+tbl([S("sim.y"),"1","2","3","4","5"],[[S("sim.cost.plat")+" + "+S("sim.cost.gov")].concat(t.prog.map(m)),[S("sim.c.id")].concat(t.cost_uc.map(m)),[S("sim.costs")].concat(t.cost.map(m))])}
function ucT(){var nm={};UI.ucs().forEach(function(x){nm[x.id]=x.name});var Q={};RF.scores.forEach(function(r){Q[r.id]=r.quadrant});var on={};SEL.forEach(function(i){on[i]=1});
 function sum(a){return a.reduce(function(x,y){return x+y},0)}
 var rows=M.use_cases.map(function(u){var r=RF.rows[u.id+"|"+SC],c5=sum(r.cost),b5=sum(r.ben);var vu=S("vu."+u.id);if(!vu||vu===("vu."+u.id))vu=u.volume_unit||"";var xu=S("xu."+u.id);if(!xu||xu===("xu."+u.id))xu=u.x_unit||"";var row=['<input type="checkbox" aria-label="'+u.id+'" data-inc="'+u.id+'"'+(on[u.id]?" checked":"")+'>','<a href="cas-usage.html#'+u.id+'">'+u.id+'</a> '+esc(nm[u.id]||u.name)+'<small>'+esc(S("m."+u.method))+'</small>',nf(u.volume,0)+'<small>'+esc(vu)+'</small>',pct(r.A),nf(r.X,r.X%1?2:0)+'<small>'+esc(xu)+'</small>',m(r.ss),m(c5),m(b5-c5),esc(UI.u("q."+{q_qw:"qw",q_sb:"ps",q_fi:"co",q_dp:"ad"}[Q[u.id]]))];if(!on[u.id])row.cls="off";return row});
 var t=R.scen[SC],tot=["",S("sim.syn.t")+" · "+forN(),"","","",m(t.ss),m(sum(t.cost_uc)),m(t.net5+sum(t.prog)),""];tot.cls="tot";rows.push(tot);
 el("tb_uc").innerHTML='<p class="body">'+S("uc.tbl.l")+'</p>'+tbl(["",S("sim.c.id"),S("sim.c.vol"),S("sim.c.adopt"),S("sim.c.x"),S("sim.c.ss")+" (mio)",S("uc.c5")+" (mio)",S("uc.n5")+" (mio)",S("uc.q")],rows,"wide");costY()}
function sens(){var T=R.tornado,base=R.scen[1].npv,lo=Math.min.apply(null,T.map(function(t){return Math.min(t.npv_low,t.npv_high)}).concat(base)),hi=Math.max.apply(null,T.map(function(t){return Math.max(t.npv_low,t.npv_high)}).concat(base));
 var W=600,lw=170,rh=30,H=T.length*rh+30,sx=function(v){return lw+(v-lo)/(hi-lo||1)*(W-lw-20)},s='<svg viewBox="0 0 '+W+' '+H+'" class="chart" role="img">';
 T.forEach(function(t,i){var y=10+i*rh,a=sx(Math.min(t.npv_low,t.npv_high)),b=sx(Math.max(t.npv_low,t.npv_high));
  s+='<text x="'+(lw-8)+'" y="'+(y+15)+'" text-anchor="end" font-size="12" fill="#333">'+esc(S("tk."+t.key))+'</text><rect x="'+a+'" y="'+(y+4)+'" width="'+Math.max(1,b-a)+'" height="16" fill="#9aa1a8"/>'});
 s+='<line x1="'+sx(base)+'" x2="'+sx(base)+'" y1="4" y2="'+(H-20)+'" stroke="#003D4C" stroke-width="2"/><text x="'+sx(base)+'" y="'+(H-4)+'" text-anchor="middle" font-size="12" fill="#003D4C">'+m(base)+'</text></svg>';
 var P=M.parameters,rows=T.map(function(t){var lab=S("pl."+t.key);if(!lab||lab===("pl."+t.key))lab=(P[t.key]||{}).label||"";return[esc(S("tk."+t.key))+' <small>'+esc(lab)+'</small>',nf(t.low,2)+" – "+nf(t.high,2),m(t.npv_low),m(t.npv_high),m(t.swing)]});
 el("tb_sens").innerHTML='<p class="body">'+forN()+'. '+S("sim.sens.l")+' '+S("sim.sens.base")+' : CHF '+m(base)+' '+S("sim.mio")+'.</p>'+s+tbl(["","↔",S("sim.t.lo"),S("sim.t.hi"),S("sim.t.d")],rows)}
function proc(){var pr={};UI.procs().forEach(function(p){pr[p.id]=p.name});var A=Object.keys(R.procs).map(function(k){return{id:k,v:R.procs[k],f:R.proc_fte[k]||0}}).filter(function(a){return a.v[1]>0}).sort(function(a,b){return b.v[1]-a.v[1]}),mx=A.length?A[0].v[1]:1;
 el("tb_proc").innerHTML='<p class="body">'+forN()+'. '+S("sim.proc.l")+'</p>'+tbl([S("sim.proc.p"),S("sim.low"),S("sim.mid"),S("sim.high"),S("sim.c.fte")],A.map(function(a){return['<a href="processus.html#'+a.id+'">'+a.id+'</a> '+esc(pr[a.id]||"")+'<span class="bar"><i style="width:'+(a.v[1]/mx*100).toFixed(1)+'%"></i></span>',m(a.v[0]),m(a.v[1]),m(a.v[2]),nf(a.f,1)]}))}
function scopeUI(){el("scN").textContent=S("sc.n").replace("{n}",nUC()).replace("{t}",ALL.length);
 document.querySelectorAll("#scP button").forEach(function(b){b.classList.toggle("on",b.dataset.p===PRE)});
 var nm={};UI.ucs().forEach(function(x){nm[x.id]=x.name});var on={};SEL.forEach(function(i){on[i]=1});
 el("scL").innerHTML='<div class="acts"><button class="linkbtn" data-all="1">'+S("sc.allOn")+'</button><button class="linkbtn" data-all="0">'+S("sc.allOff")+'</button></div>'+M.use_cases.map(function(u){var r=RF.rows[u.id+"|"+SC];var gl=S("ug."+u.group);if(!gl||gl===("ug."+u.group))gl=u.group;return'<label class="chk"><input type="checkbox" data-inc="'+u.id+'"'+(on[u.id]?" checked":"")+'><span><b>'+u.id+'</b> '+esc(nm[u.id]||u.name)+'<small>'+esc(gl)+'</small></span><span class="g">'+m(r.ss)+'</span></label>'}).join("")}
function tang(){var t=R.scen[SC],L=[],h=t.hours_net,ex=[["UC-01","tg.e1"],["UC-03","tg.e2"],["UC-05","tg.e3"]];
 if(!nUC()){el("tg").innerHTML='<li>'+S("sc.none")+'</li>';return}
 L.push(S("tg.h").replace("{h}",nf(h,0)).replace("{fte}",nf(t.fte,0)).replace("{n}",nUC()));
 if(t.hours_emp>0)L.push(S("tg.emp").replace("{h}",nf(t.hours_emp,0)));
 var gh=function(g){var s=0;M.use_cases.forEach(function(u){if(u.group===g&&SEL.indexOf(u.id)>=0)s+=R.rows[u.id+"|"+SC].hn});return s};
 [["Gestion","cons","tg.cons"],["Entreprises","cai","tg.cai"]].forEach(function(a){var hh=gh(a[0]);if(hh<=0)return;L.push(STAFF[a[1]]?S(a[2]).replace("{h}",nf(hh/STAFF[a[1]],0)).replace("{d}",nf(hh/STAFF[a[1]]/8.4,1)).replace("{s}",nf(STAFF[a[1]],0)):S(a[2]+"0").replace("{h}",nf(hh,0)))});
 ex.forEach(function(e){var u=null;M.use_cases.forEach(function(x){if(x.id===e[0])u=x});if(!u)return;var inS=SEL.indexOf(u.id)>=0;
  L.push(S(e[1]).replace("{m}",nf(u.x[SC],0)).replace("{v}",nf(u.volume,0)).replace("{a}",nf(u.adoption[SC]*M.parameters.MULT_ADOPT.value*100,0))+(inS?"":" "+S("tg.out")))});
 L.push(t.bcr==null?"":S("tg.chf").replace("{r}",nf(t.bcr,2)));
 el("tg").innerHTML=L.filter(Boolean).map(function(x){return'<li>'+esc(x)+'</li>'}).join("")}
function sheetRows(){var L=[];
 L.push(["Section","Clé","Libellé","Bas","Moyen","Haut","Unité","Statut","Source"]);L.push(["Périmètre","scope",SEL.length+" cas d'usage sur "+ALL.length+" : "+SEL.join(" "),"","","","","",""]);
 Object.keys(M.parameters).forEach(function(k){var p=M.parameters[k];L.push(["Hypothèse",k,p.label,"",R.params[k],"",p.unit,p.status,p.source])});
 M.ramp_profile.values.forEach(function(v,i){L.push(["Montée en charge","Y"+(i+1),"",'',v,"","%",M.ramp_profile.status,""])});
 [["ss","Gain annuel en régime"],["cap_net","Capacité nette"],["fin","Effets financiers"],["fte","EPT nets"],["onetime_all","Coûts uniques"],["cost5","Coûts 5 ans"],["npv","VAN 5 ans"],["payback","Délai de récupération (ans)"],["roi","ROI 5 ans"],["bcr","Bénéfices/coûts"]].forEach(function(r){L.push(["Résultat",r[0],r[1]].concat(R.scen.map(function(s){return s[r[0]]==null?"":+s[r[0]].toFixed(4)})).concat(["CHF/EPT/an","",""]))});
 if(UI.costView){var view=UI.costView(R);
  view[0].postes.forEach(function(p,i){L.push(["Poste unique",p.id,S("p.p."+p.id)].concat(view.map(function(v){return+v.postes[i].once.toFixed(0)})).concat(["CHF","",""]));
   L.push(["Poste annuel",p.id,S("p.p."+p.id)].concat(view.map(function(v){return+v.postes[i].year.toFixed(0)})).concat(["CHF/an","",""]))});
  L.push(["Seuil","threshold","Gain annuel qui annule la VAN"].concat(view.map(function(v){return v.threshold==null?"":+v.threshold.toFixed(0)})).concat(["CHF/an","",""]))}
 M.use_cases.forEach(function(u){L.push(["Cas"+(SEL.indexOf(u.id)>=0?" (inclus)":" (exclu)"),u.id,u.name].concat([0,1,2].map(function(s){return+RF.rows[u.id+"|"+s].ss.toFixed(0)})).concat(["CHF/an","",""]))});
 return L}
function save(name,blob){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
function download(kind){var L=sheetRows();
 if(kind==="csv"){var q=function(v){v=v==null?"":String(v);return/[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  save("modele_financier_groupemutuel_ia.csv",new Blob(["\ufeff"+L.map(function(r){return r.map(q).join(";")}).join("\n")],{type:"text/csv;charset=utf-8"}));return}
 function cell(v){var s=v==null?"":String(v);if(s!==""&&/^-?\d+(\.\d+)?$/.test(s))return'<Cell><Data ss:Type="Number">'+s+'</Data></Cell>';
  return'<Cell><Data ss:Type="String">'+s.replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</Data></Cell>'}
 var xml='<?xml version="1.0" encoding="UTF-8"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Modele"><Table>'+L.map(function(r){return"<Row>"+r.map(cell).join("")+"</Row>"}).join("")+"</Table></Worksheet></Workbook>";
 save("modele_financier_groupemutuel_ia.xls",new Blob([xml],{type:"application/vnd.ms-excel"}))}
UI.hooks.push(function(){readHash();shell();draw(true)});
window.SIM={R:function(){return R},M:function(){return M}};
})();

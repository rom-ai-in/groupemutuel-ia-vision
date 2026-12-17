(function(){var UI=window.JRUI;UI.hooks.push(function(){var S=UI.S,nf=UI.nf,esc=UI.esc,R=JR.compute(UI.D.scoring),t=R.scen[1];
 function m(n){return nf(n/1e6,1)}
 function pb(v){return v==null?S("sim.never"):nf(v,1)+" "+S("sim.years")}
 var k=[[m(t.ss),S("sim.unit.ss"),S("sim.k.ss")],[nf(t.fte,0),"",S("sim.k.fte")],[m(t.npv),S("sim.unit.npv"),S("sim.k.npv")],[nf(t.payback,1),S("sim.years"),S("sim.k.pb")]];
 var fig=document.getElementById("pFig");
 if(fig)fig.innerHTML=k.map(function(x){return'<div class="kpi"><b>'+x[0]+(x[1]?' <small>'+x[1]+'</small>':"")+'</b><span>'+x[2]+'</span></div>'}).join("");
 var nm={};UI.ucs().forEach(function(x){nm[x.id]=x.name});
 var base=document.documentElement.getAttribute("data-base")||"";
 var featured=document.getElementById("pFeatured");
 if(featured){var want=["UC-01","UC-02","UC-03"];
  featured.innerHTML=want.map(function(id){var r=null;R.scores.forEach(function(s){if(s.id===id)r=s});if(!r)return"";
   return'<a class="card" href="'+base+'outils/cas-usage.html#'+id+'"><div class="n">'+id+'</div><h3>'+esc(nm[id]||r.name)+'</h3><p>CHF '+m(r.gain_mid)+' '+S("sim.mio")+' '+S("chip.yr")+'</p></a>'}).join("")}
 var eight=document.getElementById("pEight");
 if(eight){var ids=["UC-01","UC-02","UC-03","UC-15","UC-04","UC-05","UC-06","UC-08"],by={};
  UI.ucs().forEach(function(x){by[x.id]=x});
  eight.innerHTML=ids.map(function(id){var u=by[id];if(!u)return"";
   var acts=(u.agent_actions||[]).map(function(a){return"<li>"+esc(a)+"</li>"}).join("");
   return'<a class="card" href="'+base+'outils/cas-usage.html#'+id+'"><div class="n">'+id+'</div><h3>'+esc(u.name)+'</h3><p><b>'+esc(S("today"))+'</b> '+esc(u.current_pain)+'</p><p><b>'+esc(S("agent"))+'</b></p><ul>'+acts+'</ul><p><b>'+esc(S("benefit"))+'</b> '+esc(u.other_benefits||"")+'</p></a>'}).join("")}
 var body=document.getElementById("ficheBody");
 if(body){var u=null;UI.ucs().forEach(function(x){if(x.id==="UC-01")u=x});
  var mu=null;(UI.D.scoring.use_cases||[]).forEach(function(x){if(x.id==="UC-01")mu=x});
  var row=R.rows["UC-01|1"],title=document.getElementById("ficheTitle");
  if(u&&mu&&row){if(title)title.textContent=u.name;
   var val=nf(mu.volume,0)+" × "+nf(mu.eligible_share*100,0)+" % × "+nf(mu.adoption[1]*100,0)+" % × "+nf(mu.x[1],0)+" "+S("min")+" × "+nf(R.params.TAUX_H,0)+" "+S("perh")+" × 80 % → "+m(row.ss)+" "+S("s4.unity");
   var risk=mu.risk==="élevé"?S("risk.high"):mu.risk==="moyen"?S("risk.mid"):S("risk.low");
   var rows=[[S("fiche.line"),S("fiche.lineV")],[S("fiche.who"),u.actor],[S("fiche.now"),u.current_pain],[S("fiche.agent"),u.agent_actions],[S("fiche.human"),u.human_in_the_loop],[S("fiche.data"),S("fiche.dataV")],[S("fiche.feas"),u.integration],[S("fiche.val"),val],[S("fiche.risk"),risk+". "+S("fiche.auto")],[S("fiche.kpi"),u.kpis]];
   body.innerHTML=rows.map(function(pair){var cell=Array.isArray(pair[1])?'<ul>'+pair[1].map(function(a){return"<li>"+esc(a)+"</li>"}).join("")+"</ul>":"<p>"+esc(pair[1])+"</p>";
    return'<div class="row"><b>'+esc(pair[0])+'</b><div>'+cell+'</div></div>'}).join("")}}
 var box=document.getElementById("pScen");
 if(!box||!UI.costView)return;
 var view=UI.costView(R),labels=[S("sim.low"),S("sim.mid"),S("sim.high")];
 box.innerHTML='<div class="scen3">'+view.map(function(v,i){var rows=[
  [S("p.r.gain"),m(v.t.ss)+" "+S("sim.unit.ss"),false],
  [S("p.r.once"),m(v.once)+" "+S("sim.unit.npv"),false],
  [S("p.r.year"),m(v.year)+" "+S("sim.unit.ss"),false],
  [S("p.r.cost5"),m(v.t.cost5)+" "+S("sim.unit.npv"),false],
  [S("p.r.pay"),pb(v.t.payback),v.t.payback==null],
  [S("p.r.npv"),m(v.t.npv)+" "+S("sim.unit.npv"),v.t.npv<0],
  [S("p.r.th"),m(v.threshold)+" "+S("sim.unit.ss"),false]];
  var dl=rows.map(function(r){return'<div><dt>'+esc(r[0])+'</dt><dd'+(r[2]?' class="neg"':'')+'>'+esc(r[1])+'</dd></div>'}).join("");
  var det='<details><summary>'+esc(S("p.p.sum"))+'</summary><ul>'+v.postes.map(function(p){return'<li><b>'+esc(S("p.p."+p.id))+'</b> '+esc(S("p.p.once"))+' '+m(p.once)+' '+esc(S("sim.mio"))+' · '+esc(S("p.p.year"))+' '+m(p.year)+' '+esc(S("sim.mio"))+'</li>'}).join("")+'</ul></details>';
  var note="";
  if(v.t.npv<0)note='<p class="note">'+esc(S("p.neg").replace("{npv}",m(v.t.npv)).replace("{net}",m(v.t.net_ss)).replace("{th}",m(v.threshold)).replace("{ss}",m(v.t.ss)))+'</p>';
  return'<article class="'+(i===1?"work":"")+'">'+(i===1?'<p class="kicker">'+esc(S("p.scen.work"))+'</p>':"")+'<h3>'+esc(labels[i])+'</h3><dl>'+dl+'</dl>'+det+note+'</article>'}).join("")+'</div>'})})();

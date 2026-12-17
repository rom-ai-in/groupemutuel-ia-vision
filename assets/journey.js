(function () {
  "use strict";
  var D = window.__DATA__ || {};
  var COPY = window.COPY || {};
  var LANGS = ["fr", "de", "it", "en"];
  var FEAT = ["UC-01", "UC-02", "UC-03", "UC-15", "UC-04", "UC-05", "UC-06", "UC-08"];
  var lang = (function () {
    try { return localStorage.getItem("gm_lang"); } catch (e) { return "fr"; }
  })();
  if (LANGS.indexOf(lang) < 0) lang = "fr";
  var step = 1;
  var H = { rate: 110, am: 100 };

  function T(k) {
    var pack = COPY[lang] || COPY.fr || {};
    var v = pack[k];
    if (v == null && COPY.fr) v = COPY.fr[k];
    return v == null ? "" : v;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function nf(n, d) {
    if (n == null || isNaN(n)) return "–";
    var neg = n < 0;
    n = Math.abs(n);
    var s = Number(n).toFixed(d == null ? 0 : d).split(".");
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "’");
    return (neg ? "−" : "") + s.join(lang === "en" ? "." : ",");
  }
  function mio(n) { return nf(n / 1e6, 1); }
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i]").forEach(function (el) {
      el.textContent = T(el.getAttribute("data-i"));
    });
    document.querySelectorAll(".langs button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-l") === lang ? "true" : "false");
    });
    var cta = document.getElementById("cta");
    if (cta) {
      cta.href = "mailto:romain.magnin@gmail.com?subject=" + encodeURIComponent(T("mail.sub"));
    }
    try { localStorage.setItem("gm_lang", lang); } catch (e) {}
  }
  function ucText(id) {
    var base = null;
    (D.use_cases || []).forEach(function (u) { if (u.id === id) base = u; });
    if (!base) return null;
    var o = {};
    for (var k in base) o[k] = base[k];
    var tr = lang !== "fr" && D.data_i18n && D.data_i18n[lang] && D.data_i18n[lang].use_cases;
    if (tr) tr.forEach(function (t) {
      if (t.id !== id) return;
      ["name", "actor", "description", "current_pain", "agent_actions", "human_in_the_loop", "other_benefits", "legal_notes", "integration", "security", "kpis"].forEach(function (f) {
        if (t[f] != null && t[f] !== "") o[f] = t[f];
      });
    });
    return o;
  }
  function procText(p) {
    var o = {};
    for (var k in p) o[k] = p[k];
    var tr = lang !== "fr" && D.data_i18n && D.data_i18n[lang] && D.data_i18n[lang].processes;
    if (tr) tr.forEach(function (t) {
      if (t.id !== p.id) return;
      ["name", "actors", "systems", "legal_basis", "deadlines", "steps", "step_details"].forEach(function (f) {
        if (t[f] != null && t[f] !== "") o[f] = t[f];
      });
    });
    return o;
  }
  function model(id) {
    var found = null;
    (D.scoring.use_cases || []).forEach(function (u) { if (u.id === id) found = u; });
    return found;
  }
  function grp(g) {
    var s = String(g || "");
    if (s.indexOf("Assur") === 0) return T("grp.a");
    if (s.indexOf("Entre") === 0) return T("grp.e");
    if (s.indexOf("Gest") === 0) return T("grp.g");
    return T("grp.p");
  }
  function riskName(r) {
    if (r === "faible") return T("risk.low");
    if (r === "moyen") return T("risk.mid");
    return T("risk.high");
  }
  function qName(q) {
    return T(q === "q_qw" ? "q.qw" : q === "q_sb" ? "q.sb" : q === "q_fi" ? "q.fi" : "q.dp");
  }
  function compute() {
    return window.JR.compute(D.scoring, { TAUX_H: H.rate, MULT_ADOPT: H.am / 100 });
  }
  function costView(R) {
    var C = D.scoring.costs, B = C.breakdown || {}, p = R.params;
    var cf = p.MULT_COUT * (1 + p.UPLIFT), th = C.tier_thresholds;
    function sc(parts, target) {
      var s = 0;
      parts.forEach(function (x) { s += x; });
      return s ? parts.map(function (x) { return x / s * target; }) : parts.map(function () { return 0; });
    }
    return [0, 1, 2].map(function (s) {
      var k = D.scoring.scenarios.cost_index[s] - 1, t = R.scen[s], build = 0, change = 0, risk = 0;
      D.scoring.use_cases.forEach(function (u) {
        var f1 = u.scores.F1.score;
        var tier = f1 >= th.t1_min_F1 ? 1 : (f1 >= th.t2_min_F1 ? 2 : 3);
        var b = C.tier_build[String(tier)][k];
        build += b;
        change += b * C.change_pct[k];
        risk += (C.risk_addon[u.risk] || [0, 0, 0])[k];
      });
      var setup = sc([B.poc[k] || 0, B.integ_setup[k] || 0, B.host_setup[k] || 0], C.platform_onetime[k]);
      var ann = sc([B.host_annual[k] || 0, B.ops_annual[k] || 0, B.gov_annual[k] || 0], C.governance_annual[k]);
      var postes = [
        { id: "poc", once: setup[0] * cf, year: 0 },
        { id: "int", once: (setup[1] + change + build) * cf, year: 0 },
        { id: "host", once: setup[2] * cf, year: ann[0] * cf },
        { id: "mod", once: 0, year: t.inf },
        { id: "ops", once: 0, year: ann[1] * cf + t.run },
        { id: "gov", once: risk * cf, year: ann[2] * cf }
      ];
      return { t: t, postes: postes, threshold: t.bcr ? t.ss / t.bcr : null };
    });
  }
  function cards() {
    var html = FEAT.map(function (id) {
      var u = ucText(id);
      if (!u) return "";
      var acts = (u.agent_actions || []).map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("");
      return '<article class="case"><p class="who">' + esc(grp(u.group)) + '</p><h3>' + esc(u.name) + '</h3>' +
        '<div class="bit"><b>' + esc(T("today")) + '</b><p>' + esc(u.current_pain) + '</p></div>' +
        '<div class="bit"><b>' + esc(T("agent")) + '</b><ul>' + acts + '</ul></div>' +
        '<div class="bit"><b>' + esc(T("benefit")) + '</b><p>' + esc(u.other_benefits || u.kpis) + '</p></div></article>';
    }).join("");
    document.getElementById("cards").innerHTML = html;
  }
  function fiche(R) {
    var u = ucText("UC-01"), m = model("UC-01"), r = R.rows["UC-01|1"];
    if (!u || !m) return;
    document.getElementById("ficheTitle").textContent = u.name;
    var line = T("fiche.lineV");
    var val = nf(m.volume, 0) + " × " + nf(m.eligible_share * 100, 0) + " % × " + nf(m.adoption[1] * 100, 0) + " % × " +
      nf(m.x[1], 0) + " " + T("min") + " × " + nf(H.rate, 0) + " " + T("perh") + " × 80 % → " + mio(r.ss) + " " + T("s4.unity");
    var rows = [
      [T("fiche.line"), line],
      [T("fiche.who"), u.actor],
      [T("fiche.now"), u.current_pain],
      [T("fiche.agent"), "<ul>" + (u.agent_actions || []).map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul>"],
      [T("fiche.human"), u.human_in_the_loop],
      [T("fiche.data"), T("fiche.dataV")],
      [T("fiche.feas"), u.integration],
      [T("fiche.val"), val],
      [T("fiche.risk"), riskName(m.risk) + ". " + T("fiche.auto")],
      [T("fiche.kpi"), u.kpis]
    ];
    document.getElementById("ficheBody").innerHTML = rows.map(function (row, i) {
      var body = i === 3 ? row[1] : "<p>" + esc(row[1]) + "</p>";
      return '<div class="row"><b>' + esc(row[0]) + '</b><div>' + body + '</div></div>';
    }).join("");
  }
  function matrix(R) {
    var scores = R.scores;
    function x(v) { return 10 + (v - 1) / 4 * 80; }
    function y(v) { return 90 - (v - 1) / 4 * 80; }
    var dots = scores.map(function (s) {
      var pri = FEAT.indexOf(s.id) >= 0 && (s.id === "UC-01" || s.id === "UC-02" || s.id === "UC-03");
      return '<circle cx="' + x(s.feas_adj).toFixed(1) + '" cy="' + y(s.impact).toFixed(1) + '" r="' + (pri ? 3.2 : 2.2) +
        '" fill="' + (pri ? "#F2A900" : "#003D4C") + '" data-id="' + s.id + '"><title>' + esc(s.id + " " + (ucText(s.id) || {}).name) + '</title></circle>';
    }).join("");
    var lx = x(3), ly = y(3);
    document.getElementById("plot").innerHTML =
      '<svg viewBox="0 0 100 100" role="img" aria-label="' + esc(T("s3.h")) + '">' +
      '<rect x="8" y="8" width="' + (lx - 8) + '" height="' + (ly - 8) + '" fill="#fff6df"/>' +
      '<rect x="' + lx + '" y="8" width="' + (92 - lx) + '" height="' + (ly - 8) + '" fill="#e7f4f6"/>' +
      '<rect x="8" y="' + ly + '" width="' + (lx - 8) + '" height="' + (92 - ly) + '" fill="#f3f5f6"/>' +
      '<rect x="' + lx + '" y="' + ly + '" width="' + (92 - lx) + '" height="' + (92 - ly) + '" fill="#eef6f4"/>' +
      dots + '</svg>';
    document.getElementById("plot").onclick = function (e) {
      var id = e.target.getAttribute && e.target.getAttribute("data-id");
      if (!id) return;
      var s = null;
      scores.forEach(function (x) { if (x.id === id) s = x; });
      var u = ucText(id);
      document.getElementById("hit").textContent = id + " · " + (u ? u.name : "") + " · " + qName(s.quadrant) + " · " + mio(s.gain_mid) + " " + T("s4.unity");
    };
    var ordered = scores.slice().sort(function (a, b) { return a.rank - b.rank; });
    document.getElementById("backlog").innerHTML = ordered.map(function (s) {
      var u = ucText(s.id), m = model(s.id), r = R.rows[s.id + "|1"];
      var formula = m.method === "INDUS"
        ? (nf(m.volume, 0) + " × " + nf(m.adoption[1] * 100, 0) + " % × " + nf(m.x[1], 0) + " CHF")
        : (nf(m.volume, 0) + " × " + nf(m.eligible_share * 100, 0) + " % × " + nf(m.adoption[1] * 100, 0) + " % × " + nf(m.x[1], 0) + " " + T("min"));
      return '<details><summary><span>' + esc(s.id) + " · " + esc(u.name) + '</span><em>' + mio(r.ss) + '</em></summary>' +
        '<p>' + esc(u.current_pain) + '</p><p>' + esc(formula) + " → " + mio(r.ss) + " " + esc(T("s4.unity")) + " · " + esc(qName(s.quadrant)) + " · " + esc(riskName(m.risk)) + '</p></details>';
    }).join("");
  }
  function money(n) { return mio(n) + " " + T("s4.unit"); }
  function moneyY(n) { return mio(n) + " " + T("s4.unity"); }
  function scenarios(R) {
    var views = costView(R);
    var names = [T("s4.low"), T("s4.mid"), T("s4.high")];
    document.getElementById("scen").innerHTML = views.map(function (v, i) {
      var t = v.t;
      var pb = t.payback == null ? T("s4.never") : nf(t.payback, 1) + " " + T("s4.yr");
      var npvCls = t.npv < 0 ? " neg" : "";
      var pbCls = t.payback == null ? " neg" : "";
      var note = "";
      if (t.npv < 0) {
        note = '<p class="note">' + esc(T("s4.neg")
          .replace("{npv}", mio(t.npv))
          .replace("{net}", mio(t.net_ss))
          .replace("{th}", mio(v.threshold))
          .replace("{ss}", mio(t.ss))) + "</p>";
      }
      function ln(label, val, cls) {
        return '<div class="ln"><dt>' + esc(label) + '</dt><dd class="' + (cls || "") + '">' + esc(val) + "</dd></div>";
      }
      return '<article class="' + (i === 1 ? "work" : "") + '">' +
        (i === 1 ? '<span class="tag">' + esc(T("s4.work")) + "</span>" : "") +
        "<h3>" + esc(names[i]) + "</h3><dl>" +
        ln(T("s4.g"), moneyY(t.ss)) +
        ln(T("s4.o"), money(t.onetime_all)) +
        ln(T("s4.y"), moneyY(t.recurring_ss)) +
        ln(T("s4.c5"), money(t.cost5)) +
        ln(T("s4.pb"), pb, pbCls) +
        ln(T("s4.npv"), money(t.npv), npvCls) +
        ln(T("s4.th"), moneyY(v.threshold)) +
        "</dl>" + note + "</article>";
    }).join("");
    var mid = R.scen[1];
    document.getElementById("midline").textContent = T("s4.midline")
      .replace("{gain}", mio(mid.ss)).replace("{fte}", nf(mid.fte, 0)).replace("{npv}", mio(mid.npv));
    var ids = ["poc", "int", "host", "mod", "ops", "gov"];
    document.getElementById("postes").innerHTML = ids.map(function (id, idx) {
      var cells = views.map(function (v, s) {
        var p = v.postes[idx];
        var bits = [];
        if (p.once) bits.push(T("s4.once") + " " + mio(p.once));
        if (p.year) bits.push(T("s4.per") + " " + mio(p.year));
        if (!bits.length) bits.push("–");
        return "<div><span>" + esc(names[s]) + "</span><b>" + esc(bits.join(" · ")) + "</b></div>";
      }).join("");
      return '<article class="poste"><h3>' + esc(T("s4." + id)) + '</h3><div class="tri">' + cells + "</div></article>";
    }).join("");
  }
  function processes() {
    var fam = { ASS: T("grp.a"), ENT: T("grp.e"), GES: T("grp.g"), PIL: T("grp.p") };
    var html = "", last = "";
    (D.processes || []).forEach(function (raw) {
      var p = procText(raw);
      var key = p.id.slice(0, 3);
      if (key !== last) { html += '<p class="fam">' + esc(fam[key] || key) + "</p>"; last = key; }
      var steps = (p.steps || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
      html += "<details><summary>" + esc(p.id) + " · " + esc(p.name) + "</summary><ol>" + steps + "</ol></details>";
    });
    document.getElementById("procs").innerHTML = html;
  }
  function axes() {
    var L = (D.scoring.labels && D.scoring.labels[lang]) || D.scoring.labels.fr;
    var ids = ["I1", "I2", "I3", "I4", "I5", "F1", "F2", "F3", "F4", "F5"];
    document.getElementById("axes").innerHTML = ids.map(function (id) {
      return "<li><b>" + esc(L["ax_" + id]) + "</b><span>" + esc(L["ax_" + id + "_what"]) + "</span></li>";
    }).join("");
  }
  function paint() {
    apply();
    var R = compute();
    cards();
    fiche(R);
    matrix(R);
    scenarios(R);
    processes();
    axes();
    document.getElementById("rateOut").textContent = nf(H.rate, 0) + " CHF";
    document.getElementById("adoptOut").textContent = nf(H.am, 0) + " %";
  }
  function show(n, focusIt) {
    step = n;
    document.querySelectorAll(".step").forEach(function (s) {
      s.hidden = Number(s.getAttribute("data-n")) !== n;
    });
    document.querySelectorAll(".rail button").forEach(function (b) {
      var on = Number(b.getAttribute("data-go")) === n;
      b.classList.toggle("on", on);
      if (on) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    document.getElementById("meter").style.width = (n / 6 * 100) + "%";
    document.getElementById("prev").hidden = n === 1;
    document.getElementById("next").hidden = n === 6;
    var pager = document.getElementById("pager");
    var host = document.querySelector('.step[data-n="' + n + '"]');
    if (n === 6) host.insertBefore(pager, document.getElementById("annexe"));
    else host.appendChild(pager);
    if (location.hash !== "#" + n) history.replaceState(null, "", "#" + n);
    if (focusIt) {
      var h = document.querySelector('.step[data-n="' + n + '"] h1');
      if (h) { h.tabIndex = -1; h.focus(); }
      window.scrollTo(0, 0);
    }
  }
  document.querySelectorAll(".langs button").forEach(function (b) {
    b.addEventListener("click", function () { lang = b.getAttribute("data-l"); paint(); });
  });
  document.querySelectorAll(".rail button").forEach(function (b) {
    b.addEventListener("click", function () { show(Number(b.getAttribute("data-go")), true); });
  });
  document.getElementById("next").addEventListener("click", function () { show(Math.min(6, step + 1), true); });
  document.getElementById("prev").addEventListener("click", function () { show(Math.max(1, step - 1), true); });
  document.getElementById("toAnnex").addEventListener("click", function (e) {
    e.preventDefault();
    show(6, false);
    document.getElementById("annexe").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.getElementById("rate").addEventListener("input", function (e) {
    H.rate = Number(e.target.value); paint();
  });
  document.getElementById("adopt").addEventListener("input", function (e) {
    H.am = Number(e.target.value); paint();
  });
  var fromHash = Number((location.hash || "").slice(1));
  paint();
  show(fromHash >= 1 && fromHash <= 6 ? fromHash : 1, false);
})();

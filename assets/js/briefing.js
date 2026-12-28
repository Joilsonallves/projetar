/**
 * PROJETAR — Briefing inteligente
 * Formulário em etapas, com rascunho salvo no navegador, resumo ao vivo e envio
 * pelo Netlify Forms. O sucesso só aparece quando o servidor responde OK.
 */
(function () {
  "use strict";

  var B = window.BRIEFING;
  var cfg = window.PROJETAR_CONFIG || {};
  var app = document.getElementById("bf-app");
  var aside = document.getElementById("bf-aside");
  if (!B || !app) return;

  var KEY = "projetar-briefing-v2";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var st = { d: {}, i: -1, max: -1 };
  var voltarRevisao = false;
  var rascunho = null; // rascunho encontrado ao abrir a página

  /* ---------- utilidades ---------- */
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var ico = function (id, cls) { return '<svg class="icon' + (cls ? " " + cls : "") + '" aria-hidden="true" focusable="false"><use href="#' + id + '"/></svg>'; };
  var lista = function (v) { return v == null || v === "" ? [] : [].concat(v); };
  var valor = function (k) { return lista(st.d[k]).join(", ").trim(); };
  var optLabel = function (o) { return Array.isArray(o) ? o[0] : o; };
  var digits = function (s) { return String(s).replace(/\D/g, ""); };

  function salvar() {
    try {
      if (Object.keys(st.d).length) localStorage.setItem(KEY, JSON.stringify({ d: st.d, i: st.i, max: st.max, t: Date.now() }));
      else localStorage.removeItem(KEY);
    } catch (e) { /* armazenamento indisponível: segue sem rascunho */ }
  }
  function carregar() {
    try {
      var r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.d && Object.keys(r.d).length) rascunho = r;
    } catch (e) { rascunho = null; }
  }
  function limparRascunho() { try { localStorage.removeItem(KEY); } catch (e) {} }

  /* ---------- modelo das etapas ---------- */
  function servicosEscolhidos() {
    var sel = lista(st.d["Serviços"]);
    return B.servicos.filter(function (s) { return sel.indexOf(s.nome) > -1; });
  }
  function chave(et, c) { return et.prefixo ? et.prefixo + ": " + c.l : c.l; }

  function etapas() {
    var out = [
      { nome: "Sobre você", sub: "Para sabermos com quem estamos falando.", campos: B.voce },
      { nome: "Seu negócio", sub: "Quanto melhor entendemos a sua empresa, mais certeira é a solução.", campos: B.negocio },
      { nome: "Serviços", sub: "Escolha tudo o que faz sentido. Você pode marcar mais de um.", campos: [{ l: "Serviços", t: "svc", r: 1 }] }
    ];
    servicosEscolhidos().forEach(function (s) {
      out.push({ nome: s.nome, sub: "Perguntas específicas sobre " + s.nome.toLowerCase() + ".", campos: s.perguntas, prefixo: s.nome, icone: s.icone });
    });
    out.push({ nome: "Estilo visual", sub: "Como você imagina a cara do projeto? Pode ser só uma ideia.", campos: B.estilo });
    out.push({ nome: "Investimento e prazo", sub: "Para alinharmos expectativas desde o início.", campos: B.invest });
    out.push({ nome: "Para terminar", sub: "Último passo antes da revisão.", campos: B.final });
    return out;
  }

  function progresso() {
    var total = 0, feitos = 0;
    etapas().forEach(function (et) {
      et.campos.forEach(function (c) { total++; if (valor(chave(et, c))) feitos++; });
    });
    return total ? Math.round((feitos / total) * 100) : 0;
  }

  /* ---------- resumo em texto (para envio, cópia e arquivo) ---------- */
  function blocos() {
    return etapas().map(function (et, n) {
      var linhas = et.campos.map(function (c) {
        var v = valor(chave(et, c));
        return v ? { l: c.l, v: v } : null;
      }).filter(Boolean);
      return { n: n, titulo: et.nome, linhas: linhas };
    }).filter(function (b) { return b.linhas.length; });
  }
  function texto() {
    var data = new Date().toLocaleDateString("pt-BR");
    return "BRIEFING PROJETAR · " + data + "\n\n" + blocos().map(function (b) {
      return b.titulo.toUpperCase() + "\n" + b.linhas.map(function (x) { return x.l + ": " + x.v; }).join("\n");
    }).join("\n\n");
  }

  /* ---------- renderização ---------- */
  function topo(es) {
    var total = es.length + 1; // + revisão
    var atual = st.i;
    var pct = Math.round((Math.min(atual, es.length) / total) * 100);
    var nomes = es.map(function (e) { return e.nome; }).concat(["Revisão"]);
    var passos = nomes.map(function (nome, n) {
      var estado = n === atual ? "is-current" : (n < atual ? "is-done" : "");
      var pode = n <= st.max && n !== atual;
      var conteudo = '<span class="bf-step__n">' + (n < atual ? ico("i-check") : n + 1) + '</span><span class="bf-step__t">' + esc(nome) + "</span>";
      return '<li class="bf-step ' + estado + '"' + (n === atual ? ' aria-current="step"' : "") + ">" +
        (pode ? '<button type="button" data-ir="' + n + '">' + conteudo + "</button>" : '<span class="bf-step__in">' + conteudo + "</span>") + "</li>";
    }).join("");
    return '<p class="bf-count">Etapa <strong>' + (atual + 1) + "</strong> de " + total + " · " + esc(nomes[atual]) + "</p>" +
      '<div class="bf-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="Progresso do briefing"><span style="width:' + pct + '%"></span></div>' +
      '<ol class="bf-steps">' + passos + "</ol>";
  }

  function campo(c, k, idx) {
    var id = "bf-f" + idx, rot = esc(c.l) + (c.r ? ' <span class="req" aria-hidden="true">*</span>' : "");
    var dica = c.h ? '<p class="bf-hint" id="' + id + '-h">' + esc(c.h) + "</p>" : "";
    var v = st.d[k], desc = c.h ? ' aria-describedby="' + id + '-h"' : "";
    var larga = c.w ? c.w === "full" : !(c.t === "t" || c.t === "e" || c.t === "f");
    var cls = "bf-field" + (larga ? " bf-field--full" : "");
    var wrap = function (inner) { return '<div class="' + cls + '" data-key="' + esc(k) + '">' + inner + '<p class="bf-field__err" hidden></p></div>'; };

    if (c.t === "svc") {
      var sel = lista(v);
      return wrap('<fieldset><legend class="bf-legend">' + rot + '</legend><div class="bf-svcs">' + B.servicos.map(function (s) {
        return '<label class="bf-svc"><input type="checkbox" name="' + esc(k) + '" value="' + esc(s.nome) + '"' + (sel.indexOf(s.nome) > -1 ? " checked" : "") + ">" +
          '<span class="bf-svc__card"><span class="bf-svc__ico">' + ico(s.icone) + '</span><span class="bf-svc__txt"><strong>' + esc(s.nome) + "</strong><small>" + esc(s.desc) + '</small></span><span class="bf-svc__tick">' + ico("i-check") + "</span></span></label>";
      }).join("") + "</div></fieldset>");
    }
    if (c.t === "m" || c.t === "s") {
      var tipo = c.t === "m" ? "checkbox" : "radio", marcados = lista(v);
      return wrap('<fieldset' + desc + '><legend class="bf-legend">' + rot + "</legend>" + dica + '<div class="bf-chips">' + c.o.map(function (o) {
        var lab = optLabel(o), cor = Array.isArray(o) ? '<i class="bf-dot" style="--c:' + esc(o[1]) + '"></i>' : "", on = marcados.indexOf(lab) > -1;
        return '<label class="bf-chip"><input type="' + tipo + '" name="' + esc(k) + '" value="' + esc(lab) + '"' + (on ? " checked" : "") + (tipo === "radio" && on ? ' data-was="1"' : "") + ">" +
          "<span>" + cor + esc(lab) + "</span></label>";
      }).join("") + "</div></fieldset>");
    }
    if (c.t === "a") {
      return wrap('<label for="' + id + '">' + rot + "</label>" + dica + '<textarea id="' + id + '" name="' + esc(k) + '"' + desc + ' rows="4">' + esc(v || "") + "</textarea>");
    }
    var tipoIn = { e: "email", f: "tel" }[c.t] || "text";
    var auto = { e: "email", f: "tel" }[c.t] || "off";
    return wrap('<label for="' + id + '">' + rot + "</label>" + dica + '<input id="' + id + '" type="' + tipoIn + '" name="' + esc(k) + '" value="' + esc(v || "") + '" autocomplete="' + auto + '"' + (c.t === "f" ? ' inputmode="tel" placeholder="(71) 99999-9999"' : "") + (c.t === "e" ? ' placeholder="voce@empresa.com.br"' : "") + desc + ">");
  }

  function intro() {
    var retomar = "";
    if (rascunho) {
      var min = Math.max(1, Math.round((Date.now() - (rascunho.t || Date.now())) / 60000));
      var quando = min < 60 ? "há " + min + " min" : (min < 1440 ? "há " + Math.round(min / 60) + " h" : "há " + Math.round(min / 1440) + " dia(s)");
      retomar = '<div class="bf-resume" role="status"><span class="bf-resume__ico">' + ico("i-save") + '</span><p><strong>Encontramos um rascunho seu neste aparelho</strong><br><small>Salvo ' + quando + ". Quer continuar de onde parou?</small></p>" +
        '<div class="bf-resume__act"><button type="button" class="btn btn--primary btn--sm" data-acao="retomar">Continuar</button><button type="button" class="btn btn--ghost btn--sm" data-acao="reiniciar">Começar de novo</button></div></div>';
    }
    var pilares = [["i-trending", "Estratégia", "Entendemos o seu negócio e os seus objetivos."], ["i-pen", "Design", "Criamos experiências visuais com propósito."], ["i-layout", "Tecnologia", "Desenvolvemos soluções rápidas e prontas para crescer."]];
    return retomar + '<h2 class="bf-title" tabindex="-1">Sua ideia merece um projeto bem planejado.</h2>' +
      '<p class="bf-sub">Em poucos minutos você conta o que deseja construir e a PROJETAR chega à conversa já sabendo o essencial. Sem compromisso de contratação.</p>' +
      '<ul class="bf-pilares">' + pilares.map(function (p) {
        return "<li>" + '<span class="bf-pilar__ico">' + ico(p[0]) + "</span><strong>" + p[1] + "</strong><small>" + p[2] + "</small></li>";
      }).join("") + "</ul>" +
      '<ul class="bf-facts"><li>' + ico("i-clock") + "Leva cerca de 5 minutos</li><li>" + ico("i-save") + "Salvo automaticamente no seu navegador</li><li>" + ico("i-shield") + "Seus dados são usados só para o seu atendimento</li></ul>" +
      '<div class="bf-nav bf-nav--solo"><button type="button" class="btn btn--primary btn--lg" data-ir="0">Começar meu briefing ' + ico("i-arrow-right") + "</button></div>";
  }

  function etapaHtml(es) {
    var et = es[st.i];
    return '<div id="bf-top" class="bf-top">' + topo(es) + "</div>" +
      '<h2 class="bf-title" tabindex="-1">' + esc(et.nome) + "</h2><p class=\"bf-sub\">" + esc(et.sub) + "</p>" +
      '<form class="bf-form" novalidate><div class="bf-fields">' + et.campos.map(function (c, n) { return campo(c, chave(et, c), st.i + "-" + n); }).join("") + "</div>" +
      '<p class="bf-erro" role="alert"></p>' +
      '<div class="bf-nav"><button type="button" class="btn btn--ghost" data-ir="' + (st.i - 1) + '">Voltar</button><button type="submit" class="btn btn--primary">Continuar ' + ico("i-arrow-right") + "</button></div></form>";
  }

  function revisao(es) {
    var cartoes = blocos().map(function (b) {
      return '<section class="bf-sec"><div class="bf-sec__head"><h3>' + esc(b.titulo) + '</h3><button type="button" class="bf-link" data-editar="' + b.n + '">' + ico("i-pen") + " Editar</button></div><dl>" +
        b.linhas.map(function (x) { return "<div><dt>" + esc(x.l) + "</dt><dd>" + esc(x.v) + "</dd></div>"; }).join("") + "</dl></section>";
    }).join("");
    var extras = "";
    if (digits((cfg.whatsapp && cfg.whatsapp.number) || "").length >= 10) extras += '<button type="button" class="btn btn--ghost" data-acao="zap">' + ico("i-message") + " Enviar pelo WhatsApp</button>";
    if (cfg.email) extras += '<button type="button" class="btn btn--ghost" data-acao="email">' + ico("i-mail") + " Enviar por e-mail</button>";
    return '<div id="bf-top" class="bf-top">' + topo(es) + "</div>" +
      '<h2 class="bf-title" tabindex="-1">Revise seu briefing</h2><p class="bf-sub">Confira as informações. Você pode editar qualquer bloco antes de enviar.</p>' + cartoes +
      '<label class="check bf-consent"><input type="checkbox" id="bf-ok"><span class="check__box" aria-hidden="true"></span><span>Autorizo a PROJETAR a usar estes dados para entrar em contato e preparar o meu atendimento, conforme a <a href="../privacidade.html">Política de privacidade</a>.</span></label>' +
      '<div id="bf-status" class="form__status" role="status" tabindex="-1"></div>' +
      '<div class="bf-send"><button type="button" class="btn btn--primary btn--lg" data-acao="enviar"><span class="btn__spinner" aria-hidden="true"></span><span class="btn__label">Enviar briefing</span> ' + ico("i-send") + "</button></div>" +
      '<div class="bf-alt"><p>Outras formas de enviar ou guardar:</p><div>' + extras +
      '<button type="button" class="btn btn--ghost" data-acao="baixar">' + ico("i-download") + ' Baixar documento</button><button type="button" class="btn btn--ghost" data-acao="copiar">' + ico("i-copy") + " Copiar texto</button></div></div>" +
      '<div class="bf-nav"><button type="button" class="btn btn--ghost" data-ir="' + (es.length - 1) + '">Voltar</button></div>';
  }

  function sucesso() {
    var nome = valor("Nome completo").split(" ")[0] || "";
    return '<div class="bf-ok"><span class="bf-ok__ring">' + ico("i-check") + "</span><h2 class=\"bf-title\" tabindex=\"-1\">Briefing enviado" + (nome ? ", " + esc(nome) : "") + "!</h2>" +
      '<p class="bf-sub">Recebemos as suas respostas. Obrigado por dedicar este tempo: é com elas que a conversa começa no ponto certo.</p>' +
      '<ol class="bf-next"><li><strong>Leitura atenta</strong><span>Nossa equipe lê cada resposta com cuidado.</span></li><li><strong>Contato</strong><span>Falamos com você pelo WhatsApp ou e-mail que informou.</span></li><li><strong>Proposta sob medida</strong><span>Conversamos sobre escopo, prazo e investimento do seu projeto.</span></li></ol>' +
      '<div class="bf-nav bf-nav--solo"><button type="button" class="btn btn--ghost" data-acao="baixar">' + ico("i-download") + ' Baixar uma cópia</button><a class="btn btn--primary" href="../">Voltar ao site ' + ico("i-arrow-right") + "</a></div></div>";
  }

  function desenhar(foco) {
    var es = etapas();
    document.body.classList.toggle("bf-started", st.i >= 0);
    if (st.i < 0) app.innerHTML = intro();
    else if (st.i > es.length) app.innerHTML = sucesso();
    else if (st.i === es.length) app.innerHTML = revisao(es);
    else app.innerHTML = etapaHtml(es);
    atualizarLateral();
    if (foco) {
      var cabecalho = app.querySelector(".bf-title");
      var alvo = document.getElementById("bf-card") || app;
      alvo.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (cabecalho) cabecalho.focus({ preventScroll: true });
    }
  }

  function ir(n, foco) {
    st.i = n;
    st.max = Math.max(st.max, n);
    salvar();
    desenhar(foco !== false);
  }

  /* ---------- painel lateral: briefing em tempo real ---------- */
  var agendado = false;
  function atualizarLateral() {
    if (agendado) return;
    agendado = true;
    window.requestAnimationFrame(function () { agendado = false; pintarLateral(); });
  }
  function pintarLateral() {
    if (!aside) return;
    var p = progresso(), c = 2 * Math.PI * 34;
    var linha = function (rot, conteudo) {
      return "<li><span>" + rot + "</span>" + (conteudo ? "<strong>" + conteudo + "</strong>" : '<em>Ainda não informado</em>') + "</li>";
    };
    var nome = valor("Nome completo"), emp = valor("Nome da empresa");
    var servicos = lista(st.d["Serviços"]).map(function (s) { return '<b class="bf-tag">' + esc(s) + "</b>"; }).join("");
    var estilo = lista(st.d["Que estilo combina com a sua empresa?"]).map(esc).join(", ");
    aside.innerHTML = '<p class="eyebrow">Seu briefing em tempo real</p>' +
      '<div class="bf-ring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" class="bf-ring__bg"/><circle cx="40" cy="40" r="34" class="bf-ring__fg" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - p / 100)).toFixed(1) + '"/></svg><span><strong>' + p + '%</strong><small>preenchido</small></span></div>' +
      '<ul class="bf-live">' +
      linha("Contato", esc(nome) + (emp ? " · " + esc(emp) : "") || "") +
      "<li><span>Serviços</span>" + (servicos ? '<div class="bf-tags">' + servicos + "</div>" : "<em>Ainda não informado</em>") + "</li>" +
      linha("Estilo", estilo) +
      linha("Orçamento", esc(valor("Qual é o orçamento estimado?"))) +
      linha("Prazo", esc(valor("Qual é o prazo desejado?"))) + "</ul>" +
      '<p class="bf-live__note">' + ico("i-shield") + " O rascunho fica salvo apenas neste navegador e só é enviado quando você decidir." +
      (Object.keys(st.d).length ? ' <button type="button" class="bf-link" data-acao="limpar">Limpar rascunho</button>' : "") + "</p>";
  }

  /* ---------- eventos ---------- */
  function mascaraTelefone(el) {
    var d = digits(el.value);
    if (d.length > 11 && d.indexOf("55") === 0) d = d.slice(2);
    d = d.slice(0, 11);
    var out = d;
    if (d.length > 6) out = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length === 11 ? 7 : 6) + "-" + d.slice(d.length === 11 ? 7 : 6);
    else if (d.length > 2) out = "(" + d.slice(0, 2) + ") " + d.slice(2);
    else if (d.length) out = "(" + d;
    el.value = out;
  }

  app.addEventListener("input", function (ev) {
    var el = ev.target;
    if (!el.name || el.type === "radio" || el.type === "checkbox") return;
    if (el.type === "tel") mascaraTelefone(el);
    st.d[el.name] = el.value;
    if (!el.value) delete st.d[el.name];
    var campoEl = el.closest(".bf-field");
    if (campoEl && campoEl.classList.contains("is-invalid")) { limparCampo(campoEl); el.removeAttribute("aria-invalid"); }
    salvar(); atualizarLateral();
  });

  app.addEventListener("change", function (ev) {
    var el = ev.target;
    if (el.type !== "checkbox" || !el.name || el.id === "bf-ok") return;
    var marcados = Array.prototype.filter.call(app.querySelectorAll('input[type="checkbox"]'), function (x) { return x.name === el.name && x.checked; }).map(function (x) { return x.value; });
    if (marcados.length) st.d[el.name] = marcados; else delete st.d[el.name];
    if (el.name === "Serviços") { var t = document.getElementById("bf-top"); if (t) t.innerHTML = topo(etapas()); }
    limparCampo(el.closest(".bf-field"));
    salvar(); atualizarLateral();
  });

  /* Escolha única: um segundo clique no mesmo item desmarca */
  app.addEventListener("click", function (ev) {
    var el = ev.target;
    if (!(el.tagName === "INPUT" && el.type === "radio")) return;
    var grupo = Array.prototype.filter.call(app.querySelectorAll('input[type="radio"]'), function (x) { return x.name === el.name; });
    if (el.dataset.was === "1") { el.checked = false; el.dataset.was = ""; delete st.d[el.name]; }
    else { grupo.forEach(function (x) { x.dataset.was = ""; }); el.dataset.was = "1"; st.d[el.name] = el.value; }
    limparCampo(el.closest(".bf-field"));
    salvar(); atualizarLateral();
  });

  function limparCampo(f) {
    if (!f) return;
    f.classList.remove("is-invalid");
    var m = f.querySelector(".bf-field__err"); if (m) { m.hidden = true; m.textContent = ""; }
    var box = app.querySelector(".bf-erro");
    if (box && !app.querySelector(".bf-field.is-invalid")) box.textContent = "";
  }

  function validar(et) {
    var erros = [];
    et.campos.forEach(function (c) {
      var k = chave(et, c), v = valor(k), msg = "";
      if (c.r && !v) msg = c.t === "svc" ? "Escolha pelo menos um serviço." : "Preencha este campo.";
      else if (v && c.t === "e" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = "Informe um e-mail válido.";
      else if (v && c.t === "f") { var d = digits(v); if (d.length > 11 && d.indexOf("55") === 0) d = d.slice(2); if (d.length < 10 || d.length > 11) msg = "Informe um WhatsApp válido, com DDD."; }
      if (msg) erros.push({ k: k, l: c.l, msg: msg });
    });
    return erros;
  }

  app.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var es = etapas(), et = es[st.i];
    if (!et) return;
    var erros = validar(et);
    Array.prototype.forEach.call(app.querySelectorAll(".bf-field"), function (f) {
      var e = erros.filter(function (x) { return x.k === f.dataset.key; })[0];
      f.classList.toggle("is-invalid", !!e);
      var m = f.querySelector(".bf-field__err");
      if (m) { m.hidden = !e; m.textContent = e ? e.msg : ""; }
      var ctrl = f.querySelector("input, textarea");
      if (ctrl && !(ctrl.type === "checkbox" || ctrl.type === "radio")) { if (e) ctrl.setAttribute("aria-invalid", "true"); else ctrl.removeAttribute("aria-invalid"); }
    });
    var box = app.querySelector(".bf-erro");
    if (erros.length) {
      box.textContent = "Quase lá! Confira: " + erros.map(function (x) { return x.l; }).join(", ") + ".";
      var primeiro = app.querySelector(".bf-field.is-invalid");
      if (primeiro) { primeiro.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); var c = primeiro.querySelector("input, textarea"); if (c) c.focus({ preventScroll: true }); }
      return;
    }
    var fim = voltarRevisao; voltarRevisao = false;
    ir(fim && et.nome !== "Serviços" ? etapas().length : st.i + 1);
  });

  function status(tipo, titulo, msg, extras) {
    var box = document.getElementById("bf-status");
    if (!box) return;
    box.className = "form__status is-" + tipo;
    box.textContent = "";
    var s = document.createElement("strong"); s.textContent = titulo; box.appendChild(s);
    box.appendChild(document.createTextNode(msg));
    (extras || []).forEach(function (n) { box.appendChild(n); });
    box.focus();
  }

  function canaisAlternativos() {
    var nodes = [], num = digits((cfg.whatsapp && cfg.whatsapp.number) || "");
    nodes.push(document.createTextNode(" Você pode baixar ou copiar o briefing abaixo"));
    if (num.length >= 10) {
      nodes.push(document.createTextNode(" e enviar pelo "));
      var a = document.createElement("a"); a.textContent = "WhatsApp"; a.href = "https://wa.me/" + num; a.target = "_blank"; a.rel = "noopener"; nodes.push(a);
      nodes.push(document.createTextNode(cfg.email ? " ou para " + cfg.email + "." : "."));
    } else if (cfg.email) nodes.push(document.createTextNode(" e enviar para " + cfg.email + "."));
    else nodes.push(document.createTextNode("."));
    return nodes;
  }

  function enviarNetlify(btn) {
    var p = new URLSearchParams();
    p.set("form-name", "briefing");
    p.set("bot-field", "");
    p.set("nome", valor("Nome completo"));
    p.set("empresa", valor("Nome da empresa"));
    p.set("whatsapp", valor("WhatsApp"));
    p.set("email", valor("E-mail"));
    p.set("cidade", valor("Cidade e estado"));
    p.set("servicos", valor("Serviços"));
    p.set("orcamento", valor("Qual é o orçamento estimado?"));
    p.set("prazo", valor("Qual é o prazo desejado?"));
    p.set("resumo", texto());
    p.set("consentimento", "sim");

    btn.classList.add("is-loading"); btn.disabled = true;
    btn.querySelector(".btn__label").textContent = "Enviando…";
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = ctrl ? window.setTimeout(function () { ctrl.abort(); }, 20000) : null;

    fetch((cfg.form && cfg.form.endpoint) || "/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: p.toString(),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      limparRascunho();
      var guardado = texto();
      st.sentText = guardado;
      st.i = etapas().length + 1;
      desenhar(true);
    }).catch(function () {
      status("error", "Não foi possível enviar agora.", " Seus dados continuam salvos neste aparelho. Tente novamente em instantes.", canaisAlternativos());
    }).then(function () {
      if (timer) window.clearTimeout(timer);
      var b = document.querySelector('[data-acao="enviar"]');
      if (b) { b.classList.remove("is-loading"); b.disabled = false; b.querySelector(".btn__label").textContent = "Enviar briefing"; }
    });
  }

  app.addEventListener("click", function (ev) {
    var b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.ir !== undefined) { var n = +b.dataset.ir; if (n >= 0) rascunho = null; return ir(n); }
    if (b.dataset.editar !== undefined) { voltarRevisao = true; return ir(+b.dataset.editar); }
    var acao = b.dataset.acao;
    if (!acao) return;

    if (acao === "retomar") { st.d = rascunho.d; st.max = rascunho.max; rascunho = null; return ir(Math.min(Math.max(0, st.max), etapas().length), true); }
    if (acao === "reiniciar") { st.d = {}; st.i = -1; st.max = -1; rascunho = null; limparRascunho(); return desenhar(false); }

    var conteudo = st.sentText || texto();
    if (acao === "baixar") {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([conteudo], { type: "text/plain;charset=utf-8" }));
      a.download = "briefing-projetar.txt"; document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      return;
    }
    if (acao === "copiar") {
      var ok = function () { status("success", "Texto copiado.", " Agora é só colar onde quiser."); };
      var falha = function () { status("error", "Não foi possível copiar.", " Use “Baixar documento”."); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(conteudo).then(ok, falha); else falha();
      return;
    }
    // ações de envio exigem autorização
    var consent = document.getElementById("bf-ok");
    if (!consent || !consent.checked) {
      status("error", "Falta a autorização.", " Marque a caixa acima para enviar o briefing.");
      if (consent) consent.focus();
      return;
    }
    if (acao === "enviar") return enviarNetlify(b);
    if (acao === "email") { location.href = "mailto:" + cfg.email + "?subject=" + encodeURIComponent("Briefing PROJETAR") + "&body=" + encodeURIComponent(conteudo); return; }
    if (acao === "zap") {
      var num = digits((cfg.whatsapp && cfg.whatsapp.number) || "");
      window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(conteudo), "_blank", "noopener");
      status("success", "Abrimos o WhatsApp.", " Toque em enviar na conversa para a PROJETAR receber. Se a mensagem vier cortada, use “Copiar texto” e cole.");
    }
  });

  if (aside) aside.addEventListener("click", function (ev) {
    var b = ev.target.closest('[data-acao="limpar"]');
    if (!b) return;
    st.d = {}; st.i = -1; st.max = -1; rascunho = null; limparRascunho(); desenhar(true);
  });

  /* ---------- início ---------- */
  carregar();
  var qs = new URLSearchParams(window.location.search).get("servico");
  if (qs) {
    var alvo = B.servicos.filter(function (s) { return s.id === qs || s.nome.toLowerCase() === qs.toLowerCase(); })[0];
    if (alvo && !(rascunho && lista(rascunho.d["Serviços"]).length)) {
      var base = rascunho ? rascunho.d : st.d;
      base["Serviços"] = [alvo.nome];
      if (rascunho) rascunho = { d: base, i: rascunho.i, max: rascunho.max, t: rascunho.t }; else st.d = base;
    }
  }
  desenhar(false);
})();

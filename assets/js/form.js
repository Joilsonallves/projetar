/**
 * PROJETAR — form.js
 * Validação, feedback visual e envio via Netlify Forms.
 * O sucesso só é exibido quando o servidor responde OK — nunca é simulado.
 */
(function () {
  "use strict";

  var cfg = window.PROJETAR_CONFIG || {};
  var form = document.getElementById("contact-form");
  if (!form) return;

  var statusBox = document.getElementById("form-status");
  var submitBtn = form.querySelector('button[type="submit"]');

  /* Pré-seleciona o serviço ao clicar em "Solicitar orçamento" / "Quero algo assim" */
  Array.prototype.forEach.call(document.querySelectorAll("[data-service]"), function (a) {
    a.addEventListener("click", function () {
      var sel = form.elements.servico;
      if (sel) { sel.value = a.getAttribute("data-service"); validateField(sel, true); }
    });
  });

  /* ---------- Regras ---------- */
  function phoneDigits(v) {
    var d = String(v).replace(/\D/g, "");
    if (d.length > 11 && d.indexOf("55") === 0) d = d.slice(2);
    return d;
  }
  var rules = {
    nome: function (v) { return v.trim().length >= 2 ? "" : "Informe seu nome."; },
    whatsapp: function (v) {
      var d = phoneDigits(v);
      return d.length === 10 || d.length === 11 ? "" : "Informe um WhatsApp válido, com DDD.";
    },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Informe um e-mail válido."; },
    servico: function (v) { return v ? "" : "Selecione o serviço desejado."; },
    descricao: function (v) { return v.trim().length >= 20 ? "" : "Conte um pouco mais sobre o projeto (mínimo de 20 caracteres)."; },
    consentimento: function (v, el) { return el.checked ? "" : "Para enviar, é preciso concordar com o uso dos dados."; }
  };

  function validateField(el, silentEmpty) {
    var rule = rules[el.name];
    if (!rule) return true;
    var msg = rule(el.value, el);
    var field = el.closest(".field");
    var err = document.getElementById(el.getAttribute("aria-describedby"));
    var touchedEmpty = silentEmpty && !el.value && el.type !== "checkbox";
    var invalid = !!msg && !touchedEmpty;
    field.classList.toggle("is-invalid", invalid);
    field.classList.toggle("is-valid", !msg && (el.type === "checkbox" ? false : !!el.value));
    if (invalid) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
    if (err) { err.hidden = !invalid; err.textContent = invalid ? msg : ""; }
    return !msg;
  }

  var fields = Array.prototype.slice.call(form.elements).filter(function (el) { return rules[el.name]; });

  fields.forEach(function (el) {
    el.addEventListener("blur", function () { validateField(el, false); });
    var ev = el.tagName === "SELECT" || el.type === "checkbox" ? "change" : "input";
    el.addEventListener(ev, function () {
      var field = el.closest(".field");
      if (field.classList.contains("is-invalid") || el.tagName === "SELECT" || el.type === "checkbox") validateField(el, false);
    });
  });

  /* Máscara do WhatsApp: (71) 98888-7777 */
  var wa = form.elements.whatsapp;
  if (wa) {
    wa.addEventListener("input", function () {
      var d = phoneDigits(wa.value).slice(0, 11), out = d;
      if (d.length > 6) out = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length === 11 ? 7 : 6) + "-" + d.slice(d.length === 11 ? 7 : 6);
      else if (d.length > 2) out = "(" + d.slice(0, 2) + ") " + d.slice(2);
      else if (d.length) out = "(" + d;
      wa.value = out;
    });
  }

  /* ---------- Feedback ---------- */
  function link(text, href) {
    var a = document.createElement("a");
    a.textContent = text; a.href = href; a.target = "_blank"; a.rel = "noopener";
    return a;
  }
  function showStatus(type, title, text, extras) {
    statusBox.className = "form__status is-" + type;
    statusBox.textContent = "";
    var s = document.createElement("strong"); s.textContent = title;
    statusBox.appendChild(s);
    statusBox.appendChild(document.createTextNode(text));
    (extras || []).forEach(function (n) { statusBox.appendChild(n); });
    statusBox.focus();
  }
  function clearStatus() { statusBox.className = "form__status"; statusBox.textContent = ""; }

  function alternativeChannels() {
    var nodes = [], digits = String((cfg.whatsapp && cfg.whatsapp.number) || "").replace(/\D/g, "");
    if (digits.length >= 10) {
      nodes.push(document.createTextNode(" Se preferir, fale com a gente pelo "));
      nodes.push(link("WhatsApp", "https://wa.me/" + digits + "?text=" + encodeURIComponent((cfg.whatsapp && cfg.whatsapp.message) || "")));
      nodes.push(document.createTextNode(cfg.email ? " ou por e-mail: " + cfg.email + "." : "."));
    } else if (cfg.email) {
      nodes.push(document.createTextNode(" Se preferir, escreva para " + cfg.email + "."));
    }
    return nodes;
  }

  /* ---------- Envio ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearStatus();

    var firstInvalid = null;
    fields.forEach(function (el) { if (!validateField(el, false) && !firstInvalid) firstInvalid = el; });
    if (firstInvalid) {
      firstInvalid.focus();
      showStatus("error", "Revise os campos destacados.", " Alguns dados precisam de ajuste antes do envio.");
      return;
    }
    if (form.elements["bot-field"] && form.elements["bot-field"].value) return; // honeypot

    submitBtn.classList.add("is-loading");
    submitBtn.disabled = true;
    submitBtn.querySelector(".btn__label").textContent = "Enviando…";

    var body = new URLSearchParams(new FormData(form)).toString();
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = ctrl ? window.setTimeout(function () { ctrl.abort(); }, 15000) : null;

    fetch((cfg.form && cfg.form.endpoint) || "/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body,
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      form.reset();
      fields.forEach(function (el) {
        var f = el.closest(".field"); f.classList.remove("is-valid", "is-invalid"); el.removeAttribute("aria-invalid");
      });
      showStatus("success", "Mensagem enviada!", " Recebemos o seu contato e vamos retornar para conversar sobre o próximo passo do seu projeto.");
    }).catch(function () {
      showStatus("error", "Não foi possível enviar agora.", " Tente novamente em instantes." , alternativeChannels());
    }).then(function () {
      if (timer) window.clearTimeout(timer);
      submitBtn.classList.remove("is-loading");
      submitBtn.disabled = false;
      submitBtn.querySelector(".btn__label").textContent = "Enviar mensagem";
    });
  });
})();

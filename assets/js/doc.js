/* Páginas internas (privacidade, 404): ano e e-mail a partir de config.js */
(function () {
  "use strict";
  var c = window.PROJETAR_CONFIG || {};
  var email = String(c.email || "").trim();
  document.querySelectorAll("[data-year]").forEach(function (n) { n.textContent = new Date().getFullYear(); });
  document.querySelectorAll("[data-email]").forEach(function (a) {
    if (email) { a.textContent = email; a.href = "mailto:" + email; }
  });
  document.querySelectorAll("[data-email-fallback]").forEach(function (n) { n.hidden = !!email; });
})();

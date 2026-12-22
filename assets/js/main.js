/**
 * PROJETAR — main.js
 * Config → DOM, header, menu mobile, navegação, animações (IntersectionObserver),
 * microinterações dos cards e progresso do processo.
 */
(function () {
  "use strict";

  var cfg = window.PROJETAR_CONFIG || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 1. Dados comerciais (config.js → DOM) ---------- */
  function applyConfig() {
    var wa = cfg.whatsapp || {};
    var digits = String(wa.number || "").replace(/\D/g, "");
    var email = String(cfg.email || "").trim();
    var ig = cfg.instagram || {};
    var li = cfg.linkedin || {};
    var has = { whatsapp: digits.length >= 10, email: !!email, instagram: !!ig.url, linkedin: !!li.url };

    $$("[data-requires]").forEach(function (el) { el.hidden = !has[el.getAttribute("data-requires")]; });

    if (has.whatsapp) {
      var url = "https://wa.me/" + digits + "?text=" + encodeURIComponent(wa.message || "");
      $$("[data-whatsapp]").forEach(function (a) { a.href = url; });
    }
    if (has.email) {
      $$("[data-email]").forEach(function (a) { a.href = "mailto:" + email; });
      $$("[data-email-text]").forEach(function (n) { n.textContent = email; });
    }
    if (has.instagram) {
      $$("[data-instagram]").forEach(function (a) { a.href = ig.url; });
      $$("[data-instagram-text]").forEach(function (n) { n.textContent = ig.handle || ""; });
    }
    if (has.linkedin) { $$("[data-linkedin]").forEach(function (a) { a.href = li.url; }); }
    $$("[data-year]").forEach(function (n) { n.textContent = new Date().getFullYear(); });
  }

  /* ---------- 2. Header e menu mobile ---------- */
  var header = $(".site-header");
  var toggle = $(".menu-toggle");
  var nav = $("#menu");
  var desktopMq = window.matchMedia("(min-width: 900px)");

  function setMenu(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.documentElement.style.overflow = open ? "hidden" : "";
  }
  function menuIsOpen() { return nav && nav.classList.contains("is-open"); }

  if (toggle && nav) {
    toggle.addEventListener("click", function () { setMenu(!menuIsOpen()); });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) {
      if (!menuIsOpen()) return;
      if (e.key === "Escape") { setMenu(false); toggle.focus(); return; }
      if (e.key === "Tab") { // mantém o foco dentro do menu aberto
        var f = $$("a[href], button", header).filter(function (el) { return el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var onMq = function () { if (desktopMq.matches) setMenu(false); };
    if (desktopMq.addEventListener) desktopMq.addEventListener("change", onMq); else desktopMq.addListener(onMq);
  }

  /* ---------- 3. Navegação suave (+ foco acessível no destino) ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function () {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var target = $(id);
      if (!target) return;
      window.setTimeout(function () {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }, reduceMotion ? 0 : 600);
    });
  });

  /* ---------- 4. Animações de entrada (IntersectionObserver) ---------- */
  var revealEls = $$(".reveal");
  function show(el) {
    el.classList.add("is-visible");
    window.setTimeout(function () { el.classList.add("is-done"); }, 1600);
  }
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible", "is-done"); });
  }

  /* ---------- 5. Link ativo no menu ---------- */
  var navLinks = $$(".nav__link");
  var sections = $$("main section[id]");
  if ("IntersectionObserver" in window && navLinks.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = "#" + en.target.id;
        navLinks.forEach(function (l) {
          var on = l.getAttribute("href") === id;
          l.classList.toggle("is-active", on);
          if (on) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 6. Spotlight nos cards ---------- */
  $$(".svc").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------- 7. Scroll: header, progresso do processo, parallax ---------- */
  var steps = $("#steps");
  var ghost = $(".manifesto__ghost");
  var manifesto = $(".manifesto");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var vh = window.innerHeight;
    if (header) header.classList.toggle("is-scrolled", y > 12);

    if (steps) {
      var p = 1;
      if (!reduceMotion) {
        var r = steps.getBoundingClientRect();
        p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.1)));
      }
      steps.style.setProperty("--progress", p.toFixed(3));
    }
    if (ghost && manifesto && !reduceMotion) {
      var m = manifesto.getBoundingClientRect();
      if (m.bottom > 0 && m.top < vh) {
        ghost.style.setProperty("--py", ((m.top + m.height / 2 - vh / 2) * -0.1).toFixed(1) + "px");
      }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  applyConfig();
  onScroll();
})();

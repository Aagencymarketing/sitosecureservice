(function () {
  "use strict";

  var WA_NUMBER = "393396342903";
  var SATURDAYS_TO_SHOW = 4;

  /* ---------- Header: shadow on scroll ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("main-nav");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
    // The announcement bar can push the header down: anchor the panel to its real bottom edge
    if (open) nav.style.top = Math.max(0, header.getBoundingClientRect().bottom) + "px";
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia("(min-width: 1025px)").addEventListener("change", function (mq) {
    if (mq.matches) setMenu(false);
  });

  /* ---------- Upcoming Saturdays (Rome time) ---------- */
  function romeToday() {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());
    var get = function (t) { return Number(parts.find(function (p) { return p.type === t; }).value); };
    // Noon UTC avoids any DST edge when adding days
    return new Date(Date.UTC(get("year"), get("month") - 1, get("day"), 12));
  }
  function upcomingSaturdays(n) {
    var d = romeToday();
    var diff = (6 - d.getUTCDay() + 7) % 7;
    if (diff === 0) diff = 7; // today is Saturday: booking opens from next week
    d.setUTCDate(d.getUTCDate() + diff);
    var list = [];
    for (var i = 0; i < n; i++) {
      list.push(new Date(d.getTime()));
      d.setUTCDate(d.getUTCDate() + 7);
    }
    return list;
  }
  var fmt = new Intl.DateTimeFormat("it-IT", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
  var saturdays = upcomingSaturdays(SATURDAYS_TO_SHOW).map(function (d) { return fmt.format(d); });

  document.querySelectorAll("[data-next-saturday]").forEach(function (el) {
    el.textContent = saturdays[0];
  });
  var satSelect = document.getElementById("f-sat");
  saturdays.forEach(function (label, i) {
    var opt = document.createElement("option");
    opt.value = label;
    opt.textContent = label.charAt(0).toUpperCase() + label.slice(1);
    satSelect.appendChild(opt);
  });

  /* ---------- Booking form → WhatsApp ---------- */
  var form = document.getElementById("prenota");
  var errorBox = form.querySelector(".form-error");
  var F = form.elements;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = F.name.value.trim();
    var zone = F.zone.value.trim();
    var ok = true;
    [["name", name], ["zone", zone]].forEach(function (pair) {
      var input = F[pair[0]];
      var invalid = pair[1].length < 2;
      input.setAttribute("aria-invalid", String(invalid));
      if (invalid) ok = false;
    });
    if (!ok) {
      errorBox.hidden = false;
      (F.name.value.trim().length < 2 ? F.name : F.zone).focus();
      return;
    }
    errorBox.hidden = true;

    var notes = F.notes.value.trim();
    var lines = [
      "Ciao Secure Service 24, vorrei prenotare il *check sicurezza gratuito* del sabato mattina.",
      "",
      "• Nome: " + name,
      "• Zona: " + zone,
      "• Ingresso: " + F.type.value,
      "• Sabato preferito: " + F.saturday.value,
      "• Orario: mattina"
    ];
    if (notes) lines.push("• Note: " + notes);
    lines.push("", "Attendo conferma, grazie!");

    var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
    window.open(url, "_blank", "noopener");
  });
  ["name", "zone"].forEach(function (n) {
    F[n].addEventListener("input", function () {
      if (this.value.trim().length >= 2) this.setAttribute("aria-invalid", "false");
    });
  });

  /* ---------- Clean URL: no #section in the address bar ---------- */
  // The browser still jumps to the section (smooth scroll, header offset, focus);
  // we only drop the fragment from the address afterwards.
  function cleanUrl() {
    if (location.hash && history.replaceState) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    if (a.getAttribute("href") === "#top") {
      // #top is the sticky header, always "in view": the browser would not scroll
      e.preventDefault();
      window.scrollTo({ top: 0 }); // smooth via CSS, instant with reduced motion
      return;
    }
    setTimeout(cleanUrl, 0);
  });
  // Shared links like /#condomini still open on the section, then the address is cleaned
  window.addEventListener("load", cleanUrl);

  /* ---------- Footer year ---------- */
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());
})();

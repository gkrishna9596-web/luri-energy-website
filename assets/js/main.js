// Luri Energy — small, dependency-free site script.
(function () {
  // Update this one value when the official enquiry address is confirmed.
  var ENQUIRY_EMAIL = "contact@luri.energy";

  // Mobile menu
  var header = document.querySelector(".site-header");
  var btn = document.querySelector(".menu-btn");
  if (header && btn) {
    btn.addEventListener("click", function () {
      var open = header.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Close" : "Menu";
    });
  }

  // Header shadow once the page scrolls
  if (header) {
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ---------- Motion (only when <html class="anim"> was set in <head>) ----------
  var root = document.documentElement;
  window.__luriAnim = true;
  if (root.classList.contains("anim") && "IntersectionObserver" in window) {
    var SEL = ".sec-head, .split > *, .row, .item, .flow, .steps li, .deflist > div, .board tbody tr, " +
      ".role, .news-list li, .scale, .cta-block > *, .hero-facts > div, .hero .eyebrow, .hero .lead, " +
      ".hero .cta-row, .page-hero .crumb, .page-hero .lead, .page-hero .jump, .notice, .faq details, " +
      ".contact-card, .tech-head, .grid-2 > .aside-box, .formats li";

    // Headlines: wrap each word so it can rise out of a mask
    document.querySelectorAll(".hero h1, .page-hero h1").forEach(function (h) {
      var words = h.textContent.trim().split(/\s+/);
      h.textContent = "";
      words.forEach(function (w, i) {
        var outer = document.createElement("span"); outer.className = "w";
        var inner = document.createElement("span"); inner.textContent = w;
        inner.style.setProperty("--d", (0.08 + i * 0.07).toFixed(2) + "s");
        outer.appendChild(inner); h.appendChild(outer);
        if (i < words.length - 1) h.appendChild(document.createTextNode(" "));
      });
      h.classList.add("words");
      var show = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add("in"); }); }); };
      // on the home page's opening loader, hold the headline until the loader lifts
      if (document.documentElement.classList.contains("loading")) window.addEventListener("luri:loaded", show, { once: true });
      else show();
    });

    // Stagger siblings that reveal together
    var targets = Array.prototype.slice.call(document.querySelectorAll(SEL));
    targets.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.matches(SEL); });
      var i = sibs.indexOf(el);
      var base = el.closest(".hero, .page-hero") ? 0.35 : 0;
      el.style.setProperty("--d", (base + Math.min(i, 7) * 0.08).toFixed(2) + "s");
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
    document.querySelectorAll(".stage").forEach(function (el) { io.observe(el); });

    // Schematics draw themselves, line by line
    document.querySelectorAll(".drawing svg").forEach(function (svg) {
      var shapes = svg.querySelectorAll("rect, circle, line, polyline, path");
      var texts = svg.querySelectorAll("text");
      var n = 0;
      shapes.forEach(function (s) {
        var r = parseFloat(s.getAttribute("r") || 0);
        if (s.tagName === "circle" && r > 0 && r <= 2.7 && s.getAttribute("fill") === "none") {
          s.classList.add("bub");
          s.style.setProperty("--bd", (Math.random() * 3).toFixed(2) + "s");
          return;
        }
        if (s.tagName === "circle" && r === 22) s.classList.add("cath");
        var len = 0;
        try { len = s.getTotalLength(); } catch (err) { len = 0; }
        if (!len) return;
        s.style.strokeDasharray = s.getAttribute("stroke-dasharray") ? "" : len + " " + len;
        if (!s.getAttribute("stroke-dasharray")) s.style.strokeDashoffset = len;
        s.style.fillOpacity = 0;
        var delay = 0.15 + Math.min(n++, 40) * 0.035;
        s.style.transition = "stroke-dashoffset 1.6s cubic-bezier(.4,.1,.2,1) " + delay + "s, fill-opacity 1s ease " + (delay + 0.6) + "s, stroke-width .3s ease";
      });
      texts.forEach(function (t, i) {
        t.style.opacity = 0;
        t.style.transition = "opacity .8s ease " + (1.4 + i * 0.03).toFixed(2) + "s";
      });
      svg.classList.add("draw-ready");
      var dio = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        dio.disconnect();
        shapes.forEach(function (s) { s.style.strokeDashoffset = 0; s.style.fillOpacity = ""; });
        texts.forEach(function (t) { t.style.opacity = ""; });
      }, { threshold: 0.2 });
      dio.observe(svg);
    });

    // Pilot plant: a light pulse travels along each pipe
    document.querySelectorAll(".pilot-figure svg g[stroke='#6fc6cf'] > *").forEach(function (p) {
      if (p.getAttribute("stroke-dasharray")) return;
      var c = p.cloneNode(false);
      c.removeAttribute("marker-end");
      c.setAttribute("stroke", "#ffffff");
      c.setAttribute("stroke-opacity", ".85");
      c.setAttribute("stroke-dasharray", "6 30");
      c.setAttribute("class", "flow-dash");
      c.style.animationDelay = (-Math.random() * 1.6).toFixed(2) + "s";
      p.parentNode.appendChild(c);
    });

    // Count the big figure up from zero
    document.querySelectorAll(".big-figure").forEach(function (el) {
      var node = el.firstChild;
      var target = parseInt(node.textContent, 10);
      if (isNaN(target)) return;
      node.textContent = "0";
      var cio = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        cio.disconnect();
        var t0 = performance.now(), dur = 1400;
        (function tick(now) {
          var k = Math.min(1, (now - t0) / dur);
          node.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      }, { threshold: 0.5 });
      cio.observe(el);
    });
  }

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Enquiry forms. There is no server endpoint yet, so a submitted form
  // opens the visitor's email app with the message filled in.
  // Swap this for a POST to the form handler once hosting is set up.
  document.querySelectorAll("form[data-enquiry]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = form.querySelector(".form-status");
      if (form.querySelector(".hp input").value) return; // spam trap
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var data = new FormData(form);
      var lines = [];
      form.querySelectorAll("[name]").forEach(function (el) {
        if (el.type === "checkbox" || el.closest(".hp")) return;
        var label = form.querySelector('label[for="' + el.id + '"]');
        var name = label ? label.childNodes[0].textContent.trim() : el.name;
        var val = (data.get(el.name) || "").toString().trim();
        if (val) lines.push(name + ": " + val);
      });

      var subject = form.getAttribute("data-enquiry") + " — " + (data.get("organisation") || data.get("name") || "website");
      window.location.href = "mailto:" + ENQUIRY_EMAIL +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\n\n"));

      if (status) {
        status.textContent = "Your email app should now open with this message ready to send. If it doesn't, write to us directly at " + ENQUIRY_EMAIL + ".";
      }
    });
  });
})();

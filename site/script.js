(function () {
  "use strict";

  /* ---------- Navigation ---------- */
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");

  navToggle.addEventListener("click", function () {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });

  navLinks.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });

  const onScroll = function () {
    document.body.classList.toggle("scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Scroll reveal ---------- */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("in"); });
  }

  /* ---------- Liquid-glass pointer highlight ---------- */
  const glassButton = document.querySelector(".btn-glass");
  if (glassButton && window.matchMedia("(pointer: fine)").matches) {
    glassButton.addEventListener("pointermove", function (event) {
      const rect = glassButton.getBoundingClientRect();
      glassButton.style.setProperty("--shine-x", ((event.clientX - rect.left) / rect.width) * 100 + "%");
      glassButton.style.setProperty("--shine-y", ((event.clientY - rect.top) / rect.height) * 100 + "%");
    });
    glassButton.addEventListener("pointerleave", function () {
      glassButton.style.setProperty("--shine-x", "30%");
      glassButton.style.setProperty("--shine-y", "-10%");
    });
  }

  /* ---------- Interactive demo ---------- */
  const demoItems = [
    { title: "https://docs.copyfie.app/architecture", meta: "Safari · 2h ago", kind: "text", initial: "h" },
    { title: "Pay once, use it on three devices", meta: "Notes · 5h ago", kind: "text", initial: "P" },
    { title: "Design review, Friday 11:00", meta: "Mail · Yesterday", kind: "text", initial: "D" },
    { title: "Screenshot 2026-12-04 at 14.32.png", meta: "Image · 1440 × 900", kind: "image", icon: "i-image" },
    { title: "Q4-report-final-v3.xlsx", meta: "3 files · Finder", kind: "files", icon: "i-file" },
    { title: "const greet = (name) => `Hi, ${name}!`", meta: "VS Code · 3h ago", kind: "text", initial: "c" },
    { title: ".support@copyfie.app", meta: "Contacts · 1d ago", kind: "text", initial: "s" },
    { title: "Brand palette, system blue #0A63E6", meta: "Figma · Yesterday", kind: "text", initial: "B" }
  ];

  const resultsEl = document.getElementById("demo-results");
  const searchEl = document.getElementById("demo-input");
  const toastEl = document.getElementById("demo-toast");
  const filterButtons = document.querySelectorAll(".demo-filters button");
  let activeFilter = "all";
  let toastTimer;

  const kindIcon = function (item) {
    if (item.icon) return '<svg class="icon"><use href="#' + item.icon + '" /></svg>';
    return '<span style="font-weight:700;font-size:.8rem">' + item.initial + "</span>";
  };

  const renderDemo = function () {
    const query = searchEl.value.trim().toLowerCase();
    const matches = demoItems.filter(function (item) {
      const kindOk = activeFilter === "all" || item.kind === activeFilter;
      const textOk = !query || item.title.toLowerCase().indexOf(query) !== -1 || item.meta.toLowerCase().indexOf(query) !== -1;
      return kindOk && textOk;
    });

    if (!matches.length) {
      resultsEl.innerHTML = '<li class="demo-empty">No matches, try another search.</li>';
      return;
    }

    resultsEl.innerHTML = matches.map(function (item, index) {
      return '<li class="demo-result' + (index === 0 ? " selected" : "") + '" data-title="' + escapeHtml(item.title) + '" tabindex="0">' +
        '<span class="result-icon">' + kindIcon(item) + "</span>" +
        '<span class="result-main"><span class="result-title">' + escapeHtml(item.title) + "</span>" +
        '<span class="result-meta">' + escapeHtml(item.meta) + "</span></span>" +
        '<span class="result-key">' + (index < 9 ? index + 1 : "·") + "</span></li>";
    }).join("");
  };

  const escapeHtml = function (value) {
    return value.replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  };

  const showToast = function () {
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 1600);
  };

  resultsEl.addEventListener("click", function (event) {
    const result = event.target.closest(".demo-result");
    if (!result) return;
    resultsEl.querySelectorAll(".demo-result").forEach(function (el) { el.classList.remove("selected"); });
    result.classList.add("selected");
    showToast();
  });

  resultsEl.addEventListener("keydown", function (event) {
    if (event.key !== "Enter") return;
    const result = event.target.closest(".demo-result");
    if (result) { event.preventDefault(); showToast(); }
  });

  searchEl.addEventListener("input", renderDemo);
  searchEl.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowDown" || !resultsEl.firstElementChild) return;
    event.preventDefault();
    resultsEl.firstElementChild.focus();
  });

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeFilter = button.dataset.filter;
      filterButtons.forEach(function (other) {
        const active = other === button;
        other.classList.toggle("active", active);
        other.setAttribute("aria-selected", String(active));
      });
      renderDemo();
    });
  });

  renderDemo();

  /* ---------- Live hero palette ---------- */
  const heroSearch = document.getElementById("hero-search");
  const heroResults = document.getElementById("hero-results");
  let typingStopped = false;

  const renderHero = function () {
    const query = heroSearch.value.trim().toLowerCase();
    const matches = demoItems.filter(function (item) {
      return !query || item.title.toLowerCase().indexOf(query) !== -1 || item.meta.toLowerCase().indexOf(query) !== -1;
    }).slice(0, 6);
    if (!matches.length) {
      heroResults.innerHTML = '<li class="hw-result"><span class="hw-meta">No matches, try another word.</span></li>';
      return;
    }
    heroResults.innerHTML = matches.map(function (item, index) {
      return '<li class="hw-result' + (index === 0 ? " selected" : "") + '">' +
        '<span class="hw-icon">' + kindIcon(item) + "</span>" +
        '<span class="hw-title">' + escapeHtml(item.title) + "</span>" +
        '<span class="hw-meta">' + escapeHtml(item.meta) + "</span>" +
        '<span class="hw-num">' + (index + 1) + "</span></li>";
    }).join("");
  };

  heroSearch.addEventListener("input", renderHero);
  heroSearch.addEventListener("focus", function () { typingStopped = true; });
  heroSearch.addEventListener("pointerdown", function () { typingStopped = true; });
  renderHero();

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const phrases = ["design", "report", "spec", "hello"];
    let phraseIndex = 0, charIndex = 0, deleting = false;
    const type = function () {
      if (typingStopped) return;
      const target = phrases[phraseIndex];
      if (!deleting) {
        charIndex += 1;
        heroSearch.value = target.slice(0, charIndex);
        if (charIndex === target.length) {
          deleting = true;
          setTimeout(type, 1400);
          return;
        }
        setTimeout(type, 115);
      } else {
        charIndex -= 1;
        heroSearch.value = target.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setTimeout(type, 550);
          return;
        }
        setTimeout(type, 55);
      }
      renderHero();
    };
    setTimeout(type, 1600);
  }

  /* ---------- Animated proof counters ---------- */
  const counters = document.querySelectorAll(".stat-value [data-count]");
  if ("IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countObserver.unobserve(entry.target);
        const target = Number(entry.target.dataset.count);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          entry.target.textContent = String(target);
          return;
        }
        const start = performance.now();
        const step = function (now) {
          const progress = Math.min((now - start) / 900, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          entry.target.textContent = String(Math.round(target * eased));
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (counter) { countObserver.observe(counter); });
  }

  /* ---------- Pricing switch ---------- */
  const planButtons = document.querySelectorAll(".plan-switch button");
  const priceValue = document.querySelector(".price-value");
  const buyButton = document.getElementById("buy-button");

  planButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      planButtons.forEach(function (other) {
        const active = other === button;
        other.classList.toggle("active", active);
        other.setAttribute("aria-selected", String(active));
      });
      priceValue.textContent = "$" + button.dataset.price;
      buyButton.textContent = "Buy Copyfie · $" + button.dataset.price + " USD";
    });
  });

  buyButton.addEventListener("click", function () {
    buyButton.textContent = "Checkout opens soon · join the list below ↓";
    document.getElementById("signup-email").focus();
    setTimeout(function () {
      buyButton.textContent = "Buy Copyfie · " + priceValue.textContent + " USD";
    }, 3200);
  });

  /* ---------- Email placeholder form ---------- */
  const signupForm = document.getElementById("signup-form");
  const signupStatus = document.getElementById("signup-status");
  signupForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const email = document.getElementById("signup-email").value.trim();
    if (!email) return;
    const subject = encodeURIComponent("Notify me when Copyfie is ready");
    const body = encodeURIComponent("Please send the first build to " + email + ".");
    signupStatus.textContent = "Opening your email app, just press Send.";
    window.location.href = "mailto:support@copyfie.app?subject=" + subject + "&body=" + body;
  });
})();

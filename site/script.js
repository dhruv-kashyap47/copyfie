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
  const heroWindow = document.querySelector(".hero-window");
  const hwCursor = document.querySelector(".hw-cursor");
  const hwToast = document.getElementById("hw-toast");
  const hwClipboard = document.querySelector(".hw-clipboard");
  let previewIndex = 0;
  let previewPaused = false;

  const activeRowCount = function () {
    return Math.min(heroResults.querySelectorAll(".hw-result").length, 5);
  };

  const positionCursor = function () {
    if (!hwCursor) return;
    const rows = heroResults.querySelectorAll(".hw-result");
    const row = rows[previewIndex % activeRowCount()];
    if (!row) return;
    const windowRect = heroWindow.getBoundingClientRect();
    const footer = heroWindow.querySelector(".hw-footer");
    const footerTop = footer ? footer.getBoundingClientRect().top : windowRect.bottom;
    const title = row.querySelector(".hw-title") || row;
    const titleRect = title.getBoundingClientRect();
    const x = titleRect.left - windowRect.left + 12;
    const y = Math.min(titleRect.top - windowRect.top - 4, footerTop - windowRect.top - 26);
    hwCursor.style.transform = "translate(" + x + "px, " + y + "px)";
  };

  const animateCopy = function (row) {
    const windowRect = heroWindow.getBoundingClientRect();
    const title = row.querySelector(".hw-title");
    if (title) {
      title.classList.remove("copied");
      void title.offsetWidth;
      title.classList.add("copied");
      setTimeout(function () { title.classList.remove("copied"); }, 900);

      const fly = document.createElement("span");
      fly.className = "hw-copy-fly";
      fly.textContent = title.textContent;
      const rect = title.getBoundingClientRect();
      fly.style.left = (rect.left - windowRect.left) + "px";
      fly.style.top = (rect.top - windowRect.top - 6) + "px";
      if (hwClipboard) {
        const clip = hwClipboard.getBoundingClientRect();
        fly.style.setProperty("--dx", (clip.left + clip.width / 2 - rect.left - 40) + "px");
        fly.style.setProperty("--dy", (clip.top + clip.height / 2 - rect.top + 6) + "px");
      }
      heroWindow.appendChild(fly);
      setTimeout(function () { fly.remove(); }, 900);
    }
    if (hwClipboard) {
      hwClipboard.classList.remove("flash");
      void hwClipboard.offsetWidth;
      hwClipboard.classList.add("flash");
      setTimeout(function () { hwClipboard.classList.remove("flash"); }, 800);
    }
    if (hwToast) {
      hwToast.classList.add("show");
      setTimeout(function () { hwToast.classList.remove("show"); }, 1250);
    }
  };

  const renderHero = function () {
    const query = heroSearch.value.trim().toLowerCase();
    const matches = demoItems.filter(function (item) {
      return !query || item.title.toLowerCase().indexOf(query) !== -1 || item.meta.toLowerCase().indexOf(query) !== -1;
    }).slice(0, 6);
    previewIndex = 0;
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
    positionCursor();
  };

  heroSearch.addEventListener("input", renderHero);
  heroSearch.addEventListener("focus", function () { previewPaused = true; });
  heroWindow.addEventListener("pointerdown", function () { previewPaused = true; });
  renderHero();

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(function () {
      if (previewPaused) return;
      const rows = heroResults.querySelectorAll(".hw-result");
      const count = activeRowCount();
      if (!count) return;
      rows.forEach(function (row) { row.classList.remove("selected"); });
      previewIndex = (previewIndex + 1) % count;
      const active = rows[previewIndex];
      active.classList.add("selected");
      positionCursor();
      if (hwCursor) {
        hwCursor.classList.remove("click");
        hwCursor.classList.add("moving");
        setTimeout(function () {
          hwCursor.classList.remove("moving");
          hwCursor.classList.add("click");
          animateCopy(active);
          setTimeout(function () { hwCursor.classList.remove("click"); }, 560);
        }, 570);
      } else {
        animateCopy(active);
      }
    }, 2800);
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

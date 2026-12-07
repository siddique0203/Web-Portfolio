// ========================================
// MOBILE NAVIGATION TOGGLE
// ========================================
const hamburger = document.querySelector(".hamburger");
const navLinks = document.querySelector(".nav-links");

hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("active");
  navLinks.classList.toggle("active");
});

// Close mobile menu when clicking on a link
document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    hamburger.classList.remove("active");
    navLinks.classList.remove("active");
  });
});

// ========================================
// VIEW CV
// ========================================
// The "View CV" button is now a plain <a target="_blank"> link straight to the
// PDF (see index.html) — the browser's own PDF viewer opens it in a new tab,
// and every modern browser's built-in PDF viewer already has a download
// button, so no custom viewer/JS is needed here.

// ========================================
// SMOOTH SCROLLING for nav links
// ========================================
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      const offsetTop = target.offsetTop - 70;
      window.scrollTo({
        top: offsetTop,
        behavior: "smooth",
      });
    }
  });
});

// ========================================
// NAVBAR BACKGROUND ON SCROLL
// ========================================
window.addEventListener("scroll", () => {
  const navbar = document.querySelector(".navbar");
  if (window.scrollY > 50) {
    navbar.style.boxShadow = "0 4px 20px rgba(0, 0, 0, 0.35)";
  } else {
    navbar.style.boxShadow = "none";
  }
});

// ========================================
// BUGS: modern SVG critters that wander the page. Tap / click one to squash it.
// (add ?bugs to the address to see them immediately)
// ========================================
function initBugSwarm() {
  const swarm = document.querySelector(".bug-swarm");
  if (!swarm || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const MAX = 3;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const bugs = new Set();
  let squashed = 0, raf = null, last = 0, hudTimer = null;

  const BUG_SVG = `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <g stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none">
      <path class="leg l1" d="M17 20 L6 13"/><path class="leg r1 b" d="M31 20 L42 13"/>
      <path class="leg l2 b" d="M16 27 L4 27"/><path class="leg r2" d="M32 27 L44 27"/>
      <path class="leg l3" d="M17 34 L6 41"/><path class="leg r3 b" d="M31 34 L42 41"/>
      <path d="M21.5 7.5 Q20 2.5 14.5 2.5 M26.5 7.5 Q28 2.5 33.5 2.5" stroke-width="2"/>
    </g>
    <circle cx="24" cy="11" r="5.6" fill="currentColor"/>
    <circle cx="21.8" cy="10" r="1.4" fill="#fff"/><circle cx="26.2" cy="10" r="1.4" fill="#fff"/>
    <ellipse cx="24" cy="28" rx="11" ry="15" fill="currentColor"/>
    <ellipse cx="24" cy="28" rx="11" ry="15" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1.4"/>
    <path d="M24 15 V43" stroke="var(--bug-line)" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="19" cy="24" r="2.5" style="fill:var(--bug-spot)"/><circle cx="29" cy="24" r="2.5" style="fill:var(--bug-spot)"/>
    <circle cx="19.5" cy="33" r="2" style="fill:var(--bug-spot)"/><circle cx="28.5" cy="33" r="2" style="fill:var(--bug-spot)"/>
  </svg>`;
  const SPLAT_SVG = `<svg viewBox="0 0 68 68" aria-hidden="true"><path fill="currentColor" d="M34 7c6 0 9 6 14 7 6 1 12 5 10 12-1 4 4 7 3 12-1 6-8 7-11 11-3 5-9 9-15 7-6-2-8-8-13-10-6-2-10-7-8-13 1-5-3-9 1-14 3-4 9-3 12-7 2-3 5-5 7-5z"/><circle cx="8" cy="40" r="3" fill="currentColor"/><circle cx="60" cy="24" r="3.4" fill="currentColor"/><circle cx="50" cy="62" r="2.6" fill="currentColor"/></svg>`;

  const hud = document.createElement("div");
  hud.className = "bug-hud"; hud.setAttribute("aria-hidden", "true");
  hud.innerHTML = '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="28" rx="11" ry="15" fill="currentColor"/><circle cx="24" cy="11" r="5.6" fill="currentColor"/></svg><span>Bugs squashed</span><b>0</b>';
  document.body.appendChild(hud);

  const angleDiff = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
  const place = (b) => { b.el.style.transform = `translate3d(${b.x - b.size / 2}px, ${b.y - b.size / 2}px, 0) rotate(${b.a + Math.PI / 2}rad)`; };

  function spawn() {
    if (bugs.size >= MAX || document.hidden) return;
    const W = window.innerWidth, H = window.innerHeight;
    const size = (coarse ? 28 : 20) + Math.random() * 8;
    const edge = Math.floor(Math.random() * 4), jitter = (Math.random() - 0.5) * 0.8;
    let x, y, a;
    if (edge === 0) { x = Math.random() * W; y = H + size; a = -Math.PI / 2 + jitter; }
    else if (edge === 1) { x = -size; y = Math.random() * H; a = jitter; }
    else if (edge === 2) { x = W + size; y = Math.random() * H; a = Math.PI + jitter; }
    else { x = Math.random() * W; y = -size; a = Math.PI / 2 + jitter; }
    const el = document.createElement("div");
    el.className = "bug"; el.style.width = el.style.height = size + "px"; el.innerHTML = BUG_SVG;
    const b = { el, x, y, a, size, speed: (coarse ? 34 : 42) + Math.random() * 30, turn: 0, ttl: 16 + Math.random() * 14, alive: true };
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); squash(b); });
    swarm.appendChild(el); bugs.add(b); place(b); start();
  }

  function squash(b) {
    if (!b.alive) return;
    b.alive = false;
    b.el.classList.add("is-squashed");
    splat(b.x, b.y);
    squashed += 1;
    hud.querySelector("b").textContent = squashed;
    hud.classList.add("show");
    clearTimeout(hudTimer); hudTimer = setTimeout(() => hud.classList.remove("show"), 2600);
    if (navigator.vibrate) { try { navigator.vibrate(18); } catch (_) {} }
    setTimeout(() => remove(b), 320);
  }
  function splat(x, y) {
    const s = document.createElement("div");
    s.className = "bug-splat"; s.style.transform = `translate(${x}px, ${y}px)`;
    let drops = "";
    for (let i = 0; i < 9; i++) {
      const ang = (Math.PI * 2 * i) / 9 + Math.random() * 0.5, r = 28 + Math.random() * 34;
      drops += `<span class="bug-drop" style="--dx:${(Math.cos(ang) * r).toFixed(1)}px;--dy:${(Math.sin(ang) * r).toFixed(1)}px"></span>`;
    }
    s.innerHTML = SPLAT_SVG + drops;
    swarm.appendChild(s); setTimeout(() => s.remove(), 2400);
  }
  function remove(b) { b.el.remove(); bugs.delete(b); }

  function frame(t) {
    const dt = Math.min((t - last) / 1000, 0.05); last = t;
    const W = window.innerWidth, H = window.innerHeight, cx = W / 2, cy = H / 2;
    bugs.forEach((b) => {
      if (!b.alive) return;
      b.ttl -= dt;
      b.turn += (Math.random() - 0.5) * dt * 7;                    // wander
      b.turn = Math.max(-1.3, Math.min(1.3, b.turn)) * 0.985;
      b.a += b.turn * dt;
      const m = 50, outside = b.x < m || b.x > W - m || b.y < m || b.y > H - m;
      if (b.ttl > 0 && outside) b.a += angleDiff(b.a, Math.atan2(cy - b.y, cx - b.x)) * Math.min(1, dt * 2.5);   // stay on screen
      if (b.ttl <= 0) b.a += angleDiff(b.a, Math.atan2(b.y - cy, b.x - cx)) * Math.min(1, dt * 2);               // time to leave
      b.x += Math.cos(b.a) * b.speed * dt; b.y += Math.sin(b.a) * b.speed * dt;
      place(b);
      if (b.ttl <= 0 && (b.x < -b.size * 2 || b.x > W + b.size * 2 || b.y < -b.size * 2 || b.y > H + b.size * 2)) remove(b);
    });
    raf = bugs.size ? requestAnimationFrame(frame) : null;
  }
  function start() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = null; } else if (bugs.size) start();
  });

  (function schedule() { setTimeout(() => { spawn(); schedule(); }, 6000 + Math.random() * 5000); })();
  if (/[?&]bugs\b/.test(location.search)) { [300, 900, 1500].forEach((d) => setTimeout(spawn, d)); }
  else setTimeout(spawn, 4000);
}

// ========================================
// CONTACT FORM SUBMISSION
// ========================================
const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");

if (contactForm) {
  let hideTimer = null;

  function showFormMessage(type, text) {
    clearTimeout(hideTimer);
    formMessage.className = `form-message ${type}`;
    formMessage.textContent = text;
    hideTimer = setTimeout(() => {
      formMessage.className = "form-message";
      formMessage.textContent = "";
    }, 7000);
  }

  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!contactForm.reportValidity()) return;

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending...';

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(contactForm.getAttribute("action") || "send_email_smtp.php", {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });

      let result = null;
      try { result = await response.json(); } catch (_) { /* non-JSON response */ }

      if (result && result.success) {
        showFormMessage("success", result.message || "Message sent successfully! I will get back to you soon.");
        contactForm.reset();
      } else {
        showFormMessage(
          "error",
          (result && result.message) ||
            (response.ok
              ? "Failed to send message. Please try again."
              : `Server error (${response.status}). Please try again later.`)
        );
      }
    } catch (error) {
      showFormMessage(
        "error",
        error && error.name === "AbortError"
          ? "The request timed out. Please try again."
          : "Network error. Please check your connection and try again."
      );
    } finally {
      clearTimeout(timeout);
      submitButton.disabled = false;
      submitButton.innerHTML = originalText;
    }
  });
}

// ========================================
// SCROLL REVEAL ANIMATIONS
// ========================================
const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px",
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = "1";
      entry.target.style.transform = "translateY(0)";
    }
  });
}, observerOptions);

document
  .querySelectorAll(".skill-category, .education-item, .project-card")
  .forEach((el, index) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(20px)";
    el.style.transition = `opacity 0.6s ease ${(index % 6) * 0.08}s, transform 0.6s ease ${(index % 6) * 0.08}s`;
    observer.observe(el);
  });

// ========================================
// ACTIVE NAV LINK HIGHLIGHTING
// ========================================
window.addEventListener("scroll", () => {
  const sections = document.querySelectorAll("section[id]");
  const scrollY = window.pageYOffset;

  sections.forEach((section) => {
    const sectionHeight = section.offsetHeight;
    const sectionTop = section.offsetTop - 100;
    const sectionId = section.getAttribute("id");
    const navLink = document.querySelector(
      `.nav-links a[href="#${sectionId}"]`
    );

    if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
      document.querySelectorAll(".nav-links a").forEach((link) => {
        link.style.color = "";
      });
      if (navLink) {
        navLink.style.color = "var(--nav-active)";
      }
    }
  });
});

// ========================================
// DOWNLOAD CV
// ========================================
// The Download CV button is now a plain <a download> link (assets/Resume of Md Abu Bakar Siddique.pdf),
// so the browser handles the download natively — no JS needed, and no fetch/blob
// step that can fail on some hosts or when opened via a local file:// path.
// A brief "Preparing..." flash is kept purely for visual feedback.
document.addEventListener('DOMContentLoaded', function () {
  const downloadBtn = document.getElementById('downloadCVBtn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', function () {
      const original = this.innerHTML;
      this.innerHTML = '<i class="fa-solid fa-check"></i> Downloading...';
      setTimeout(() => { this.innerHTML = original; }, 1500);
    });
  }
});

// ========================================
// ACHIEVEMENTS LIGHTBOX
// ========================================
function initAchievementGalleries() {
  const lightbox = document.getElementById("achievementLightbox");
  if (!lightbox) return;

  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const closeBtn = document.getElementById("lightboxClose");
  const prevBtn = document.getElementById("lightboxPrev");
  const nextBtn = document.getElementById("lightboxNext");

  let currentImages = [];
  let currentIndex = 0;
  let currentTitle = "";

  function renderImage() {
    lightboxImage.src = currentImages[currentIndex];
    lightboxImage.alt = `${currentTitle} — photo ${currentIndex + 1}`;
    lightboxCounter.textContent = `${currentIndex + 1} / ${currentImages.length}`;
    lightboxTitle.textContent = currentTitle;
  }

  function openLightbox(images, startIndex, title) {
    currentImages = images;
    currentIndex = startIndex;
    currentTitle = title;
    renderImage();
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function showNext() {
    currentIndex = (currentIndex + 1) % currentImages.length;
    renderImage();
  }

  function showPrev() {
    currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
    renderImage();
  }

  document.querySelectorAll(".achievement-gallery").forEach((gallery) => {
    let images = [];
    try {
      images = JSON.parse(gallery.getAttribute("data-images") || "[]");
    } catch (e) {
      images = [];
    }
    const title = gallery.getAttribute("data-title") || "";

    gallery.querySelectorAll(".achievement-photo").forEach((photoBtn) => {
      photoBtn.addEventListener("click", () => {
        const index = parseInt(photoBtn.getAttribute("data-index"), 10) || 0;
        openLightbox(images, index, title);
      });
    });

    // "Show All Photos" opens the lightbox starting at the first photo
    const toggleBtn = document.querySelector(
      `.achievement-toggle[data-target="${gallery.getAttribute("data-achievement")}"]`
    );
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        openLightbox(images, 0, title);
      });
    }
  });

  closeBtn.addEventListener("click", closeLightbox);
  nextBtn.addEventListener("click", showNext);
  prevBtn.addEventListener("click", showPrev);

  // Click outside the photo (on the backdrop itself) closes the lightbox
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") showNext();
    if (e.key === "ArrowLeft") showPrev();
  });
}

// ========================================
// INITIALIZE ON DOM READY
// ========================================
document.addEventListener("DOMContentLoaded", () => {
  initProjects();
  initBugSwarm();
  initAchievementGalleries();
});
// ========================================
// THEME (light / dark / system)
// ========================================
(function initTheme() {
  const root = document.documentElement;
  const toggles = document.querySelectorAll(".theme-switch");
  const options = document.querySelectorAll("[data-theme-option]");
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  let pref = "dark"; // default theme
  try { pref = localStorage.getItem("theme") || "dark"; } catch (e) {}

  function apply(newPref, save) {
    pref = newPref;
    const dark = pref === "dark" || (pref === "system" && mq.matches);
    root.setAttribute("data-theme", dark ? "dark" : "light");
    toggles.forEach((t) => t.setAttribute("aria-checked", String(dark)));
    options.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeOption === pref)));
    if (save) { try { localStorage.setItem("theme", pref); } catch (e) {} }
  }
  toggles.forEach((t) => t.addEventListener("click", () => apply(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true)));
  options.forEach((b) => b.addEventListener("click", () => apply(b.dataset.themeOption, true)));
  mq.addEventListener("change", () => { if (pref === "system") apply("system", false); });
  apply(pref, false);
})();

// ========================================
// EXTRA-CURRICULAR: tabs + sliders that auto-chain
// Volunteering -> Achievements -> Robotics -> (repeat), 2.5s per slide
// ========================================
function initActivities() {
  const section = document.getElementById("activities");
  if (!section) return;
  const INTERVAL = 2500;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tabs = [...section.querySelectorAll(".tab")];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
  section.style.setProperty("--interval", INTERVAL + "ms");
  let current = 0, timer = null, visible = false, held = false;

  const sliders = panels.map((panel) => {
    const root = panel.querySelector(".slider");
    const slides = [...root.querySelectorAll(".slide")];
    const dotsBox = root.querySelector(".slider-dots");
    const count = root.querySelector(".slider-count");
    const bar = root.querySelector(".slider-progress");
    const s = { slides, bar, index: 0 };
    s.show = (n) => {
      s.index = (n + slides.length) % slides.length;
      slides.forEach((el, k) => el.classList.toggle("is-active", k === s.index));
      s.dots.forEach((d, k) => d.setAttribute("aria-current", String(k === s.index)));
      count.textContent = `${s.index + 1} / ${slides.length}`;
    };
    s.dots = slides.map((_, n) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Go to slide ${n + 1}`);
      b.addEventListener("click", () => { s.show(n); schedule(); });
      dotsBox.appendChild(b);
      return b;
    });
    root.querySelector(".slider-prev").addEventListener("click", () => { s.show(s.index - 1); schedule(); });
    root.querySelector(".slider-next").addEventListener("click", () => { s.show(s.index + 1); schedule(); });
    // Cursor on a photo (only the photo) freezes auto-play and its countdown
    root.querySelectorAll(".achievement-photo").forEach((p) => {
      p.addEventListener("mouseenter", () => { held = true; schedule(); });
      p.addEventListener("mouseleave", () => { held = false; schedule(); });
    });
    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { s.show(s.index + 1); schedule(); }
      if (e.key === "ArrowLeft") { s.show(s.index - 1); schedule(); }
    });
    return s;
  });

  const playing = () => !reduce && visible && !document.hidden && !held;

  function schedule() {
    clearTimeout(timer);
    sliders.forEach((s) => s.bar.classList.remove("run"));
    if (!playing()) return;
    const bar = sliders[current].bar;
    void bar.offsetWidth; // restart progress animation
    bar.classList.add("run");
    timer = setTimeout(advance, INTERVAL);
  }
  function advance() {
    const s = sliders[current];
    if (s.index < s.slides.length - 1) s.show(s.index + 1);
    else selectTab((current + 1) % tabs.length);
    schedule();
  }
  function selectTab(n) {
    current = n;
    held = false;
    tabs.forEach((t, k) => {
      t.setAttribute("aria-selected", String(k === n));
      t.tabIndex = k === n ? 0 : -1;
      panels[k].hidden = k !== n;
    });
    sliders[n].show(0);
  }

  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { selectTab(i); schedule(); });
    t.addEventListener("keydown", (e) => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!k) return;
      const next = (i + k + tabs.length) % tabs.length;
      selectTab(next); tabs[next].focus(); schedule();
    });
  });
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; schedule(); }, { threshold: 0.25 }).observe(section);
  document.addEventListener("visibilitychange", schedule);
  selectTab(0);
}

document.addEventListener("DOMContentLoaded", initActivities);

// ========================================
// CURSOR: subtle trailing ring + dot (mouse only, respects reduced motion)
// ========================================
(function initCursor() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ring = document.createElement("div");
  const dot = document.createElement("div");
  ring.className = "cursor-ring"; dot.className = "cursor-dot";
  ring.setAttribute("aria-hidden", "true"); dot.setAttribute("aria-hidden", "true");
  document.body.append(ring, dot);

  let x = 0, y = 0, rx = 0, ry = 0, raf = null;
  const interactive = "a, button, [role='tab'], input, textarea, .achievement-photo, .bug";

  function loop() {
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(loop) : null;
  }
  document.addEventListener("mousemove", (e) => {
    x = e.clientX; y = e.clientY;
    if (!document.body.classList.contains("cursor-on")) { rx = x; ry = y; document.body.classList.add("cursor-on"); }
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    ring.classList.toggle("is-link", !!e.target.closest(interactive));
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  document.addEventListener("mousedown", () => ring.classList.add("is-down"));
  document.addEventListener("mouseup", () => ring.classList.remove("is-down"));
  document.documentElement.addEventListener("mouseleave", () => document.body.classList.remove("cursor-on"));
})();

// ========================================
// SCROLL PROGRESS (bottom edge of the header)
// ========================================
(function initScrollProgress() {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;
  let ticking = false;
  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    ticking = false;
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

// ========================================
// PROJECTS: two categories + QA detail dialog
// ========================================
function initProjects() {
  const seg = document.querySelector(".seg");
  if (!seg) return;
  const btns = [...seg.querySelectorAll(".seg-btn")];
  const panels = btns.map((b) => document.getElementById(b.getAttribute("aria-controls")));

  function selectSegment(i, focus) {
    btns.forEach((b, k) => {
      b.setAttribute("aria-selected", String(k === i));
      b.tabIndex = k === i ? 0 : -1;
      panels[k].hidden = k !== i;
    });
    seg.style.setProperty("--i", i);
    if (focus) btns[i].focus();
  }
  btns.forEach((b, i) => {
    b.addEventListener("click", () => selectSegment(i));
    b.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); selectSegment((i + step + btns.length) % btns.length, true); }
      if (e.key === "Home") { e.preventDefault(); selectSegment(0, true); }
      if (e.key === "End") { e.preventDefault(); selectSegment(btns.length - 1, true); }
    });
  });
  // Links elsewhere (e.g. AIUB GAMES -> FixtureFlow) can open a category
  document.querySelectorAll("[data-open-segment]").forEach((a) =>
    a.addEventListener("click", () => selectSegment(a.dataset.openSegment === "dev" ? 1 : 0))
  );

  // ----- QA project dialog -----
  const dlg = document.getElementById("qaDialog");
  if (!dlg || typeof dlg.showModal !== "function") return;
  const el = (id) => document.getElementById(id);
  const shot = el("qaShot"), caption = el("qaCaption"), dots = el("qaDots");
  let shots = [], idx = 0;

  function showShot(n) {
    idx = (n + shots.length) % shots.length;
    shot.src = shots[idx].src; shot.alt = shots[idx].alt; caption.textContent = shots[idx].caption;
    [...dots.children].forEach((d, k) => d.setAttribute("aria-current", String(k === idx)));
  }
  function fill(card) {
    const q = (s) => card.querySelector(s);
    el("qaTitle").textContent = q(".qa-name").textContent;
    el("qaMeta").textContent = q(".qa-meta").textContent;
    el("qaDesc").textContent = q(".qa-desc").textContent;
    el("qaLogo").src = q(".qa-logo").src; el("qaLogo").alt = q(".qa-logo").alt;
    el("qaContrib").innerHTML = q(".qa-detail ul").innerHTML;
    const links = q(".store-links") ? q(".store-links").innerHTML : "";
    el("qaLinks").innerHTML = links;
    el("qaStore").hidden = !links;
    el("qaTags").innerHTML = q(".tag-list").innerHTML;
    shots = [...card.querySelectorAll(".qa-visual img")].map((i) => ({ src: i.currentSrc || i.src, alt: i.alt, caption: i.dataset.caption || "" }));
    dots.innerHTML = "";
    shots.forEach((_, n) => {
      const b = document.createElement("button");
      b.type = "button"; b.setAttribute("aria-label", `Show screenshot ${n + 1}`);
      b.addEventListener("click", () => showShot(n));
      dots.appendChild(b);
    });
    showShot(0);
  }
  document.querySelectorAll(".qa-open").forEach((btn) =>
    btn.addEventListener("click", () => {
      fill(btn.closest(".qa-card"));
      dlg.showModal();
      document.documentElement.classList.add("dlg-open");
      dlg.scrollTop = 0;
    })
  );
  el("qaPrev").addEventListener("click", () => showShot(idx - 1));
  el("qaNext").addEventListener("click", () => showShot(idx + 1));
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") showShot(idx + 1);
    if (e.key === "ArrowLeft") showShot(idx - 1);
  });
  dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // click on backdrop
  dlg.addEventListener("close", () => document.documentElement.classList.remove("dlg-open"));

  // touch swipe on the screenshot
  let x0 = null;
  const phone = dlg.querySelector(".dlg-phone");
  phone.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  phone.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) showShot(idx + (dx < 0 ? 1 : -1));
  }, { passive: true });
}

// ========================================
// PHOTO ROTATOR (Physics): 2.5s, frozen while the cursor is on the photo
// ========================================
function initRotators() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".rotator").forEach((root) => {
    const slides = [...root.querySelectorAll(".rot-slide")];
    const dotsBox = root.parentElement.querySelector(".rot-dots");
    const interval = parseInt(root.dataset.interval, 10) || 2500;
    let i = 0, timer = null, held = false, visible = false;
    const dots = slides.map(() => { const d = document.createElement("button"); d.type = "button"; d.tabIndex = -1; dotsBox.appendChild(d); return d; });
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("is-active", k === i));
      dots.forEach((d, k) => d.setAttribute("aria-current", String(k === i)));
    };
    const playing = () => !reduce && visible && !held && !document.hidden;
    function tick() {
      clearTimeout(timer);
      if (playing()) timer = setTimeout(() => { show(i + 1); tick(); }, interval);
    }
    slides.forEach((s) => {
      s.addEventListener("mouseenter", () => { held = true; tick(); });
      s.addEventListener("mouseleave", () => { held = false; tick(); });
    });
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; tick(); }, { threshold: 0.3 }).observe(root);
    document.addEventListener("visibilitychange", tick);
    show(0);
  });
}

// ========================================
// TYPEWRITER (hero subtitle)
// ========================================
function initTypewriter() {
  const el = document.getElementById("twText");
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // static text stays
  const text = "Software Engineer, QA and Tech Enthusiast";
  let c = 0;
  el.textContent = "";
  (function type() {
    c += 1;
    el.textContent = text.slice(0, c);
    if (c < text.length) setTimeout(type, 65); // finishes, then the caret keeps blinking
  })();
}

// ========================================
// BACK TO TOP (hidden on the home screen)
// ========================================
function initBackToTop() {
  const btn = document.getElementById("backToTop");
  const hero = document.getElementById("home");
  if (!btn || !hero) return;
  let ticking = false;
  const update = () => {
    btn.classList.toggle("is-visible", window.scrollY > hero.offsetHeight * 0.7);
    ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update);
  btn.addEventListener("click", () => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  });
  update();
}

document.addEventListener("DOMContentLoaded", () => { initRotators(); initTypewriter(); initBackToTop(); });

// ========================================
// EXPERIENCE: timeline reveal + project chips jump to their QA card
// ========================================
function initExperience() {
  const items = document.querySelectorAll(".xp-item, .xp-milestone");
  if (!items.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-xp");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach((el) => io.observe(el));
  }
  // chips: open the QA category (handled in initProjects) and highlight the card once it is in view
  document.querySelectorAll("[data-flash]").forEach((a) =>
    a.addEventListener("click", () => {
      const card = document.getElementById(a.dataset.flash);
      if (!card) return;
      // wait one tick so the QA category is open, then scroll to the card and highlight it
      setTimeout(() => card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), 60);
      setTimeout(() => { card.classList.remove("flash"); void card.offsetWidth; card.classList.add("flash"); }, 900);
    })
  );
}
document.addEventListener("DOMContentLoaded", initExperience);

// ========================================
// EXPERIENCE CLOCK: real-time time in the industry
// (change data-start on .xp-counter in index.html to adjust the start date)
// ========================================
function initExperienceClock() {
  const box = document.querySelector(".xp-counter");
  if (!box) return;
  const start = new Date(box.dataset.start);
  if (isNaN(start)) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const set = (u, v) => { const n = box.querySelector(`[data-u="${u}"]`); if (n) n.textContent = v; };
  const pad = (n) => String(n).padStart(2, "0");
  const daysInPrevMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 0).getDate();

  function update() {
    const now = new Date();
    if (now < start) return;
    let y = now.getFullYear() - start.getFullYear(), m = now.getMonth() - start.getMonth(), d = now.getDate() - start.getDate();
    let h = now.getHours() - start.getHours(), i = now.getMinutes() - start.getMinutes(), s = now.getSeconds() - start.getSeconds();
    if (s < 0) { s += 60; i -= 1; }
    if (i < 0) { i += 60; h -= 1; }
    if (h < 0) { h += 24; d -= 1; }
    if (d < 0) { d += daysInPrevMonth(now); m -= 1; }
    if (m < 0) { m += 12; y -= 1; }
    set("y", y); set("m", m); set("d", d); set("h", pad(h)); set("i", pad(i)); set("s", pad(s));
  }
  update();
  setInterval(update, reduce ? 60000 : 1000);
}
document.addEventListener("DOMContentLoaded", initExperienceClock);

// ========================================
// RESEARCH: "Read more" for the thesis details
// ========================================
function initReadMore() {
  const btn = document.getElementById("rsToggle");
  const box = document.getElementById("rsMore");
  if (!btn || !box) return;
  btn.addEventListener("click", () => {
    const open = box.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector("span").textContent = open ? "Show less" : "Read more";
  });
}
document.addEventListener("DOMContentLoaded", initReadMore);

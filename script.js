/* ─── Canvas network animation ─── */
const canvas = document.getElementById("workflow-canvas");
const context = canvas.getContext("2d");

const nodes = Array.from({ length: 32 }, (_, i) => ({
  x: (i * 137) % 1000,
  y: (i * 211) % 700,
  r: 1.8 + (i % 3) * 0.6,
  vx: (i % 2 === 0 ? 0.07 : -0.055) * (1 + (i % 4) * 0.08),
  vy: (i % 3 === 0 ? 0.045 : -0.038) * (1 + (i % 3) * 0.06),
}));

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(canvas.offsetWidth * ratio);
  canvas.height = Math.floor(canvas.offsetHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function drawCanvas() {
  const w = canvas.offsetWidth;
  const h = canvas.offsetHeight;
  context.clearRect(0, 0, w, h);
  context.lineWidth = 0.9;

  nodes.forEach((node, i) => {
    node.x += node.vx;
    node.y += node.vy;
    if (node.x < -20) node.x = w + 20;
    if (node.x > w + 20) node.x = -20;
    if (node.y < -20) node.y = h + 20;
    if (node.y > h + 20) node.y = -20;

    nodes.slice(i + 1).forEach((other) => {
      const dx = node.x - other.x;
      const dy = node.y - other.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 170) {
        context.strokeStyle = `rgba(81, 103, 127, ${0.17 - dist / 1100})`;
        context.beginPath();
        context.moveTo(node.x, node.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      }
    });

    context.fillStyle = "rgba(81, 103, 127, 0.48)";
    context.beginPath();
    context.arc(node.x, node.y, node.r, 0, Math.PI * 2);
    context.fill();
  });

  requestAnimationFrame(drawCanvas);
}

resizeCanvas();
drawCanvas();
window.addEventListener("resize", resizeCanvas);

/* ─── Scroll-reveal ─── */
const animObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      animObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);

document.querySelectorAll("[data-animate]").forEach((el) => {
  const delay = el.dataset.delay;
  if (delay) el.style.transitionDelay = `${delay}ms`;
  animObserver.observe(el);
});

/* ─── Header scroll class ─── */
const header = document.querySelector(".site-header");
const headerObserver = new IntersectionObserver(
  ([entry]) => header.classList.toggle("is-scrolled", !entry.isIntersecting),
  { threshold: 0 }
);

const heroSentinel = document.createElement("div");
heroSentinel.style.cssText = "position:absolute;top:80px;height:1px;width:1px;pointer-events:none;";
document.body.prepend(heroSentinel);
headerObserver.observe(heroSentinel);

/* ─── Flow card cycling ─── */
const flowCards = document.querySelectorAll(".flow-card");
const flowLines = document.querySelectorAll(".flow-line");

// Timing constants (ms)
const DWELL    = 1100; // how long each card stays active before the line starts filling
const LINE_MS  = 550;  // must match the CSS transition on .flow-line::after (top 0.52s ≈ 520ms)
const GAP      = 80;   // brief pause after line fills before next card activates
const RESET_MS = 320;  // pause at end before cycling back to step 0

function activateStep(step) {
  const total = flowCards.length;

  // Apply card states
  flowCards.forEach((card, i) => {
    card.classList.toggle("active", i === step);
    card.classList.toggle("done",   i < step);
  });

  if (step < total - 1) {
    // After dwelling, fill the connector line below this card…
    setTimeout(() => {
      flowLines[step].classList.add("filled");

      // …then once the line has finished drawing, activate the next card
      setTimeout(() => activateStep(step + 1), LINE_MS + GAP);
    }, DWELL);

  } else {
    // Last card — pause, then reset everything with no visible flash
    setTimeout(() => {
      // Suppress transitions for the instant reset
      flowCards.forEach(c => c.classList.add("no-transition"));
      flowLines.forEach(l => l.classList.add("no-transition"));

      // Two rAFs ensure the no-transition class is painted before we clear state
      requestAnimationFrame(() => requestAnimationFrame(() => {
        flowCards.forEach(c => c.classList.remove("active", "done"));
        flowLines.forEach(l => l.classList.remove("filled"));

        // Re-enable transitions next frame, then start the cycle again
        requestAnimationFrame(() => requestAnimationFrame(() => {
          flowCards.forEach(c => c.classList.remove("no-transition"));
          flowLines.forEach(l => l.classList.remove("no-transition"));
          setTimeout(() => activateStep(0), RESET_MS);
        }));
      }));
    }, DWELL);
  }
}

activateStep(0);

/* ─── Package card icon animation triggers ─── */
document.querySelectorAll('.pkg-anim').forEach(el => {
  const obs = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    el.classList.add('pkg-anim-play');
    obs.disconnect();
  }, { threshold: 0.5 });
  obs.observe(el);
});

/* ─── Work animation trigger ─── */
const wfaStage = document.querySelector(".wfa-stage");
if (wfaStage) {
  const WFA_DURATION = 1700;  // ms — longest animation (1.55s) + a little buffer
  const WFA_PAUSE    = 900;   // ms pause between loops

  function wfaPlay() {
    wfaStage.classList.remove("wfa-play");
    void wfaStage.offsetWidth; // force reflow so animation restarts
    wfaStage.classList.add("wfa-play");
    setTimeout(wfaPlay, WFA_DURATION + WFA_PAUSE);
  }

  const wfaObs = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      setTimeout(wfaPlay, 180);
      wfaObs.disconnect();
    },
    { threshold: 0.6 }
  );
  wfaObs.observe(wfaStage);
}

/* ─── Contact form ─── */
const openEmailForm = document.getElementById("open-email-form");
const emailFormPanel = document.getElementById("email-form");
const emailForm = document.querySelector(".email-form");
const packageSelect = document.getElementById("contact-package");
const customPackageField = document.getElementById("custom-package-field");
const customPackageInput = document.getElementById("custom-package");
const mailtoFallback = document.getElementById("mailto-fallback");
const mailtoFallbackLink = document.getElementById("mailto-fallback-link");
const gmailFallbackLink = document.getElementById("gmail-fallback-link");
const downloadInquiryLink = document.getElementById("download-inquiry-link");

function openContactForm() {
  if (!emailFormPanel || !openEmailForm) return;
  emailFormPanel.classList.add("is-open");
  emailFormPanel.setAttribute("aria-hidden", "false");
  openEmailForm.setAttribute("aria-expanded", "true");
  emailFormPanel.scrollIntoView({ behavior: "smooth", block: "center" });
  const firstField = emailFormPanel.querySelector("input, select, textarea");
  window.setTimeout(() => firstField?.focus({ preventScroll: true }), 380);
}

openEmailForm?.addEventListener("click", (e) => {
  e.preventDefault();
  openContactForm();
});

packageSelect?.addEventListener("change", () => {
  const isCustom = packageSelect.value === "custom";
  customPackageField?.classList.toggle("is-open", isCustom);
  customPackageField?.setAttribute("aria-hidden", String(!isCustom));
  if (customPackageInput) {
    customPackageInput.required = isCustom;
    if (isCustom) window.setTimeout(() => customPackageInput.focus(), 200);
    else customPackageInput.value = "";
  }
});

emailForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(emailForm);
  const name = fd.get("name") || "";
  const email = fd.get("email") || "";
  const company = fd.get("company") || "";
  const selectedPackage = fd.get("package") || "";
  const customPkg = fd.get("customPackage") || "";
  const packageType = selectedPackage === "custom" ? `Custom: ${customPkg}` : selectedPackage;
  const message = fd.get("message") || "";
  const recipients = "Bryanwrussell@gmail.com,Derekwrussell1@gmail.com";
  const timestamp = new Date().toISOString();

  const subject = `Brighton Workflow Automation Inquiry - ${company || name}`;
  const body = [
    "New website inquiry",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Company: ${company || "Not provided"}`,
    `Interest: ${packageType}`,
    "",
    "Message:",
    message,
  ].join("\n");

  const mailtoUrl = `mailto:${recipients}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipients)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const fileText = ["Brighton Workflow Automation Inquiry", `Saved: ${timestamp}`, `Recipients: ${recipients}`, "", body].join("\n");

  try {
    const saved = JSON.parse(localStorage.getItem("brightonInquiries") || "[]");
    saved.push({ savedAt: timestamp, recipients, subject, name, email, company, interest: packageType, message });
    localStorage.setItem("brightonInquiries", JSON.stringify(saved));
  } catch {}

  if (mailtoFallbackLink) mailtoFallbackLink.href = mailtoUrl;
  if (gmailFallbackLink) gmailFallbackLink.href = gmailUrl;
  if (downloadInquiryLink) {
    const file = new Blob([fileText], { type: "text/plain" });
    const safeName = (company || name || "inquiry").toString().trim().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
    downloadInquiryLink.href = URL.createObjectURL(file);
    downloadInquiryLink.download = `brighton-inquiry-${safeName || "submission"}.txt`;
  }

  mailtoFallback?.classList.add("is-visible");
  const win = window.open(gmailUrl, "_blank", "noopener");
  if (!win) window.location.href = mailtoUrl;
});

/* ─── Mobile hamburger menu ─── */
(function () {
  const hamburger = document.querySelector(".nav-hamburger");
  const mobileMenu = document.getElementById("mobile-menu");
  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    hamburger.classList.add("is-open");
    hamburger.setAttribute("aria-expanded", "true");
    mobileMenu.classList.add("is-open");
    mobileMenu.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeMenu() {
    hamburger.classList.remove("is-open");
    hamburger.setAttribute("aria-expanded", "false");
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  hamburger.addEventListener("click", () => {
    hamburger.classList.contains("is-open") ? closeMenu() : openMenu();
  });

  // Close when a menu link is tapped
  mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));

  // Close on Escape key
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
})();

// Mobile nav toggle
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => nav.classList.remove("open"))
  );
}

// Footer year
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// Fade-in on scroll
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("visible"));
}

// Hero name: letters drift away from the cursor and grow slightly.
// Mouse/trackpad only, and off for reduced-motion users.
(function repelLetters() {
  const el = document.querySelector("[data-repel]");
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  if (reduce || !fine) return;

  // Split text nodes into words of letter spans; leave element children (the brand square) intact.
  const letters = [];
  [...el.childNodes].forEach((node) => {
    if (node.nodeType !== Node.TEXT_NODE) {
      if (node.nodeType === Node.ELEMENT_NODE) letters.push({ el: node, x: 0, y: 0, s: 1 });
      return;
    }
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
      const word = document.createElement("span");
      word.className = "word";
      [...part].forEach((c) => {
        const ch = document.createElement("span");
        ch.className = "ch";
        ch.textContent = c;
        word.appendChild(ch);
        letters.push({ el: ch, x: 0, y: 0, s: 1 });
      });
      frag.appendChild(word);
    });
    node.replaceWith(frag);
  });
  el.setAttribute("aria-label", el.textContent);

  const RADIUS = 140, PUSH = 34, GROW = 0.14, LERP = 0.18;
  let mx = -9999, my = -9999, running = false;
  window.addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; if (!running) { running = true; requestAnimationFrame(tick); } }, { passive: true });
  document.addEventListener("pointerleave", () => { mx = my = -9999; });

  function tick() {
    let moving = false;
    letters.forEach((l) => {
      const r = l.el.getBoundingClientRect();
      const cx = r.left + r.width / 2 - l.x, cy = r.top + r.height / 2 - l.y;
      const dx = cx - mx, dy = cy - my, d = Math.hypot(dx, dy);
      let tx = 0, ty = 0, ts = 1;
      if (d < RADIUS) {
        const f = 1 - d / RADIUS;
        tx = (dx / (d || 1)) * PUSH * f;
        ty = (dy / (d || 1)) * PUSH * f;
        ts = 1 + GROW * f;
      }
      l.x += (tx - l.x) * LERP; l.y += (ty - l.y) * LERP; l.s += (ts - l.s) * LERP;
      if (Math.abs(tx - l.x) > 0.1 || Math.abs(ty - l.y) > 0.1 || Math.abs(ts - l.s) > 0.001) moving = true;
      l.el.style.transform = `translate(${l.x.toFixed(2)}px, ${l.y.toFixed(2)}px) scale(${l.s.toFixed(3)})`;
    });
    if (moving) requestAnimationFrame(tick); else running = false;
  }
})();

// Highlight current section in nav
const links = [...document.querySelectorAll('.nav a[href^="#"]')];
const sections = links
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);
if (sections.length && "IntersectionObserver" in window) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((a) =>
            a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id)
          );
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));
}

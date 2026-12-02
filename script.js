// Ostuni concept: dependency-free interactions.
(() => {
  const PHONE = "020 8788 7733";
  const RESERVE_URL = "https://www.ostunirestaurant.com/reservations.html"; // the restaurant's current booking page

  // Mobile menu: toggle, close on link tap, outside tap or Escape
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  const setMenu = (open) => { toggle.setAttribute("aria-expanded", String(open)); links.classList.toggle("open", open); };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", (e) => {
    if (!links.classList.contains("open") || links.contains(e.target) || toggle.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation(); setMenu(false);
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && links.classList.contains("open")) { setMenu(false); toggle.focus(); } });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Course tabs (WAI-ARIA tabs pattern with arrow keys)
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); select(next);
    });
  });

  // Booking request: date, guests and an evening time slot, then the quickest way to confirm
  const date = document.getElementById("b-date");
  date.min = new Date().toISOString().slice(0, 10);
  date.value = date.min;
  const times = document.getElementById("b-times");
  let chosen = "19:30";
  ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"].forEach((t) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = t; b.setAttribute("aria-pressed", String(t === chosen));
    b.addEventListener("click", () => { chosen = t; times.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); });
    times.appendChild(b);
  });
  const form = document.getElementById("booking");
  const summary = form.querySelector(".summary");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = !date.value || date.value < date.min;
    date.setAttribute("aria-invalid", String(bad));
    if (bad) { summary.textContent = "Please choose a date from today onwards."; return; }
    const nice = new Date(`${date.value}T12:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    const guests = document.getElementById("b-guests").value;
    summary.innerHTML = `<b>${guests} ${guests === "1" ? "guest" : "guests"}, ${nice} at ${chosen}.</b>
      <div class="opts"><a class="btn" href="tel:+442087887733">Call ${PHONE}</a><a href="${RESERVE_URL}" target="_blank" rel="noopener">or book online</a></div>`;
  });
})();

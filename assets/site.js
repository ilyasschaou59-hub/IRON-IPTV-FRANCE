document.documentElement.classList.add("js-enabled");

/* ---------------------------------------------------------- Mobile menu */
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
if (menuButton && nav) {
  const setOpen = (open) => {
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    nav.classList.toggle("is-open", open);
  };
  menuButton.addEventListener("click", () => setOpen(menuButton.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (event) => { if (event.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") setOpen(false); });
}

/* ------------------------------------------------------- Header on scroll */
const header = document.querySelector(".site-header");
if (header) {
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ------------------------------------------------------------ Reveal */
const revealItems = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && revealItems.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

/* ------------------------------------------- FAQ : un seul élément ouvert */
document.querySelectorAll(".faq-list").forEach((list) => {
  list.addEventListener("toggle", (event) => {
    if (event.target.open) {
      list.querySelectorAll("details[open]").forEach((d) => { if (d !== event.target) d.open = false; });
    }
  }, true);
});

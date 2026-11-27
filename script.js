"use strict";

/* PERSONALIZE HERE. These values are public: never put passwords or secrets here.
 * email: your public address, e.g. "yourname@example.com" (replace, don't use this example).
 * whatsapp: country code + number, digits only (no +, spaces or leading local zero).
 * cvUrl: relative path to your final PDF, e.g. "assets/my-cv.pdf".
 * Set cvIsStarter to false after replacing the supplied starter profile.
 */
const SITE = {
  email: "3c.creativedesign@gmail.com",
  whatsapp: "60173431347",
  whatsappMessage: "Hi 3c Creative Design, I would like to discuss a design project.",
  cvUrl: "assets/3c-creative-design-cv.pdf",
  cvIsStarter: true
};

document.documentElement.classList.add("js");

// Mobile navigation: disclosure pattern with Escape and outside-click support.
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#primary-nav");
function setMenu(open, returnFocus = false) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.querySelector("span").textContent = open ? "Close" : "Menu";
  nav.classList.toggle("is-open", open);
  if (returnFocus) menuToggle.focus();
}
menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link) return;
  setMenu(false);
  // Put keyboard focus in the chosen section rather than in the now-hidden menu.
  if (window.matchMedia("(max-width: 760px)").matches) {
    const section = document.querySelector(link.getAttribute("href"));
    if (section) { section.setAttribute("tabindex", "-1"); section.focus({ preventScroll: true }); }
  }
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") setMenu(false, true);
});
document.addEventListener("click", event => {
  if (!event.target.closest(".site-header") && menuToggle.getAttribute("aria-expanded") === "true") setMenu(false);
});
window.matchMedia("(min-width: 761px)").addEventListener("change", event => { if (event.matches) setMenu(false); });

// Gallery filtering uses real buttons; hidden cards leave the accessibility tree.
const filters = document.querySelector(".filters");
const cards = [...document.querySelectorAll(".project-card")];
const filterStatus = document.querySelector("#filter-status");
filters.hidden = false;
filters.addEventListener("click", event => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  const category = button.dataset.filter;
  filters.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  cards.forEach(card => { card.hidden = category !== "all" && card.dataset.category !== category; });
  const count = cards.filter(card => !card.hidden).length;
  filterStatus.textContent = `Showing ${count} ${category === "all" ? "" : category + " "}project placeholder${count === 1 ? "" : "s"}.`;
});

// Case-study content lives in HTML once. The modal reuses it, avoiding duplicate editing.
const dialog = document.querySelector("#project-dialog");
let dialogOpener = null;
function closeCase() { dialog.close(); }
document.querySelectorAll("[data-case]").forEach(link => {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const source = document.querySelector(link.getAttribute("href"));
    if (!source || typeof dialog.showModal !== "function") { if (source) source.open = true; return; }
    event.preventDefault();
    dialogOpener = link;
    const image = link.querySelector("img");
    document.querySelector("#dialog-image").src = image.getAttribute("src");
    document.querySelector("#dialog-image").alt = image.alt;
    document.querySelector("#dialog-title").textContent = link.querySelector("h3").textContent;
    document.querySelector("#dialog-category").textContent = source.querySelector("summary>span").textContent;
    document.querySelector("#dialog-body").replaceChildren(source.querySelector(".case-body").cloneNode(true));
    dialog.showModal();
    document.body.classList.add("modal-open");
    dialog.scrollTop = 0;
    dialog.querySelector(".dialog-close").focus();
  });
});
dialog.querySelector(".dialog-close").addEventListener("click", closeCase);
dialog.addEventListener("click", event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) closeCase();
});
dialog.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
  if (dialogOpener) dialogOpener.focus({ preventScroll: true });
});
dialog.querySelector(".dialog-contact").addEventListener("click", () => {
  closeCase();
  // The native close event restores the opener first; then focus the destination.
  requestAnimationFrame(() => {
    const contact = document.querySelector("#contact");
    contact.setAttribute("tabindex", "-1");
    contact.focus({ preventScroll: true });
  });
});
function revealHashCase() {
  const id = window.location.hash.slice(1);
  const target = document.getElementById(id);
  if (target && target.matches("details.case-item")) target.open = true;
}
revealHashCase();
window.addEventListener("hashchange", revealHashCase);

// Real destinations are only enabled when supplied. No fake contact details.
const contactNote = document.querySelector("#contact-note");
const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(SITE.email.trim());
const whatsappNumber = SITE.whatsapp.replace(/[\s()+-]/g, "");
const hasWhatsApp = /^[1-9]\d{6,14}$/.test(whatsappNumber);
function explainUnavailable(event) {
  event.preventDefault();
  contactNote.textContent = "This contact method hasn’t been added yet. Please check back once the portfolio owner adds their details.";
  contactNote.setAttribute("tabindex", "-1");
  contactNote.focus();
}
document.querySelectorAll("[data-email-link]").forEach(link => {
  if (hasEmail) {
    link.href = `mailto:${SITE.email.trim()}?subject=${encodeURIComponent("Design project enquiry")}`;
    link.removeAttribute("aria-disabled");
  } else link.addEventListener("click", explainUnavailable);
});
document.querySelectorAll("[data-whatsapp-link]").forEach(link => {
  if (hasWhatsApp) {
    link.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(SITE.whatsappMessage)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", "Chat with 3c Creative Design on WhatsApp (opens in a new tab)");
    link.removeAttribute("aria-disabled");
  } else link.addEventListener("click", explainUnavailable);
});
if (hasEmail && hasWhatsApp) contactNote.textContent = "Email opens your mail app. WhatsApp opens in a new tab.";
else if (hasEmail) contactNote.textContent = "Email opens your mail app. WhatsApp details are being added.";
else if (hasWhatsApp) contactNote.textContent = "WhatsApp opens in a new tab. Email details are being added.";
document.querySelectorAll("[data-cv-link]").forEach(link => { link.href = SITE.cvUrl; });
document.querySelectorAll("[data-cv-note]").forEach(note => {
  note.textContent = SITE.cvIsStarter ? "PDF · Starter profile; full career history to be added." : "PDF · Curriculum vitae";
});
document.querySelector("#year").textContent = new Date().getFullYear();

// Mark the current section without adding scroll listeners or hiding content.
if ("IntersectionObserver" in window) {
  const navLinks = [...nav.querySelectorAll("a")];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      navLinks.forEach(link => {
        if (link.getAttribute("href") === `#${entry.target.id}`) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
  }, { rootMargin: "-15% 0px -65% 0px", threshold: 0 });
  document.querySelectorAll("main section[id]").forEach(section => observer.observe(section));
}

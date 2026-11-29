"use strict";

/* PERSONALIZE HERE. These values are public: never put passwords or secrets here.
 * email: your public address, e.g. "yourname@example.com" (replace, don't use this example).
 * whatsapp: country code + number, digits only (no +, spaces or leading local zero).
 */
const SITE = {
  email: "3c.creativedesign@gmail.com",
  whatsapp: "60173431347",
  whatsappMessage: "Hi 3c Design, I would like to discuss a design project."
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
  if (window.matchMedia("(max-width: 1100px)").matches) {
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
window.matchMedia("(min-width: 1101px)").addEventListener("change", event => { if (event.matches) setMenu(false); });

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
  filterStatus.textContent = `Showing ${count} ${category === "all" ? "" : category + " "}project collection${count === 1 ? "" : "s"}.`;
});

// Gallery content is sourced from the HTML albums, which remain usable without JavaScript.
const dialog = document.querySelector("#project-dialog");
let dialogOpener = null;
let galleryImages = [];
let galleryIndex = 0;
const galleryImage = document.querySelector("#dialog-image");
const galleryThumbs = document.querySelector("#gallery-thumbs");
const supportsDialog = typeof dialog.showModal === "function";
if (supportsDialog) document.documentElement.classList.add("gallery-ready");
function showImage(index) {
  galleryIndex = (index + galleryImages.length) % galleryImages.length;
  const selected = galleryImages[galleryIndex];
  galleryImage.src = selected.src;
  galleryImage.alt = selected.alt;
  galleryImage.width = selected.width;
  galleryImage.height = selected.height;
  document.querySelector("#gallery-count").textContent = `${galleryIndex + 1} / ${galleryImages.length}`;
  document.querySelector("#gallery-caption").textContent = selected.alt;
  galleryThumbs.querySelectorAll("button").forEach((button, i) => button.setAttribute("aria-pressed", String(i === galleryIndex)));
}
function openGallery(source, opener) {
  dialogOpener = opener;
  galleryImages = [...source.querySelectorAll("[data-gallery-image]")].map(link => {
    const image = link.querySelector("img");
    return {src:link.getAttribute("href"), thumb:image.getAttribute("src"), alt:image.alt, width:image.width, height:image.height};
  });
  if (!galleryImages.length) return;
  document.querySelector("#dialog-title").textContent = source.dataset.title;
  document.querySelector("#dialog-category").textContent = source.dataset.folder;
  galleryThumbs.replaceChildren();
  galleryImages.forEach((item,index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", `Show image ${index+1}: ${item.alt}`);
    const image = document.createElement("img");
    image.src = item.thumb; image.alt = ""; image.loading = "lazy";
    image.width = item.width; image.height = item.height;
    button.append(image);
    button.addEventListener("click", () => showImage(index));
    galleryThumbs.append(button);
  });
  showImage(0);
  if (!dialog.open) dialog.showModal();
  document.body.classList.add("modal-open");
  dialog.scrollTop = 0;
  dialog.querySelector(".dialog-close").focus();
}
document.querySelectorAll("[data-project]").forEach(link => link.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const source = document.querySelector(link.getAttribute("href"));
  if (!supportsDialog) { source.open = true; return; }
  event.preventDefault();
  openGallery(source,link);
}));
document.querySelector("#gallery-prev").addEventListener("click", () => showImage(galleryIndex-1));
document.querySelector("#gallery-next").addEventListener("click", () => showImage(galleryIndex+1));
dialog.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault(); showImage(galleryIndex + (event.key === "ArrowLeft" ? -1 : 1));
  }
});
dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
});
dialog.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
  if (dialogOpener && !dialogOpener.closest("[hidden]")) dialogOpener.focus({preventScroll:true});
});
function revealHash() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (!target) return;
  if (target.matches("details.case-item")) target.open = true;
  if (target.matches("details.portfolio-album")) {
    if (supportsDialog) openGallery(target,document.querySelector(`[href="#${target.id}"]`));
    else target.open = true;
  }
}
revealHash();
window.addEventListener("hashchange", revealHash);

// Always show Malaysia time, irrespective of the visitor's local time zone.
const klClock = new Intl.DateTimeFormat("en-GB", {timeZone:"Asia/Kuala_Lumpur", hour:"2-digit", minute:"2-digit",hour12:false});
function updateClocks() {
  const now = new Date();
  document.querySelectorAll("[data-kl-time]").forEach(clock => {
    clock.dateTime = now.toISOString();
    clock.textContent = `${klClock.format(now)} MYT`;
    clock.title = "Kuala Lumpur · Malaysia Time (UTC+8)";
  });
}
updateClocks();
setInterval(updateClocks, 15000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) updateClocks(); });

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
    link.setAttribute("aria-label", "Chat with 3c Design on WhatsApp (opens in a new tab)");
    link.removeAttribute("aria-disabled");
  } else link.addEventListener("click", explainUnavailable);
});
if (hasEmail && hasWhatsApp) contactNote.textContent = "Email opens your mail app. WhatsApp opens in a new tab.";
else if (hasEmail) contactNote.textContent = "Email opens your mail app. WhatsApp details are being added.";
else if (hasWhatsApp) contactNote.textContent = "WhatsApp opens in a new tab. Email details are being added.";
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


// Attempt playback with sound. Never silently switch back to muted playback.
const featuredVideo = document.querySelector("#featured-video");
const soundPlayButton = document.querySelector(".video-play-sound");
if (featuredVideo && soundPlayButton) {
  featuredVideo.removeAttribute("muted");
  featuredVideo.muted = false;
  featuredVideo.defaultMuted = false;
  const status = document.querySelector(".video-play-status");
  async function playWithSound() {
    featuredVideo.muted = false;
    try { await featuredVideo.play(); soundPlayButton.hidden = true; status.textContent = ""; }
    catch { soundPlayButton.hidden = false; status.textContent = "Press Play video with sound to start playback."; }
  }
  soundPlayButton.addEventListener("click", playWithSound);
  featuredVideo.addEventListener("play", () => { soundPlayButton.hidden = true; status.textContent = ""; });
  function showVideoError() { soundPlayButton.hidden = true; status.classList.remove("sr-only"); status.textContent = "The video could not load. Please refresh the page or try again shortly."; }
  featuredVideo.addEventListener("error", showVideoError);
  featuredVideo.querySelector("source")?.addEventListener("error", showVideoError);
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  function applyMotionPreference() {
    if (motionPreference.matches) { featuredVideo.autoplay = false; featuredVideo.pause(); soundPlayButton.hidden = false; }
    else { featuredVideo.autoplay = true; playWithSound(); }
  }
  applyMotionPreference();
  motionPreference.addEventListener("change", applyMotionPreference);
}

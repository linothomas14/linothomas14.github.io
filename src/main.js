import {
  certificates,
  experiences,
  formalEducation,
  nonFormalEducation,
} from "./portfolio-data.js";

const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = themeToggle.querySelector(".theme-toggle-icon");
const savedTheme = window.localStorage.getItem("portfolio-theme");

function setTheme(theme) {
  const nextTheme = theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  themeToggle.setAttribute("aria-pressed", String(theme === "light"));
  themeIcon.textContent = theme === "dark" ? "☼" : "☾";
}

setTheme(savedTheme === "light" ? "light" : "dark");
themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  window.localStorage.setItem("portfolio-theme", nextTheme);
  setTheme(nextTheme);
});

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createTimelineVisual(item, title) {
  const visual = createElement("div", "timeline-visual");

  if (item.logo) {
    const image = createElement("img");
    image.src = item.logo;
    image.alt = item.logoAlt ?? `${title} logo`;
    visual.append(image);
  }
  visual.append(createElement("span"));

  return visual;
}

function createExperiencePosition(position) {
  const article = createElement("article", "experience-position");
  const heading = createElement("div", "position-heading");
  heading.append(createElement("h4", "position-role", position.role));
  if (position.period) {
    heading.append(createElement("p", "position-period", position.period));
  }
  article.append(heading);

  if (position.employmentType) {
    article.append(createElement("p", "position-detail", position.employmentType));
  }
  if (position.location) {
    article.append(createElement("p", "position-detail", position.location));
  }
  if (position.technology) {
    article.append(createElement("p", "tech-stack", position.technology));
  }
  if (position.description) {
    article.append(createElement("p", "description", position.description));
  }
  if (position.highlights) {
    if (!Array.isArray(position.highlights)) {
      throw new Error(`Highlights for "${position.role}" must be an array.`);
    }

    const highlights = createElement("ul", "position-highlights");
    position.highlights.forEach((highlight) => {
      highlights.append(createElement("li", "", highlight));
    });
    article.append(highlights);
  }

  return article;
}

function createExperienceGroup(company) {
  if (!Array.isArray(company.positions)) {
    throw new Error(`Positions for "${company.organization}" must be an array.`);
  }

  const article = createElement("article", "timeline-item experience-group reveal");
  const visual = createTimelineVisual(company, company.organization);
  const content = createElement("div", "experience-company");
  content.append(createElement("h3", "", company.organization));

  if (company.duration || company.location) {
    const companyMeta = createElement("div", "company-meta");
    if (company.duration) {
      companyMeta.append(createElement("p", "company-duration", company.duration));
    }
    if (company.location) {
      companyMeta.append(createElement("p", "company-location", company.location));
    }
    content.append(companyMeta);
  }

  const positions = createElement("div", "position-list");
  company.positions.forEach((position) => {
    positions.append(createExperiencePosition(position));
  });
  content.append(positions);

  article.append(visual, content);
  return article;
}

function createTimelineItem(item) {
  const article = createElement("article", "timeline-item reveal");
  const visual = createTimelineVisual(item, item.organization ?? item.institution);
  const content = createElement("div");
  content.append(createElement("h3", "", item.organization ?? item.institution));

  const meta = createElement("p", "meta");
  const metaItems = [item.program, item.period].filter(Boolean);
  metaItems.forEach((value, index) => {
    if (index > 0) meta.append(createElement("b", "", "•"));
    meta.append(
      index === 0 && item.program
        ? createElement("i", "", value)
        : document.createTextNode(value),
    );
  });
  content.append(meta);

  if (item.description) {
    content.append(createElement("p", "description", item.description));
  }

  article.append(visual, content);
  return article;
}

function createCertificateLogo(certificate, className) {
  if (!certificate.logo) return null;

  const image = createElement("img", className);
  image.src = certificate.logo;
  image.alt = `${certificate.issuer} logo`;
  return image;
}

function createCredentialAction(certificate, className) {
  if (certificate.credentialUrl) {
    const link = createElement("a", className, "View credential ↗");
    link.href = certificate.credentialUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  const button = createElement("button", className, "View credential ↗");
  button.dataset.notice = "Add your certificate credential link here.";
  return button;
}

function createFeaturedCertificate(certificate) {
  const article = createElement("article", "certificate-featured-card reveal");
  const logo = createCertificateLogo(certificate, "certificate-featured-logo");
  if (logo) article.append(logo);

  const content = createElement("div", "certificate-featured-content");
  content.append(
    createElement("h3", "", certificate.title),
    createElement(
      "p",
      "certificate-featured-meta",
      certificate.issued
        ? `${certificate.issuer} · ${certificate.issued}`
        : `Issued by ${certificate.issuer}`,
    ),
  );
  article.append(
    content,
    createElement("span", "certificate-featured-badge", "Featured credential"),
    createCredentialAction(certificate, "certificate-featured-action"),
  );
  return article;
}

function createCertificateRow(certificate, index) {
  const article = createElement("article", "certificate-row reveal");
  const info = createElement("div", "certificate-row-info");
  const issuer = createElement("div", "certificate-row-issuer");
  const logo = createCertificateLogo(certificate, "certificate-row-logo");
  if (logo) issuer.append(logo);
  issuer.append(createElement("span", "", certificate.issuer));
  info.append(issuer, createElement("h3", "", certificate.title));

  article.append(
    createElement("span", "certificate-row-number", String(index + 1).padStart(2, "0")),
    info,
  );
  if (certificate.issued) {
    article.append(createElement("span", "certificate-row-issued", certificate.issued));
  }
  article.append(createCredentialAction(certificate, "certificate-row-action"));
  return article;
}

const contentLists = {
  experiences,
  formalEducation,
  nonFormalEducation,
  certificates,
};

document.querySelectorAll("[data-list]").forEach((list) => {
  const items = contentLists[list.dataset.list];
  if (!Array.isArray(items)) {
    throw new Error(`No portfolio data found for "${list.dataset.list}".`);
  }

  if (list.dataset.list === "certificates") {
    const featured = list.querySelector(".certificate-featured");
    const rows = list.querySelector(".certificate-list");
    items.forEach((item, index) => {
      if (item.featured) featured.append(createFeaturedCertificate(item));
      rows.append(createCertificateRow(item, index));
    });
    return;
  }

  items.forEach((item) => {
    list.append(
      list.dataset.list === "experiences"
        ? createExperienceGroup(item)
        : createTimelineItem(item),
    );
  });
});

const certificateViewport = document.querySelector("#certificate-list-viewport");
const certificateList = document.querySelector("#certificate-list");
const certificateToggle = document.querySelector(".certificate-toggle");
const certificateRows = [...certificateList.children];
const visibleCertificateCount = 2;

if (certificateRows.length > visibleCertificateCount) {
  let certificatesExpanded = false;
  const toggleLabel = certificateToggle.querySelector(".certificate-toggle-label");

  certificateToggle.hidden = false;
  certificateViewport.classList.add("is-collapsed");

  const updateCertificateListHeight = () => {
    if (certificatesExpanded) {
      certificateViewport.style.maxHeight = `${certificateList.scrollHeight}px`;
      return;
    }

    const nextRow = certificateRows[visibleCertificateCount];
    const nextRowTop =
      nextRow.getBoundingClientRect().top - certificateList.getBoundingClientRect().top;
    certificateViewport.style.maxHeight = `${Math.ceil(nextRowTop + 36)}px`;
  };

  certificateToggle.addEventListener("click", () => {
    certificatesExpanded = !certificatesExpanded;
    certificateViewport.classList.toggle("is-collapsed", !certificatesExpanded);
    certificateToggle.setAttribute("aria-expanded", String(certificatesExpanded));
    toggleLabel.textContent = certificatesExpanded
      ? "Show fewer certificates"
      : "Show all certificates";
    updateCertificateListHeight();
  });

  window.addEventListener("resize", updateCertificateListHeight);
  updateCertificateListHeight();
}

const navLinks = [...document.querySelectorAll(".nav-link[href^='#']")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);
const toast = document.querySelector(".toast");
let toastTimer;

function showNotice(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

document.querySelectorAll("[data-notice]").forEach((button) => {
  button.addEventListener("click", () => showNotice(button.dataset.notice));
});

document.querySelectorAll("[data-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    document.getElementById(button.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
  });
});

const contactSpeedDial = document.querySelector("#contact-speed-dial");
const contactSpeedDialTrigger = document.querySelector(".contact-speed-dial-trigger");
const contactSpeedDialActions = document.querySelector("#contact-speed-dial-actions");
const emailAction = document.querySelector(".email-action");
const emailCopyToast = document.querySelector(".email-copy-toast");
const contactEmail = "linolowlevel@gmail.com";
let emailCopyTimer;

function setContactSpeedDialOpen(open) {
  contactSpeedDial.classList.toggle("is-expanded", open);
  contactSpeedDialTrigger.setAttribute("aria-expanded", String(open));
  contactSpeedDialTrigger.setAttribute(
    "aria-label",
    open ? "Close contact links" : "Open contact links",
  );
  contactSpeedDialActions.setAttribute("aria-hidden", String(!open));
  contactSpeedDialActions.inert = !open;

  if (!open && contactSpeedDialActions.contains(document.activeElement)) {
    contactSpeedDialTrigger.focus();
  }
}

contactSpeedDialTrigger.addEventListener("click", () => {
  setContactSpeedDialOpen(
    contactSpeedDialTrigger.getAttribute("aria-expanded") !== "true",
  );
});

document.addEventListener("pointerdown", (event) => {
  if (!contactSpeedDial.contains(event.target)) setContactSpeedDialOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    contactSpeedDialTrigger.getAttribute("aria-expanded") === "true"
  ) {
    setContactSpeedDialOpen(false);
    contactSpeedDialTrigger.focus();
  }
});

emailAction.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(contactEmail);
    emailCopyToast.textContent = "Copied!";
  } catch (error) {
    console.error("Could not copy the contact email to the clipboard.", error);
    emailCopyToast.textContent = "Copy failed";
  }

  emailAction.classList.add("copy-feedback");
  window.clearTimeout(emailCopyTimer);
  emailCopyTimer = window.setTimeout(
    () => emailAction.classList.remove("copy-feedback"),
    2000,
  );
});

const siteHeader = document.querySelector(".site-header");

function updateActiveNavigation() {
  const activationPoint = siteHeader.offsetHeight + 40;
  let activeSection = sections[0];

  for (const section of sections) {
    if (section.getBoundingClientRect().top > activationPoint) break;
    activeSection = section;
  }

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${activeSection.id}`;
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.12 },
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

function updateHeaderOnScroll() {
  siteHeader.classList.toggle("scrolled", window.scrollY > 8);
  updateActiveNavigation();
}

window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
window.addEventListener("resize", updateActiveNavigation);
updateHeaderOnScroll();

document.getElementById("year").textContent = new Date().getFullYear();

const typingText = document.querySelector(".typing-text");
const names = ["YULYANO THOMAS D.", "LINO THOMAS"];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typingText && !reducedMotion && !window.matchMedia("(max-width: 520px)").matches) {
  let nameIndex = 0;
  let characterIndex = names[0].length;
  let deleting = true;

  function typeName() {
    const currentName = names[nameIndex];

    if (deleting) {
      characterIndex -= 1;
      typingText.textContent = currentName.slice(0, characterIndex);

      if (characterIndex === 0) {
        deleting = false;
        nameIndex = (nameIndex + 1) % names.length;
        window.setTimeout(typeName, 450);
        return;
      }
    } else {
      characterIndex += 1;
      typingText.textContent = names[nameIndex].slice(0, characterIndex);

      if (characterIndex === names[nameIndex].length) {
        deleting = true;
        window.setTimeout(typeName, 1800);
        return;
      }
    }

    window.setTimeout(typeName, deleting ? 55 : 95);
  }

  window.setTimeout(typeName, 1800);
}

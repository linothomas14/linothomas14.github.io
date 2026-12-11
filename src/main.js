import {
  certificates,
  experiences,
  formalEducation,
  nonFormalEducation,
} from "./portfolio-data.js";

const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = themeToggle.querySelector(".theme-toggle-icon");
const themeLabel = themeToggle.querySelector(".theme-toggle-label");
const savedTheme = window.localStorage.getItem("portfolio-theme");

function setTheme(theme) {
  const nextTheme = theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  themeToggle.setAttribute("aria-pressed", String(theme === "light"));
  themeIcon.textContent = theme === "dark" ? "☼" : "☾";
  themeLabel.textContent = `${nextTheme[0].toUpperCase()}${nextTheme.slice(1)} mode`;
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

function createCertificateCard(certificate, index) {
  const article = createElement("article", "certificate-card reveal");
  article.append(
    createElement("div", "certificate-icon", String(index + 1).padStart(2, "0")),
    createElement("p", "certificate-issuer", certificate.issuer),
    createElement("h3", "", certificate.title),
    createElement("p", "", certificate.description),
  );

  const footer = createElement("div", "certificate-footer");
  footer.append(createElement("span", "", certificate.issued));

  if (certificate.credentialUrl) {
    const link = createElement("a", "certificate-link", "View credential ↗");
    link.href = certificate.credentialUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    footer.append(link);
  } else {
    const button = createElement("button", "", "View credential ↗");
    button.dataset.notice = "Add your certificate credential link here.";
    footer.append(button);
  }

  article.append(footer);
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

  items.forEach((item, index) => {
    if (list.dataset.list === "experiences") {
      list.append(createExperienceGroup(item));
    } else if (list.dataset.list === "certificates") {
      list.append(createCertificateCard(item, index));
    } else {
      list.append(createTimelineItem(item));
    }
  });
});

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
const names = ["YULYANO THOMAS DJAYA.", "LINO THOMAS."];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typingText && !reducedMotion) {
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

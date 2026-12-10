const root = document.body.dataset.root ?? "";

export function url(target) {
  return new URL(root + target, document.baseURI).href;
}

async function fetchJson(target) {
  const response = await fetch(url(target));
  if (!response.ok) {
    throw new Error(`Could not load ${target} (${response.status})`);
  }
  return response.json();
}

export const site = await (async () => {
  try {
    return await fetchJson("data/site.json");
  } catch (error) {
    console.error(error);
    return null;
  }
})();

function titleFromDocument() {
  return document.title.split(" | ").pop() || "";
}

export const siteTitle = site?.title || titleFromDocument();

export const models = await (async () => {
  let index = [];
  try {
    index = await fetchJson("data/models/index.json");
  } catch (error) {
    console.error(error);
  }

  const loaded = await Promise.all(
    index.map(async (id) => {
      try {
        return await fetchJson(`data/models/${id}.json`);
      } catch (error) {
        console.error(error);
        return null;
      }
    }),
  );

  return loaded.filter(Boolean);
})();

export const accessories = await (async () => {
  try {
    return await fetchJson("data/accessories.json");
  } catch (error) {
    console.error(error);
    return [];
  }
})();

export const paths = {
  home: url(""),
  guide: url("guide/"),
  about: url("about/"),
  credits: url("credits/"),
  support: url("support/"),
  feedback: url("feedback/"),
};

export function isTodo(value) {
  return (
    value === null ||
    value === undefined ||
    (typeof value === "string" && (value.trim() === "" || value === "TODO(user)"))
  );
}

export function emptyState(message) {
  const paragraph = document.createElement("p");
  paragraph.className = "empty-state";
  const label = document.createElement("span");
  label.className = "empty-state-label";
  label.textContent = "Not added yet";
  paragraph.append(label, document.createTextNode(` ${message}`));
  return paragraph;
}

export function textOrEmpty(value, message) {
  if (isTodo(value)) {
    return emptyState(message);
  }
  const paragraph = document.createElement("p");
  paragraph.textContent = String(value);
  return paragraph;
}

export function createSupportCard() {
  const section = document.createElement("section");
  section.className = "support-card";
  section.setAttribute("aria-label", "Support this project");
  if (isTodo(site?.support_card)) {
    section.append(emptyState("Support text is not written yet."));
  } else {
    const sentence = document.createElement("p");
    sentence.textContent = site.support_card;
    section.append(sentence);
  }

  const goal = site?.goal;
  if (goal && Number.isFinite(goal.full_usd) && goal.full_usd > 0) {
    const raised = Number.isFinite(goal.raised_usd) ? goal.raised_usd : 0;
    const minimum = Number.isFinite(goal.min_usd) ? goal.min_usd : 0;
    const full = goal.full_usd;
    const fillPercent = Math.max(0, Math.min(100, (raised / full) * 100));
    const markerPercent = Math.max(0, Math.min(100, (minimum / full) * 100));

    const bar = document.createElement("div");
    bar.className = "goal-bar";
    bar.setAttribute("role", "img");
    bar.setAttribute(
      "aria-label",
      `Raised ${raised} of ${full} US dollars. Minimum goal ${minimum}.`,
    );

    const fill = document.createElement("span");
    fill.className = "goal-fill";
    fill.style.width = `${fillPercent}%`;

    const marker = document.createElement("span");
    marker.className = "goal-marker";
    marker.style.left = `${markerPercent}%`;

    bar.append(fill, marker);
    section.append(bar);

    const amounts = document.createElement("p");
    amounts.className = "goal-text";
    amounts.textContent = `Raised $${raised} of $${full}. Minimum goal $${minimum}.`;
    section.append(amounts);
  }

  const link = document.createElement("a");
  link.href = paths.support;
  link.textContent = "See how to support";
  section.append(link);
  return section;
}

export function mountSupportCards() {
  document.querySelectorAll("[data-support-card-slot]").forEach((slot) => {
    if (slot.dataset.mounted === "true") {
      return;
    }
    slot.append(createSupportCard());
    slot.dataset.mounted = "true";
  });
}

function createSkipLink() {
  const link = document.createElement("a");
  link.className = "skip-link";
  link.href = "#main";
  link.textContent = "Skip to main content";
  return link;
}

function createHeader() {
  const header = document.createElement("header");
  header.className = "site-header";

  const inner = document.createElement("div");
  inner.className = "site-header-inner";

  const brand = document.createElement("a");
  brand.className = "brand";
  brand.href = paths.home;
  brand.textContent = siteTitle;

  const nav = document.createElement("nav");
  nav.className = "site-nav";
  nav.setAttribute("aria-label", "Main");

  const page = document.body.dataset.page || "";
  const items = [
    ["guide", "Guide", paths.guide],
    ["about", "About", paths.about],
    ["credits", "Credits", paths.credits],
    ["support", "Support", paths.support],
    ["feedback", "Feedback", paths.feedback],
  ];

  for (const [key, label, href] of items) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    if (key === page) {
      link.setAttribute("aria-current", "page");
    }
    nav.append(link);
  }

  const themeToggle = document.createElement("button");
  themeToggle.type = "button";
  themeToggle.className = "theme-toggle";

  function currentTheme() {
    return document.documentElement.dataset.theme || "light";
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem("simplesplitkeyboard-theme", theme);
    } catch (error) {
      console.error("Could not save the theme preference.", error);
    }
  }

  function updateThemeToggle() {
    const theme = currentTheme();
    const targetTheme = theme === "dark" ? "light" : "dark";
    themeToggle.textContent = `Switch to ${targetTheme} mode`;
    themeToggle.setAttribute("aria-label", `Switch to ${targetTheme} mode`);
  }

  themeToggle.addEventListener("click", () => {
    applyTheme(currentTheme() === "dark" ? "light" : "dark");
    updateThemeToggle();
  });

  applyTheme(currentTheme());
  updateThemeToggle();
  inner.append(brand, nav, themeToggle);
  header.append(inner);
  return header;
}

function createFooter() {
  const footer = document.createElement("footer");
  footer.className = "site-footer";

  const inner = document.createElement("div");
  inner.className = "site-footer-inner";

  const links = document.createElement("p");
  links.className = "footer-links";

  if (site?.repo) {
    const repository = document.createElement("a");
    repository.href = `https://github.com/${site.repo}`;
    repository.textContent = "Repository";
    links.append(repository, document.createTextNode(" "));
  }

  const support = document.createElement("a");
  support.href = paths.support;
  support.textContent = "Support this project";
  links.append(support);

  const license = document.createElement("p");
  license.className = "footer-license";
  license.append(
    document.createTextNode(
      "Site code is MIT. Guide text and site copy are CC BY-NC 4.0. Keyboard files keep the licenses listed in Credits; see ",
    ),
  );
  const credits = document.createElement("a");
  credits.href = paths.credits;
  credits.textContent = "Credits";
  license.append(credits, document.createTextNode("."));

  inner.append(links, license);
  footer.append(inner);
  return footer;
}

function replaceTodoBlocks() {
  document.querySelectorAll("[data-todo]").forEach((element) => {
    element.replaceWith(emptyState("This page copy is not written yet."));
  });
}

function handleInPageLinks() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) {
      return;
    }

    const href = link.getAttribute("href");
    if (!href || href === "#" || href.startsWith("#/") || !href.startsWith("#")) {
      return;
    }

    const target = document.getElementById(href.slice(1));
    if (!target) {
      return;
    }

    event.preventDefault();
    if (!target.hasAttribute("tabindex")) {
      target.setAttribute("tabindex", "-1");
    }
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  });
}

async function initGuideEntry() {
  const list = document.querySelector("[data-guide-list]");
  if (!list) {
    return;
  }

  try {
    const entries = await fetchJson("content/guide/index.json");
    for (const entry of entries) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = `${paths.guide}#${entry.slug}`;
      link.textContent = entry.title;
      item.append(link);
      list.append(item);
    }
  } catch (error) {
    console.error(error);
    const section = list.closest("[data-guide-entry]");
    if (section) {
      section.hidden = true;
    }
  }
}

export function setPageTitle(pageTitle) {
  document.title = pageTitle ? `${pageTitle} | ${siteTitle}` : siteTitle;
}

export function focusHeading(heading) {
  if (!heading) {
    return;
  }
  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

const main = document.getElementById("main");
if (main && !main.hasAttribute("tabindex")) {
  main.setAttribute("tabindex", "-1");
}

if (!document.querySelector(".site-header")) {
  document.body.prepend(createSkipLink());
  document.body.insertBefore(createHeader(), main || document.body.firstChild);
  document.body.append(createFooter());
}

replaceTodoBlocks();
mountSupportCards();
handleInPageLinks();
await initGuideEntry();

import { marked } from "../vendor/marked/12.0.2/marked.esm.js";
import { emptyState } from "./shell.js?v=2";

const sectionList = document.getElementById("guide-sections");
const content = document.getElementById("guide-content");

function guideUrl(path) {
  return new URL(`../../content/guide/${path}`, import.meta.url);
}

function stripFirstHeading(markdown) {
  return markdown.replace(/^#\s+.*(?:\r?\n)?/, "");
}

function focusHashSection() {
  const id = decodeURIComponent(location.hash.replace(/^#/, ""));
  if (!id || id.startsWith("/")) {
    return;
  }
  const target = document.getElementById(id);
  if (!target) {
    return;
  }
  target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start" });
}

async function renderGuide() {
  if (!sectionList || !content) {
    return;
  }

  let entries = [];
  try {
    const response = await fetch(guideUrl("index.json"));
    if (!response.ok) {
      throw new Error(`Could not load the guide index (${response.status})`);
    }
    entries = await response.json();
  } catch (error) {
    console.error(error);
    content.append(emptyState("The guide sections could not load."));
    return;
  }

  const nav = document.createElement("nav");
  nav.className = "guide-sections";
  nav.setAttribute("aria-label", "Guide sections");

  const navTitle = document.createElement("h2");
  navTitle.textContent = "Sections";
  const navList = document.createElement("ol");
  nav.append(navTitle, navList);
  sectionList.append(nav);

  for (const entry of entries) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${entry.slug}`;
    link.textContent = entry.title;
    item.append(link);
    navList.append(item);

    const section = document.createElement("section");
    section.className = "guide-section";
    section.id = entry.slug;

    const heading = document.createElement("h2");
    heading.textContent = entry.title;
    section.append(heading);

    try {
      const response = await fetch(guideUrl(entry.file));
      if (!response.ok) {
        throw new Error(`Could not load ${entry.file} (${response.status})`);
      }
      const markdown = stripFirstHeading(await response.text()).trim();
      if (!markdown || markdown === "TODO(user)") {
        section.append(emptyState("This section is not written yet."));
      } else {
        const body = document.createElement("div");
        body.className = "prose";
        body.innerHTML = marked.parse(markdown);
        section.append(body);
      }
    } catch (error) {
      console.error(error);
      section.append(emptyState("This section could not load."));
    }

    content.append(section);
  }

  focusHashSection();
}

window.addEventListener("hashchange", () => {
  if (!location.hash.startsWith("#/")) {
    focusHashSection();
  }
});

renderGuide();

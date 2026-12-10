import {
  site,
  models,
  emptyState,
  isTodo,
  mountSupportCards,
  setPageTitle,
  focusHeading,
} from "./shell.js?v=3";

const homeView = document.getElementById("home-view");
const workspaceView = document.getElementById("workspace-view");
const view = document.getElementById("view");
const sidebar = document.getElementById("sidebar");
const sidebarTree = document.getElementById("sidebar-tree");
const sidebarToggle = document.getElementById("sidebar-toggle");
const sidebarClose = document.getElementById("sidebar-close");
const modelGrid = document.getElementById("model-grid");

let activeViewer = null;
let viewerRequest = 0;

function destroyActiveViewer() {
  viewerRequest += 1;
  activeViewer?.destroy();
  activeViewer = null;
}

const STATUS_LABELS = {
  tested_by_me: "Tested by the owner",
  community_tested: "Community tested",
  untested: "Untested",
  wanted: "Wanted",
};

const SIDE_LABELS = {
  left: "Left",
  right: "Right",
  both: "Both",
};

function paragraph(text, className = "") {
  const element = document.createElement("p");
  if (className) {
    element.className = className;
  }
  element.textContent = text;
  return element;
}

function statusBadge(status) {
  const badge = document.createElement("span");
  badge.className = `status-badge status-${status}`;
  const mark = document.createElement("span");
  mark.className = "status-mark";
  mark.setAttribute("aria-hidden", "true");
  badge.append(mark, document.createTextNode(STATUS_LABELS[status] || status));
  return badge;
}

function issueUrl(template, title, label) {
  if (!site?.repo) {
    return null;
  }
  const params = new URLSearchParams({ template, title, labels: label });
  return `https://github.com/${site.repo}/issues/new?${params.toString()}`;
}

function externalLink(href, text) {
  if (isTodo(href)) {
    return null;
  }
  const link = document.createElement("a");
  link.href = href;
  link.textContent = text;
  return link;
}

function inlineEmpty(text) {
  const span = document.createElement("span");
  span.className = "empty-inline";
  span.textContent = text;
  return span;
}

function renderModelGrid() {
  modelGrid.replaceChildren();

  if (models.length === 0) {
    modelGrid.append(emptyState("No models are loaded."));
    return;
  }

  for (const model of models) {
    const tile = document.createElement("a");
    tile.className = "model-tile";
    tile.href = `#/${model.id}`;

    const media = document.createElement("div");
    media.className = "model-tile-media";

    const placeholder = document.createElement("span");
    placeholder.className = "model-tile-placeholder";
    placeholder.textContent = model.name;
    media.append(placeholder);

    if (!isTodo(model.image)) {
      const image = document.createElement("img");
      image.alt = "";
      image.loading = "lazy";
      image.src = new URL(model.image, document.baseURI).href;
      image.addEventListener("error", () => image.remove());
      media.append(image);
    }

    const body = document.createElement("div");
    body.className = "model-tile-body";

    const name = document.createElement("span");
    name.className = "model-tile-name";
    name.textContent = model.name;

    const keys = document.createElement("span");
    keys.className = "model-tile-keys";
    if (typeof model.keys === "number" || typeof model.keys === "string") {
      keys.textContent = `${model.keys} keys`;
    } else if (model.variants?.length > 0) {
      keys.textContent = `${model.variants.length} variants`;
    } else {
      keys.textContent = "Key count not set";
      keys.classList.add("empty-inline");
    }

    body.append(name, keys);
    tile.append(media, body);
    modelGrid.append(tile);
  }
}

function renderSidebar(currentModelId = null, currentVariantId = null) {
  sidebarTree.replaceChildren();

  for (const model of models) {
    const item = document.createElement("li");
    item.className = "sidebar-model-item";

    const modelLink = document.createElement("a");
    modelLink.className = "sidebar-model";
    modelLink.href = `#/${model.id}`;
    modelLink.textContent = model.name;
    if (model.id === currentModelId) {
      modelLink.classList.add("current-model");
    }
    if (model.id === currentModelId && !currentVariantId) {
      modelLink.setAttribute("aria-current", "page");
    }
    item.append(modelLink);

    if (Array.isArray(model.variants) && model.variants.length > 0) {
      const variants = document.createElement("ul");
      variants.className = "sidebar-variants";

      for (const variant of model.variants) {
        const variantItem = document.createElement("li");
        const variantLink = document.createElement("a");
        variantLink.href = `#/${model.id}/${variant.id}`;
        variantLink.textContent = variant.name;
        if (model.id === currentModelId && variant.id === currentVariantId) {
          variantLink.setAttribute("aria-current", "page");
        }
        variantItem.append(variantLink);
        variants.append(variantItem);
      }

      item.append(variants);
    }

    sidebarTree.append(item);
  }
}

function openDrawer() {
  sidebar.classList.add("open");
  sidebarToggle.setAttribute("aria-expanded", "true");
  const firstLink = sidebar.querySelector("nav a");
  if (firstLink) {
    firstLink.focus();
  }
}

function closeDrawer(returnFocus = true) {
  const wasOpen = sidebar.classList.contains("open");
  sidebar.classList.remove("open");
  sidebarToggle.setAttribute("aria-expanded", "false");
  if (
    wasOpen &&
    returnFocus &&
    window.matchMedia("(max-width: 899px)").matches
  ) {
    sidebarToggle.focus();
  }
}

function showHome() {
  homeView.hidden = false;
  workspaceView.hidden = true;
}

function showWorkspace() {
  homeView.hidden = true;
  workspaceView.hidden = false;
}

function renderHome(focus = false) {
  destroyActiveViewer();
  showHome();
  setPageTitle("");
  if (focus) {
    focusHeading(document.getElementById("home-title"));
  }
}

function renderModelView(model) {
  destroyActiveViewer();
  showWorkspace();
  renderSidebar(model.id);

  const article = document.createElement("article");
  article.className = "model-view";

  const heading = document.createElement("h1");
  heading.textContent = model.name;
  article.append(heading);

  article.append(
    isTodo(model.summary)
      ? emptyState("Model summary is not written yet.")
      : paragraph(model.summary, "lede"),
  );

  const variantsHeading = document.createElement("h2");
  variantsHeading.textContent = "Variants";
  article.append(variantsHeading);

  if (!Array.isArray(model.variants) || model.variants.length === 0) {
    article.append(emptyState("No variants are listed for this model."));
  } else {
    const grid = document.createElement("div");
    grid.className = "variant-grid";

    for (const variant of model.variants) {
      const card = document.createElement("a");
      card.className = "variant-card";
      card.href = `#/${model.id}/${variant.id}`;

      const media = document.createElement("div");
      media.className = "variant-card-media";
      const placeholder = document.createElement("span");
      placeholder.className = "variant-card-placeholder";
      placeholder.textContent = variant.name;
      media.append(placeholder);

      if (!isTodo(variant.image)) {
        const image = document.createElement("img");
        image.alt = "";
        image.loading = "lazy";
        image.src = new URL(variant.image, document.baseURI).href;
        image.addEventListener("error", () => image.remove());
        media.append(image);
      }

      card.append(media);

      const top = document.createElement("div");
      top.className = "variant-card-top";

      const name = document.createElement("h3");
      name.textContent = variant.name;
      top.append(name, statusBadge(variant.status));
      card.append(top);

      card.append(
        isTodo(variant.summary)
          ? emptyState("Variant summary is not written yet.")
          : paragraph(variant.summary, "variant-summary"),
      );

      grid.append(card);
    }

    article.append(grid);
  }

  view.replaceChildren(article);
  setPageTitle(model.name);
  focusHeading(heading);
}

function fileMeta(file) {
  const side = SIDE_LABELS[file.side] || file.side || "Side not set";
  const format = file.format ? file.format.toUpperCase() : "Format not set";
  const size = Number.isFinite(file.size_kb)
    ? `${file.size_kb} KB`
    : "Size not set";
  return `${side}, ${format}, ${size}`;
}

function fileCredit(file) {
  const credit = document.createElement("p");
  credit.className = "file-credit";
  credit.append(document.createTextNode("By "));

  const authorLink = externalLink(file.author_url, file.author);
  if (isTodo(file.author)) {
    credit.append(inlineEmpty("Author not added yet"));
  } else if (authorLink) {
    credit.append(authorLink);
  } else {
    credit.append(document.createTextNode(file.author));
  }

  if (file.modified_by_us === true) {
    const note = file.modification_note || "Modified by kathiravanbtm";
    credit.append(document.createTextNode(`. ${note}`));
  }

  credit.append(document.createTextNode(". License: "));
  const licenseLink = externalLink(file.license_url, file.license);
  if (isTodo(file.license)) {
    credit.append(inlineEmpty("License not added yet"));
  } else if (licenseLink) {
    credit.append(licenseLink);
  } else {
    credit.append(document.createTextNode(file.license));
  }

  credit.append(document.createTextNode(". "));
  const sourceLink = externalLink(file.source_url, "Original source");
  if (sourceLink) {
    credit.append(sourceLink);
  } else {
    credit.append(inlineEmpty("Source not added yet"));
  }

  credit.append(
    document.createTextNode(
      file.hosted
        ? ". Hosted copy."
        : ". Linked to the original listing.",
    ),
  );
  return credit;
}

function renderFile(file, selectedFileId) {
  const item = document.createElement("li");
  item.className = "file-item";
  if (file.id === selectedFileId) {
    item.classList.add("is-selected");
    item.setAttribute("aria-current", "true");
  }

  const top = document.createElement("div");
  top.className = "file-top";

  const label = document.createElement("span");
  label.className = "file-name";
  const fileLink = externalLink(
    file.url,
    file.hosted ? `Download ${file.label}` : file.label,
  );
  if (fileLink) {
    if (file.hosted) {
      fileLink.setAttribute("download", "");
    }
    label.append(fileLink);
  } else {
    label.textContent = file.label;
  }

  const meta = document.createElement("span");
  meta.className = "file-meta";
  meta.textContent = fileMeta(file);

  top.append(label, meta);
  item.append(top, fileCredit(file));
  return item;
}

function renderFiles(variant, selectedFileId) {
  const section = document.createElement("section");
  section.className = "variant-section";
  const heading = document.createElement("h2");
  heading.textContent = "Files";
  section.append(heading);

  if (!Array.isArray(variant.files) || variant.files.length === 0) {
    section.append(emptyState("No files are listed for this variant yet."));
    return section;
  }

  const groups = [
    ["case", "Case"],
    ["plate", "Plate"],
    ["other", "Other"],
  ];

  for (const [role, label] of groups) {
    const files = variant.files.filter((file) => file.role === role);
    if (files.length === 0) {
      continue;
    }

    const groupHeading = document.createElement("h3");
    groupHeading.textContent = label;
    const list = document.createElement("ul");
    list.className = "file-list";

    for (const file of files) {
      list.append(renderFile(file, selectedFileId));
    }

    section.append(groupHeading, list);
  }

  return section;
}

function humanize(key) {
  const text = key.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function renderPrint(variant) {
  const section = document.createElement("section");
  section.className = "variant-section";
  const heading = document.createElement("h2");
  heading.textContent = "Print settings";
  section.append(heading);

  const print = variant.print;
  if (!print || Object.keys(print).length === 0) {
    section.append(emptyState("Print settings are not added yet."));
    return section;
  }

  if (!print.source || typeof print.tested !== "boolean") {
    section.append(
      emptyState(
        "Print settings are hidden until the source and tested flag are added.",
      ),
    );
    return section;
  }

  const list = document.createElement("dl");
  list.className = "detail-list";

  for (const [key, value] of Object.entries(print)) {
    if (key === "source" || key === "tested") {
      continue;
    }
    const term = document.createElement("dt");
    term.textContent = humanize(key);
    const description = document.createElement("dd");
    description.textContent = String(value);
    list.append(term, description);
  }

  if (print.source) {
    const term = document.createElement("dt");
    term.textContent = "Source";
    const description = document.createElement("dd");
    const sourceLink = externalLink(print.source, print.source);
    if (sourceLink) {
      description.append(sourceLink);
    } else {
      description.textContent = String(print.source);
    }
    list.append(term, description);
  }

  if (typeof print.tested === "boolean") {
    const term = document.createElement("dt");
    term.textContent = "Tested";
    const description = document.createElement("dd");
    description.textContent = print.tested ? "Yes" : "No";
    list.append(term, description);
  }

  section.append(list);
  return section;
}

function renderBom(variant) {
  const section = document.createElement("section");
  section.className = "variant-section";
  const heading = document.createElement("h2");
  heading.textContent = "Bill of materials";
  section.append(heading);

  if (!Array.isArray(variant.bom) || variant.bom.length === 0) {
    section.append(emptyState("Bill of materials is not added yet."));
    return section;
  }

  const list = document.createElement("ul");
  list.className = "bom-list";

  for (const item of variant.bom) {
    if (!item) {
      continue;
    }
    const entry = document.createElement("li");
    if (typeof item === "string") {
      entry.textContent = item;
    } else {
      const label = item.label || item.name || item.part || "Item";
      const quantity = item.qty || item.quantity;
      const parts = [label];
      if (quantity) {
        parts.push(String(quantity));
      }
      if (item.note) {
        parts.push(item.note);
      }
      entry.textContent = parts.join(", ");
    }
    list.append(entry);
  }

  section.append(list);
  return section;
}

function renderActions(model, variant) {
  const section = document.createElement("section");
  section.className = "variant-section";
  const heading = document.createElement("h2");
  heading.textContent = "Report or request";
  section.append(heading);

  const actions = [
    [
      issueUrl(
        "build-report.yml",
        `[Build] ${model.name}, ${variant.name}`,
        "build-report",
      ),
      "Report a build",
    ],
    [
      issueUrl(
        "fit-issue.yml",
        `[Fit] ${model.name}, ${variant.name}`,
        "fit-issue",
      ),
      "Report a fit issue",
    ],
    [
      issueUrl(
        "variant-request.yml",
        `[Variant] ${model.name}, ${variant.name}`,
        "variant-request",
      ),
      "Request a variant",
    ],
  ];

  const configured = actions.filter(([href]) => href);
  if (configured.length === 0) {
    section.append(emptyState("Issue forms are not configured yet."));
    return section;
  }

  const list = document.createElement("ul");
  list.className = "action-links";
  for (const [href, label] of configured) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    item.append(link);
    list.append(item);
  }

  section.append(list);
  return section;
}

function canAutoLoad(file) {
  return (
    file.format === "stl" &&
    Number.isFinite(file.size_kb) &&
    file.size_kb <= 5000
  );
}

function chipMeta(file) {
  const side = SIDE_LABELS[file.side] || "Side not set";
  const size = Number.isFinite(file.size_kb) ? `${file.size_kb} KB` : "Size not set";
  return `${side}, ${size}`;
}

function buildFileBar(model, variant, selectedFileId) {
  const bar = document.createElement("div");
  bar.className = "file-bar";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Files for this variant");

  const groups = [
    ["case", "Case"],
    ["plate", "Plate"],
    ["other", "Other"],
  ];

  for (const [role, label] of groups) {
    const files = (variant.files || []).filter((file) => file.role === role);
    if (files.length === 0) {
      continue;
    }

    const group = document.createElement("div");
    group.className = "file-bar-group";

    const groupLabel = document.createElement("span");
    groupLabel.className = "file-bar-label";
    groupLabel.textContent = label;
    group.append(groupLabel);

    const chips = document.createElement("div");
    chips.className = "file-bar-chips";

    for (const file of files) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "file-chip";
      chip.setAttribute("aria-pressed", file.id === selectedFileId ? "true" : "false");
      if (file.id === selectedFileId) {
        chip.classList.add("is-selected");
      }

      if (isTodo(file.url)) {
        chip.disabled = true;
        chip.title = "No file address is recorded yet";
      }

      const name = document.createElement("span");
      name.className = "file-chip-name";
      name.textContent = file.label;

      const meta = document.createElement("span");
      meta.className = "file-chip-meta";
      meta.textContent = chipMeta(file);

      chip.append(name, meta);
      chip.addEventListener("click", () => {
        location.hash = `#/${model.id}/${variant.id}/${file.id}`;
      });
      chips.append(chip);
    }

    group.append(chips);
    bar.append(group);
  }

  return bar;
}

async function mountPreview(panel, file, request) {
  try {
    const { mountViewer } = await import("./viewer.js?v=3");
    if (request !== viewerRequest) {
      return;
    }
    activeViewer = mountViewer(
      panel,
      { ...file, url: new URL(file.url, document.baseURI).href },
      {
        autoLoad: canAutoLoad(file),
        sourceUrl: isTodo(file.source_url) ? "" : file.source_url,
      },
    );
  } catch (error) {
    console.error(error);
    if (request !== viewerRequest) {
      return;
    }
    panel.replaceChildren(
      emptyState("The preview could not load because the viewer files are unavailable."),
    );
  }
}

function renderPreview(model, variant, selectedFile) {
  const files = variant.files || [];
  if (files.length === 0) {
    return null;
  }

  const section = document.createElement("section");
  section.className = "variant-preview";
  section.setAttribute("aria-label", "3D preview");

  const panel = document.createElement("div");
  panel.className = "viewer-panel";

  if (selectedFile && selectedFile.format !== "stl") {
    panel.append(
      paragraph(
        "This file is not an STL and cannot be previewed here. Use its download link in Files.",
      ),
    );
  } else if (!selectedFile && !files.some((file) => file.format === "stl")) {
    panel.append(
      paragraph(
        "These files are not STLs and cannot be previewed here. Use their download links in Files.",
      ),
    );
  } else if (selectedFile && !isTodo(selectedFile.url)) {
    panel.append(emptyState("The 3D preview is loading."));
    mountPreview(panel, selectedFile, viewerRequest);
  } else if (selectedFile) {
    panel.append(emptyState("No file address is recorded for this file yet."));
  } else {
    panel.append(emptyState("Choose a file below to preview it."));
  }

  section.append(panel);

  if ((variant.files || []).length > 0) {
    section.append(buildFileBar(model, variant, selectedFile?.id || null));
  }

  return section;
}

function renderVariantView(model, variant, fileId) {
  const selectedFile = fileId
    ? variant.files?.find((file) => file.id === fileId)
    : variant.files?.find((file) => file.format === "stl");

  if (fileId && !selectedFile) {
    renderNotFound();
    return;
  }

  destroyActiveViewer();
  showWorkspace();
  renderSidebar(model.id, variant.id);

  const article = document.createElement("article");
  article.className = "variant-view";

  const breadcrumb = document.createElement("p");
  breadcrumb.className = "breadcrumb";
  const modelLink = document.createElement("a");
  modelLink.href = `#/${model.id}`;
  modelLink.textContent = model.name;
  breadcrumb.append(modelLink);

  const heading = document.createElement("h1");
  heading.textContent = variant.name;

  const title = document.createElement("header");
  title.className = "variant-title";
  title.append(breadcrumb, heading);

  const meta = document.createElement("div");
  meta.className = "variant-header-meta";
  meta.append(statusBadge(variant.status));
  if (!isTodo(variant.switches)) {
    const switches = document.createElement("span");
    switches.className = "variant-switches";
    switches.textContent = `${variant.switches === "choc" ? "Choc" : "MX"} switches`;
    meta.append(switches);
  }

  const details = document.createElement("div");
  details.className = "variant-details";
  details.append(meta);
  details.append(
    isTodo(variant.summary)
      ? emptyState("Variant summary is not written yet.")
      : paragraph(variant.summary, "lede"),
  );

  article.append(title);
  const preview = renderPreview(model, variant, selectedFile);
  if (preview) {
    article.append(preview);
  }

  details.append(renderFiles(variant, fileId));
  details.append(renderPrint(variant));
  details.append(renderBom(variant));
  details.append(renderActions(model, variant));

  const supportSlot = document.createElement("div");
  supportSlot.dataset.supportCardSlot = "";
  details.append(supportSlot);

  article.append(details);

  view.replaceChildren(article);
  mountSupportCards();
  setPageTitle(`${variant.name}, ${model.name}`);
  focusHeading(heading);
}

function renderNotFound() {
  destroyActiveViewer();
  showWorkspace();
  renderSidebar();

  const article = document.createElement("article");
  article.className = "reading narrow";
  const heading = document.createElement("h1");
  heading.textContent = "Not found";
  article.append(
    heading,
    paragraph("That model or variant does not exist."),
  );

  const link = document.createElement("a");
  link.href = "#/";
  link.textContent = "Back to the model list";
  article.append(link);

  view.replaceChildren(article);
  setPageTitle("Not found");
  focusHeading(heading);
}

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, "");
  const parts = raw
    .split("/")
    .filter(Boolean)
    .map((part) => decodeURIComponent(part));
  return {
    modelId: parts[0] || null,
    variantId: parts[1] || null,
    fileId: parts[2] || null,
  };
}

function handleRoute(initial = false) {
  const { modelId, variantId, fileId } = parseRoute();
  closeDrawer(false);

  if (!modelId) {
    renderHome(!initial);
    return;
  }

  const model = models.find((entry) => entry.id === modelId);
  if (!model) {
    renderNotFound();
    return;
  }

  if (!variantId) {
    renderModelView(model);
    return;
  }

  const variant = model.variants?.find((entry) => entry.id === variantId);
  if (!variant) {
    renderNotFound();
    return;
  }

  renderVariantView(model, variant, fileId);
}

renderModelGrid();

if (sidebarToggle) {
  sidebarToggle.addEventListener("click", () => {
    if (sidebar.classList.contains("open")) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });
}

if (sidebarClose) {
  sidebarClose.addEventListener("click", () => closeDrawer());
}

const DRAWER_FOCUSABLE = 'a[href], button:not([disabled])';

function trapDrawerFocus(event) {
  if (event.key !== "Tab" || !sidebar.classList.contains("open")) {
    return;
  }

  const focusable = [...sidebar.querySelectorAll(DRAWER_FOCUSABLE)].filter(
    (element) => element.offsetParent !== null,
  );
  if (focusable.length === 0) {
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (!sidebar.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
    return;
  }

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeDrawer();
    return;
  }
  trapDrawerFocus(event);
});

sidebarTree.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (link && window.matchMedia("(max-width: 899px)").matches) {
    closeDrawer(false);
  }
});

window.matchMedia("(max-width: 899px)").addEventListener("change", (event) => {
  if (!event.matches) {
    sidebar.classList.remove("open");
    sidebarToggle.setAttribute("aria-expanded", "false");
  }
});

window.addEventListener("hashchange", () => handleRoute(false));
handleRoute(true);

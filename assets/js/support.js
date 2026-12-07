import { site, emptyState } from "./shell.js";

const goalHost = document.getElementById("support-goal");
const progressSection = document.getElementById("support-progress");
const progressNote = document.getElementById("support-progress-note");
const sponsorHost = document.getElementById("support-sponsor");
const supportersHost = document.getElementById("support-supporters");
const upiSection = document.getElementById("support-upi");
const upiHost = document.getElementById("support-upi-content");

function goalBar(goal) {
  const raised = Number.isFinite(goal.raised_usd) ? goal.raised_usd : 0;
  const minimum = Number.isFinite(goal.min_usd) ? goal.min_usd : 0;
  const full = Number.isFinite(goal.full_usd) ? goal.full_usd : 0;

  if (full <= 0) {
    return emptyState("The funding goal is not set yet.");
  }

  const wrapper = document.createElement("div");
  wrapper.className = "goal-block";

  const fillPercent = Math.max(0, Math.min(100, (raised / full) * 100));
  const markerPercent = Math.max(0, Math.min(100, (minimum / full) * 100));

  const bar = document.createElement("div");
  bar.className = "goal-bar";
  bar.setAttribute("role", "img");
  bar.setAttribute(
    "aria-label",
    `Raised ${raised} of ${full} US dollars. The marker shows the minimum goal of ${minimum} for a refurbished printer.`,
  );

  const fill = document.createElement("span");
  fill.className = "goal-fill";
  fill.style.width = `${fillPercent}%`;

  const marker = document.createElement("span");
  marker.className = "goal-marker";
  marker.style.left = `${markerPercent}%`;

  bar.append(fill, marker);
  wrapper.append(bar);

  const amounts = document.createElement("p");
  amounts.className = "goal-text";
  amounts.textContent = `Raised $${raised} of $${full}. Minimum $${minimum} for a refurbished printer.`;
  wrapper.append(amounts);

  if (goal.deadline) {
    const deadline = document.createElement("p");
    deadline.className = "goal-text";
    deadline.textContent = `Deadline: ${goal.deadline}.`;
    wrapper.append(deadline);
  }

  return wrapper;
}

function renderGoal() {
  if (!goalHost) {
    return;
  }
  if (!site?.goal) {
    goalHost.append(emptyState("The funding goal is not set yet."));
    return;
  }
  goalHost.append(goalBar(site.goal));
}

function renderProgress() {
  const note = site?.progress_note;
  if (!progressSection || !progressNote) {
    return;
  }
  if (typeof note !== "string" || note.trim() === "") {
    progressSection.hidden = true;
    return;
  }
  progressNote.textContent = note;
  progressSection.hidden = false;
}

function renderSponsor() {
  if (!sponsorHost) {
    return;
  }
  if (!site?.sponsor_url) {
    sponsorHost.append(emptyState("The sponsor link is not set yet."));
    return;
  }
  const link = document.createElement("a");
  link.className = "button";
  link.href = site.sponsor_url;
  link.textContent = "Sponsor on GitHub";
  sponsorHost.append(link);
}

function renderSupporters() {
  if (!supportersHost) {
    return;
  }

  const supporters = Array.isArray(site?.supporters)
    ? site.supporters.filter((supporter) => supporter && supporter.consent === true)
    : [];

  if (supporters.length === 0) {
    const line = document.createElement("p");
    line.textContent = "No supporters are listed yet.";
    supportersHost.append(line);
    return;
  }

  const list = document.createElement("ul");
  list.className = "supporters";
  for (const supporter of supporters) {
    const item = document.createElement("li");
    if (supporter.url) {
      const link = document.createElement("a");
      link.href = supporter.url;
      link.textContent = supporter.name;
      item.append(link);
    } else {
      item.textContent = supporter.name;
    }
    list.append(item);
  }
  supportersHost.append(list);
}

async function renderUpi() {
  if (!upiSection || !upiHost) {
    return;
  }
  if (!site?.upi || site.upi.enabled !== true) {
    upiSection.hidden = true;
    return;
  }

  const imageUrl = new URL("../img/upi-qr.png", import.meta.url);
  try {
    const response = await fetch(imageUrl, { method: "HEAD" });
    if (!response.ok) {
      throw new Error("QR image not found");
    }
  } catch (error) {
    console.error(error);
    upiSection.hidden = true;
    return;
  }

  const image = document.createElement("img");
  image.src = imageUrl.href;
  image.alt = "UPI QR code";
  image.width = 180;
  image.height = 180;
  upiHost.append(image);
  upiSection.hidden = false;
}

renderGoal();
renderProgress();
renderSponsor();
renderSupporters();
renderUpi();

import { site, emptyState } from "./shell.js?v=3";

const linksHost = document.getElementById("feedback-links");
const emailHost = document.getElementById("feedback-email");

const TEMPLATES = [
  ["build-report.yml", "Report a build"],
  ["fit-issue.yml", "Report a fit issue"],
  ["variant-request.yml", "Request a variant"],
  ["feedback.yml", "Send feedback"],
];

function renderLinks() {
  if (!linksHost) {
    return;
  }
  if (!site?.repo) {
    linksHost.append(emptyState("The repository is not configured yet."));
    return;
  }

  const list = document.createElement("ul");
  list.className = "action-links";
  for (const [template, label] of TEMPLATES) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `https://github.com/${site.repo}/issues/new?template=${template}`;
    link.textContent = label;
    item.append(link);
    list.append(item);
  }
  linksHost.append(list);
}

function renderEmail() {
  if (!emailHost) {
    return;
  }
  const address = site?.contact_email;
  if (!address) {
    emailHost.append(emptyState("The contact address is not set yet."));
    return;
  }

  const subject = "Feedback";
  const body = "Model:\nVariant:\nDetails:\n";
  const href = `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const link = document.createElement("a");
  link.href = href;
  link.textContent = address;
  emailHost.append(document.createTextNode("Email "), link);
}

renderLinks();
renderEmail();

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, "..");

// Built in two parts so this checker does not fail on its own source.
const TODO = "TODO" + "(user)";

const FIXED_PAGES = [
  "index.html",
  "404.html",
  "about/index.html",
  "guide/index.html",
  "credits/index.html",
  "support/index.html",
  "feedback/index.html",
];

const ABOUT_SECTIONS = [
  "about-who-title",
  "about-why-title",
  "about-money-title",
  "about-ai-title",
];

const errors = [];
const warnings = [];

function fail(message) {
  errors.push(message);
}

function read(file) {
  return fs.readFileSync(path.join(ROOT, file), "utf8");
}

function walk(dir, extensions, skipDirs = []) {
  const base = path.join(ROOT, dir);
  if (!fs.existsSync(base)) {
    return [];
  }

  const found = [];
  for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
    const relative = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (skipDirs.includes(relative)) {
        continue;
      }
      found.push(...walk(relative, extensions, skipDirs));
    } else if (extensions.includes(path.extname(entry.name))) {
      found.push(relative);
    }
  }
  return found;
}

function checkPlaceholders() {
  const files = [
    ...walk("content", [".md", ".json"]),
    ...walk("data", [".json"], ["data/dev"]),
    ...FIXED_PAGES,
  ];

  for (const file of files) {
    let text;
    try {
      text = read(file);
    } catch (error) {
      fail(`${file} could not be read: ${error.message}`);
      continue;
    }

    const lines = text
      .split(/\r?\n/)
      .map((line, index) => (line.includes(TODO) ? index + 1 : 0))
      .filter(Boolean);

    if (lines.length > 0) {
      fail(`${file} still contains ${TODO} on line(s) ${lines.join(", ")}`);
    }
  }
}

function checkAbout() {
  let html;
  try {
    html = read("about/index.html");
  } catch (error) {
    fail(`about/index.html could not be read: ${error.message}`);
    return;
  }

  if (html.includes("data-todo")) {
    fail("about/index.html still has placeholder blocks");
  }

  for (const id of ABOUT_SECTIONS) {
    if (!html.includes(`id="${id}"`)) {
      fail(`about/index.html is missing the section ${id}`);
    }
  }
}

function checkDevReferences() {
  const files = ["data/site.json", "data/models/index.json", ...walk("data/models", [".json"])];
  for (const file of files) {
    if (!fs.existsSync(path.join(ROOT, file))) {
      continue;
    }
    const text = read(file);
    if (/dev-fixture|data\/dev|test-cube/.test(text)) {
      fail(`${file} references the localhost dev fixture`);
    }
  }
}

function checkMetadata() {
  for (const file of FIXED_PAGES) {
    let html;
    try {
      html = read(file);
    } catch (error) {
      fail(`${file} could not be read: ${error.message}`);
      continue;
    }

    const title = html.match(/<title>([\s\S]*?)<\/title>/i);
    if (!title || title[1].trim() === "") {
      fail(`${file} has no <title>`);
    }

    const description = html.match(
      /<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']\s*\/?>/i,
    );
    if (!description || description[1].trim() === "") {
      fail(`${file} has no meta description`);
    }

    if (!/<h1[\s>]/i.test(html)) {
      fail(`${file} has no <h1>`);
    }
  }
}

function checkPagesHaveUniqueTitles() {
  const seen = new Map();
  for (const file of FIXED_PAGES) {
    if (!fs.existsSync(path.join(ROOT, file))) {
      continue;
    }
    const title = read(file).match(/<title>([\s\S]*?)<\/title>/i);
    if (!title) {
      continue;
    }
    const value = title[1].trim();
    if (seen.has(value)) {
      warnings.push(`${file} shares its title with ${seen.get(value)}`);
    } else {
      seen.set(value, file);
    }
  }
}

if (!fs.existsSync(path.join(ROOT, ".nojekyll"))) {
  fail(".nojekyll is missing from the repository root");
}

checkPlaceholders();
checkAbout();
checkDevReferences();
checkMetadata();
checkPagesHaveUniqueTitles();

for (const warning of warnings) {
  console.warn(`warning: ${warning}`);
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(`error: ${error}`);
  }
  console.error(`Release check failed with ${errors.length} error(s).`);
  process.exit(1);
}

console.log(`Release check passed across ${FIXED_PAGES.length} fixed pages.`);

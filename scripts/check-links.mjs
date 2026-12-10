import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, "..");
const DATA_DIR = path.join(ROOT, "data");
const MODELS_DIR = path.join(DATA_DIR, "models");

const LINK_KEYS = ["source_url", "license_url", "author_url"];
const SITE_KEYS = ["sponsor_url"];
const TIMEOUT_MS = 15000;

function isTodo(value) {
  return (
    value === null ||
    value === undefined ||
    (typeof value === "string" && (value.trim() === "" || value === "TODO(user)"))
  );
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    console.error(`error: could not read ${path.relative(ROOT, file)}: ${error.message}`);
    process.exitCode = 1;
    return null;
  }
}

function modelFiles() {
  let ids;
  try {
    ids = JSON.parse(fs.readFileSync(path.join(MODELS_DIR, "index.json"), "utf8"));
  } catch (error) {
    console.error(`error: could not read data/models/index.json: ${error.message}`);
    process.exitCode = 1;
    return [];
  }

  return ids
    .map((id) => readJson(path.join(MODELS_DIR, `${id}.json`)))
    .filter(Boolean);
}

function collectLinks() {
  const links = new Map();

  function add(url, where) {
    if (isTodo(url) || typeof url !== "string") {
      return;
    }
    if (!links.has(url)) {
      links.set(url, []);
    }
    links.get(url).push(where);
  }

  for (const model of modelFiles()) {
    for (const variant of model.variants || []) {
      for (const file of variant.files || []) {
        const where = `${model.id}/${variant.id}/${file.id}`;
        for (const key of LINK_KEYS) {
          add(file[key], `${where} ${key}`);
        }
      }
    }
    if (model.origin && model.origin.url) {
      add(model.origin.url, `${model.id} origin.url`);
    }
  }

  const accessoriesPath = path.join(DATA_DIR, "accessories.json");
  if (fs.existsSync(accessoriesPath)) {
    const accessories = readJson(accessoriesPath);
    if (Array.isArray(accessories)) {
      for (const file of accessories) {
        const where = `accessories/${file.id || "unknown"}`;
        for (const key of LINK_KEYS) {
          add(file[key], `${where} ${key}`);
        }
      }
    }
  }

  const site = readJson(path.join(DATA_DIR, "site.json"));
  if (site) {
    for (const key of SITE_KEYS) {
      add(site[key], `data/site.json ${key}`);
    }
  }

  return links;
}

async function checkUrl(url) {
  const headers = {
    "user-agent": "simplesplitkeyboard link check (+https://github.com/kathiravanbtm/simplesplitkeyboard)",
    accept: "*/*",
  };

  for (const method of ["GET", "HEAD"]) {
    try {
      const response = await fetch(url, {
        method,
        headers,
        redirect: "follow",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.body && method === "GET") {
        await response.body.cancel();
      }
      if (response.status === 405 && method === "GET") {
        continue;
      }
      return { status: response.status, finalUrl: response.url, method };
    } catch (error) {
      if (method === "HEAD") {
        return { error: error.name === "TimeoutError" ? "timed out" : error.message };
      }
    }
  }

  return { error: "request failed" };
}

const links = collectLinks();

if (links.size === 0) {
  console.log("No source, license or author links to check.");
  process.exit(process.exitCode ?? 0);
}

console.log(`Checking ${links.size} link(s).`);

let failures = 0;

for (const [url, places] of links) {
  let result;
  try {
    result = await checkUrl(url);
  } catch (error) {
    result = { error: error.message };
  }

  if (result.error) {
    failures += 1;
    console.error(`FAIL ${url} (${result.error})`);
  } else if (result.status >= 400) {
    failures += 1;
    console.error(`FAIL ${url} (HTTP ${result.status})`);
  } else {
    console.log(`ok   ${url} (HTTP ${result.status})`);
  }

  if ((result.error || result.status >= 400) && places.length > 0) {
    for (const place of places) {
      console.error(`     used by ${place}`);
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 200));
}

if (failures > 0) {
  console.error(`${failures} link check(s) failed.`);
  process.exit(1);
}

console.log("All links responded.");

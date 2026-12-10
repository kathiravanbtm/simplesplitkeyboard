import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(SCRIPT_DIR, "..");

const KINDS = new Set(["tented", "minimum-filament", "low-profile", "high-profile", "other"]);
const SWITCHES = new Set(["mx", "choc"]);
const STATUSES = new Set(["tested_by_me", "community_tested", "untested", "wanted"]);
const ROLES = new Set(["case", "plate", "other"]);
const SIDES = new Set(["left", "right", "both"]);
const FORMATS = new Set(["stl", "step", "3mf"]);
const FIXED_PAGE_NAMES = new Set(["about", "guide", "credits", "support", "feedback"]);
const YEGGI_HOSTS = new Set(["yeggi.com", "www.yeggi.com"]);

const SITE_KEYS = [
  "title",
  "tagline",
  "repo",
  "contact_email",
  "sponsor_url",
  "goal",
  "progress_note",
  "supporters",
  "upi",
];

const GOAL_KEYS = ["min_usd", "full_usd", "raised_usd", "deadline"];

const MODEL_KEYS = [
  "id",
  "name",
  "summary",
  "keys",
  "image",
  "origin",
  "handwired_notes",
  "variants",
];

const VARIANT_KEYS = [
  "id",
  "name",
  "kind",
  "switches",
  "status",
  "summary",
  "bom",
  "print",
  "files",
];

const FILE_KEYS = [
  "id",
  "label",
  "role",
  "side",
  "format",
  "url",
  "hosted",
  "size_kb",
  "author",
  "author_url",
  "license",
  "license_url",
  "source_url",
  "redistribution_ok",
  "modified_by_us",
];

function present(value) {
  return typeof value === "string" ? value.trim() !== "" : value !== undefined && value !== null;
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readJson(file, errors) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    errors.push(`${path.relative(process.cwd(), file)}: invalid JSON (${error.message})`);
    return null;
  }
}

function checkKeys(object, keys, where, errors) {
  for (const key of keys) {
    if (!(key in object)) {
      errors.push(`${where}: missing required key "${key}"`);
    }
  }
}

function hostOf(value) {
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function checkUrlHosts(file, where, errors) {
  for (const key of ["url", "source_url", "author_url"]) {
    if (!present(file[key])) continue;
    const host = hostOf(file[key]);
    if (host && YEGGI_HOSTS.has(host)) {
      errors.push(`${where}: ${key} points to an aggregator, use the original listing`);
    }
  }
}

function validateFile(file, where, root, errors) {
  if (!isObject(file)) {
    errors.push(`${where}: file entry must be an object`);
    return;
  }

  checkKeys(file, FILE_KEYS, where, errors);

  for (const key of ["id", "label", "author", "license", "source_url"]) {
    if (!present(file[key])) {
      errors.push(`${where}: missing ${key}`);
    }
  }

  if (present(file.role) && !ROLES.has(file.role)) {
    errors.push(`${where}: unknown role "${file.role}"`);
  }
  if (present(file.side) && !SIDES.has(file.side)) {
    errors.push(`${where}: unknown side "${file.side}"`);
  }
  if (present(file.format) && !FORMATS.has(file.format)) {
    errors.push(`${where}: unknown format "${file.format}"`);
  }

  checkUrlHosts(file, where, errors);

  if (file.hosted === true) {
    if (file.redistribution_ok !== true) {
      errors.push(`${where}: hosted file must have redistribution_ok true`);
    }
    if (!present(file.license_url)) {
      errors.push(`${where}: hosted file must have a license_url`);
    }
    if (present(file.url)) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(file.url)) {
        errors.push(`${where}: hosted file url must be a relative path`);
      } else {
        const relative = file.url.replace(/^\.?\//, "");
        if (!relative.startsWith("files/")) {
          errors.push(`${where}: hosted file must live under files/`);
        } else if (!fs.existsSync(path.join(root, relative))) {
          errors.push(`${where}: hosted file is missing at ${file.url}`);
        }
      }
    }
  }
}

function validateVariant(variant, where, root, errors, warnings) {
  if (!isObject(variant)) {
    errors.push(`${where}: variant must be an object`);
    return;
  }

  checkKeys(variant, VARIANT_KEYS, where, errors);

  if (!present(variant.id)) {
    errors.push(`${where}: missing id`);
  }
  if (!present(variant.name)) {
    errors.push(`${where}: missing name`);
  }
  if (present(variant.image) && variant.image !== "TODO(user)") {
    if (!fs.existsSync(path.join(root, variant.image))) {
      warnings.push(`${where}: variant image not found at ${variant.image}`);
    }
  }
  if (present(variant.kind) && !KINDS.has(variant.kind)) {
    errors.push(`${where}: unknown kind "${variant.kind}"`);
  }
  if (present(variant.switches) && !SWITCHES.has(variant.switches)) {
    errors.push(`${where}: unknown switches value "${variant.switches}"`);
  }
  if (present(variant.status) && !STATUSES.has(variant.status)) {
    errors.push(`${where}: unknown status "${variant.status}"`);
  }

  const files = Array.isArray(variant.files) ? variant.files : [];
  if (!Array.isArray(variant.files)) {
    errors.push(`${where}: files must be an array`);
  }

  if (files.length > 0 && variant.status === "wanted") {
    errors.push(`${where}: variant has files but status is wanted`);
  }
  if (files.length === 0 && variant.status !== "wanted") {
    errors.push(`${where}: variant has no files but status is "${variant.status}"`);
  }

  if (variant.status === "community_tested" && !present(variant.evidence_url)) {
    errors.push(`${where}: community_tested requires evidence_url`);
  }

  if (variant.print !== null && variant.print !== undefined) {
    if (!isObject(variant.print)) {
      errors.push(`${where}: print must be an object or null`);
    } else if (Object.keys(variant.print).length > 0 && !present(variant.print.source)) {
      errors.push(`${where}: print settings need a source`);
    }
  }

  const seenFiles = new Set();
  files.forEach((file, index) => {
    const fileWhere = `${where}.files[${index}]`;
    validateFile(file, fileWhere, root, errors);
    if (isObject(file) && present(file.id)) {
      if (seenFiles.has(file.id)) {
        errors.push(`${fileWhere}: duplicate file id "${file.id}"`);
      }
      seenFiles.add(file.id);
    }
  });
}

function validateModel(model, expectedId, root, errors, warnings) {
  if (!isObject(model)) {
    errors.push(`data/models/${expectedId}.json: model must be an object`);
    return;
  }

  const where = `data/models/${expectedId}.json`;
  checkKeys(model, MODEL_KEYS, where, errors);

  if (present(model.id) && model.id !== expectedId) {
    errors.push(`${where}: id "${model.id}" does not match the file name`);
  }
  if (present(model.id) && FIXED_PAGE_NAMES.has(model.id)) {
    errors.push(`${where}: id "${model.id}" is reserved for a fixed page`);
  }
  if (!present(model.name)) {
    errors.push(`${where}: missing name`);
  }
  if (
    model.keys !== null &&
    !(typeof model.keys === "number" && Number.isFinite(model.keys) && model.keys > 0) &&
    !(typeof model.keys === "string" && model.keys.trim() !== "")
  ) {
    errors.push(`${where}: keys must be a positive number, a non-empty label, or null`);
  }

  if (present(model.image) && model.image !== "TODO(user)") {
    if (!fs.existsSync(path.join(root, model.image))) {
      warnings.push(`${where}: image not found at ${model.image}`);
    }
  }

  if (!isObject(model.origin)) {
    errors.push(`${where}: origin must be an object`);
  }

  if (!Array.isArray(model.variants)) {
    errors.push(`${where}: variants must be an array`);
    return;
  }

  const seenVariants = new Set();
  model.variants.forEach((variant, index) => {
    const variantWhere = `${where}.variants[${index}]`;
    validateVariant(variant, variantWhere, root, errors, warnings);
    if (isObject(variant) && present(variant.id)) {
      if (seenVariants.has(variant.id)) {
        errors.push(`${variantWhere}: duplicate variant id "${variant.id}"`);
      }
      seenVariants.add(variant.id);
    }
  });
}

export function validateProject(root = DEFAULT_ROOT) {
  const errors = [];
  const warnings = [];
  const sitePath = path.join(root, "data/site.json");
  const indexPath = path.join(root, "data/models/index.json");
  const accessoriesPath = path.join(root, "data/accessories.json");

  const site = readJson(sitePath, errors);
  if (site !== null) {
    if (!isObject(site)) {
      errors.push("data/site.json: must be an object");
    } else {
      checkKeys(site, SITE_KEYS, "data/site.json", errors);

      if (!isObject(site.goal)) {
        errors.push("data/site.json: goal must be an object");
      } else {
        checkKeys(site.goal, GOAL_KEYS, "data/site.json goal", errors);
      }

      if (!Array.isArray(site.supporters)) {
        errors.push("data/site.json: supporters must be an array");
      } else {
        site.supporters.forEach((supporter, index) => {
          const where = `data/site.json supporters[${index}]`;
          if (!isObject(supporter)) {
            errors.push(`${where}: must be an object`);
            return;
          }
          if (!present(supporter.name)) {
            errors.push(`${where}: missing name`);
          }
          if (supporter.consent !== true) {
            errors.push(`${where}: consent must be true`);
          }
        });
      }

      if (!isObject(site.upi)) {
        errors.push("data/site.json: upi must be an object");
      }
    }
  }

  const index = readJson(indexPath, errors);
  if (index !== null) {
    if (!Array.isArray(index)) {
      errors.push("data/models/index.json: must be an array");
    } else {
      const seenModels = new Set();
      index.forEach((id, position) => {
        if (typeof id !== "string" || id.trim() === "") {
          errors.push(`data/models/index.json: entry ${position} must be a model id`);
          return;
        }
        if (seenModels.has(id)) {
          errors.push(`data/models/index.json: duplicate id "${id}"`);
        }
        seenModels.add(id);

        const modelPath = path.join(root, "data/models", `${id}.json`);
        if (!fs.existsSync(modelPath)) {
          errors.push(`data/models/index.json: missing file for "${id}"`);
          return;
        }
        const model = readJson(modelPath, errors);
        if (model !== null) {
          validateModel(model, id, root, errors, warnings);
        }
      });
    }
  }

  const accessories = fs.existsSync(accessoriesPath)
    ? readJson(accessoriesPath, errors)
    : null;
  if (accessories !== null) {
    if (!Array.isArray(accessories)) {
      errors.push("data/accessories.json: must be an array");
    } else {
      const seenAccessories = new Set();
      accessories.forEach((file, index) => {
        const where = `data/accessories.json[${index}]`;
        validateFile(file, where, root, errors);
        if (isObject(file) && present(file.id)) {
          if (seenAccessories.has(file.id)) {
            errors.push(`${where}: duplicate id "${file.id}"`);
          }
          seenAccessories.add(file.id);
        }
      });
    }
  }

  return { errors, warnings };
}

function main() {
  const rootFlag = process.argv.indexOf("--root");
  const root = rootFlag === -1 ? DEFAULT_ROOT : path.resolve(process.argv[rootFlag + 1]);
  const { errors, warnings } = validateProject(root);

  for (const warning of warnings) {
    console.warn(`warning: ${warning}`);
  }
  for (const error of errors) {
    console.error(`error: ${error}`);
  }

  if (errors.length > 0) {
    console.error(`\nValidation failed with ${errors.length} error(s).`);
    process.exitCode = 1;
  } else {
    console.log(`Validation passed with ${warnings.length} warning(s).`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}

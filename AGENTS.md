# AGENTS.md

Static website that helps people build handwired split keyboards (Corne and Cornedeon) and find printable case and plate files. Free for everyone. Funded by donations through GitHub Sponsors so the owner can buy a 3D printer and test the files. Owner: GitHub user `kathiravanbtm`.

Read this whole file before doing anything. If it conflicts with what you were about to do, this file wins. If something is missing, ask the owner. Do not guess.

## 1. Purpose

A visitor picks a keyboard model, then a variant (tented, minimum filament, low profile, high profile), then sees that variant's files, previews them in 3D in the browser, and follows links to the original authors. Beside the files are a bill of materials, print settings, and a way to report how a build went.

The site's value is trust: every file is credited, every status is honest, nothing is invented. A minimal, quiet site that is correct beats a rich site that is padded.

The site must feel like a small, complete website, not one long page. Each page has its own URL, title, heading and layout, behind one shared header, navigation and footer.

## 2. Non-negotiable rules

1. **Never invent anything.** This covers file URLs, authors, licenses, key counts, dimensions, print settings, BOM items, wiring or firmware steps, dates, quotes, testimonials, supporter names, donation amounts, progress updates and photos. If data is missing, show an explicit empty state or write `TODO(user)` and tell the owner.
2. **Credit every file.** Author, license and source link appear next to every file entry. The validator (section 6) enforces this.
3. **Link, don't copy.** Third-party files are linked to their source. Host a copy only when the entry has `hosted: true`, `redistribution_ok: true` and a `license_url`. The owner sets those flags after reading the license. You never set them yourself.
4. **Status is honest.** Allowed values: `tested_by_me`, `community_tested`, `untested`, `wanted`. Only the owner sets `tested_by_me`. `community_tested` requires an `evidence_url` pointing to a public report. Default is `untested`; use `wanted` when no file exists.
5. **Print settings are starting points.** Show them only with a `source` and a `tested` flag. Never show settings that have no source.
6. **A render is not proof.** Previews show geometry. The status badge is the only statement about whether a file fits.
7. **No `TODO(user)` ships.** `npm run release` must fail while any remains.
8. **Do not invent technical build instructions.** Use owner-provided information or clearly credit trusted sources. Other guides remain open for contributions until suitable sources or owner text are available.
9. **No emoji anywhere.** Not in the site, code, comments, scripts, docs, issue forms, README or commit messages.
10. **Supporters are listed only with consent.** Names come from the owner, by hand, with `consent: true`. Never generate, guess or scrape supporter names.
11. **Credit the original source, never an aggregator.** Files come from places like Printables and Thingiverse. Yeggi is a search engine, not a source: never use a Yeggi URL as `source_url`, `author_url` or `url`. Use the original listing. The `license` is whatever that listing states; if it states none or is unclear, leave `TODO(user)` and treat the file as link-only. Remixes follow the upstream license, and files under no-derivatives or personal-use terms are never hosted. Owner-created files use the license stated in their data entry; the site’s written content and images use the license whose scope is stated in `CONTENT_LICENSE.md`.

## 3. Stack and hosting

- Plain HTML, CSS and JavaScript (ES modules). No framework, no bundler, no build step.
- Libraries, both vendored into `assets/vendor/` with exact versions pinned and their licenses recorded in `THIRD_PARTY.md`:
  - `three` (viewer only), with `STLLoader` and `OrbitControls`. Suggested pin: 0.160.0.
  - `marked` (guide rendering only). Suggested pin: 12.0.2.
  - Verify each version exists on the npm registry, and avoid any version published in the last 14 days. Ask before adding any other dependency.
- Use an import map so `import ... from "three"` resolves to the vendored file.
- Hosting: GitHub Pages, deployed from `main`, root directory. Include `.nojekyll`.
- The site may be served from a project path (`https://user.github.io/<repo>/`), so every URL in HTML, CSS and JS is relative. No root-absolute paths like `/assets/...`.
- Dev server: `python3 -m http.server 8000`. Node scripts use only Node built-ins.
- `package.json` has scripts only, no dependencies: `dev`, `validate`, `test`, `links`, `release`.

## 4. Repo layout

Fixed pages are real HTML files with clean folder URLs. Models and variants are data-driven and use hash routes inside the home `index.html`.

```
index.html                  home, plus the hash-routed model and variant views
404.html                    not-found page with links home
about/index.html
guide/index.html
credits/index.html
support/index.html
feedback/index.html
assets/ css/ js/ img/ vendor/
  js/shell.js               shared header, nav, footer, compact support card, page title and focus handling
  js/router.js              hash router for model and variant views
  js/viewer.js              loaded only when the viewer opens
content/guide/*.md          written by the owner; you scaffold headings only
data/site.json              title, repo, contact email, sponsor url, goal numbers, progress note, supporters, flags
data/models/index.json      ordered list of model ids
data/models/<id>.json       one file per model, with its variants and files
files/<model>/<variant>/    only files with hosted: true
scripts/                    validate, test-validate, check-links, check-release
.github/FUNDING.yml
.github/ISSUE_TEMPLATE/     build-report.yml, fit-issue.yml, variant-request.yml, feedback.yml, config.yml
LICENSE  CONTENT_LICENSE.md  THIRD_PARTY.md  README.md  RELEASE_CHECKLIST.md  .nojekyll
```

Pages in subfolders set `<body data-root="../">` and the shell uses it to build relative links. The home page uses `data-root=""`.

### Licensing scope

Each license file opens with one plain sentence saying exactly which paths it covers. A root `LICENSE` alone would be read as covering the whole repo, so the scope sentences are required.

| File | License | Covers |
| --- | --- | --- |
| `LICENSE` | MIT | Code only: all `index.html` and page HTML, `assets/css/`, `assets/js/`, `scripts/`, `package.json` |
| `CONTENT_LICENSE.md` | CC BY-NC 4.0 | The owner's written content (`content/`, About, Support and other copy), `data/` descriptions and `assets/img/` images made by the owner |
| Corne STL files in `files/corne/` | MIT | Four owner-created case files; each is listed on the Credits page |
| `THIRD_PARTY.md` | Each library's own license | `assets/vendor/` |
| Credits page | Each author's own license | Third-party files, shown per file |

The README repeats this table in short form. The site name and any logo are not covered by these licenses; say so in `CONTENT_LICENSE.md`. CC BY-NC 4.0 allows individuals to share and adapt the owner's content for non-commercial use with credit, and does not allow commercial use. Do not invent extra terms or add a custom clause.

## 5. Pages, routes and layout

### Fixed pages (real files)

| URL | Page |
| --- | --- |
| `/` | Home |
| `about/` | About |
| `guide/` | Guide |
| `credits/` | Credits |
| `support/` | Support |
| `feedback/` | Feedback |
| any unknown URL | `404.html` |

### Hash routes (inside `index.html`)

```
#/<model>                       variant grid for that model
#/<model>/<variant>             variant page: overview, files, viewer
#/<model>/<variant>/<file>      same page with that file loaded in the viewer
```

Unknown hash routes show a not-found state with a link home. Model ids must not equal a fixed page folder name (`about`, `guide`, `credits`, `support`, `feedback`); the validator checks this.

### Every page, without exception

- Shared header with the site title and navigation: Guide, About, Credits, Support, Feedback. The current page is marked with `aria-current="page"`. Models are navigated from the home grid and workspace sidebar.
- Shared footer with the repo link, a small "Support this project" link, and one license line: "Site code is MIT. Guide text and site copy are CC BY-NC 4.0. Keyboard files keep the licenses listed in Credits; see Credits." The words "Credits" links to the Credits page.
- Its own `<title>`, `<meta name="description">`, `<h1>` and Open Graph title and description (static text, no third-party requests, no image tag unless the owner supplies a local image).
- On hash navigation, the document title updates, the page scrolls to the top, and the new `<h1>` receives focus so screen readers announce the change.
- A skip link to main content, and semantic landmarks.

### Home

One plain sentence on what the site is, then the model grid, then a short guide entry (the section titles from `content/guide/`, each linking to the Guide page), then the compact support card. No hero art.

### Desktop (900px and wider), model and variant views

After the owner picks a model, the model grid collapses into a left sidebar, 260px, showing a tree of Models and their Variants with the current item marked. The main area shows the variant grid, and after a variant is chosen, the variant page. On a variant page the viewer fills the main area and a file bar sits along the bottom of it. The file bar lists the variant's files as chips grouped Case, Plate, Other, each showing side (left, right, both) and size. Choosing a chip loads that file in the viewer. The sidebar always lets the visitor switch variant or model without going home.

### Mobile (under 900px)

The sidebar becomes a top button, "Models and variants", that opens a drawer. The file bar scrolls horizontally. The viewer shows a "Load 3D preview" button and does not load automatically.

### Variant page order

Status badge and summary, files (each with author, license, source, hosted or linked), print settings with source, bill of materials, three links (report a build, report a fit issue, request a variant), then the compact support card.

## 6. Data model and validation

`data/models/<id>.json`:

```json
{
  "id": "corne",
  "name": "Corne",
  "summary": "TODO(user)",
  "keys": "42 or 36",
  "image": "assets/img/corne.webp",
  "origin": { "name": "TODO(user)", "url": "TODO(user)", "license": "TODO(user)" },
  "handwired_notes": "TODO(user)",
  "variants": [
    {
      "id": "tented",
      "name": "Tented",
      "kind": "tented",
      "switches": "mx",
      "status": "wanted",
      "summary": "TODO(user)",
      "image": "assets/img/corne-tented.webp",
      "bom": [],
      "print": null,
      "files": []
    }
  ]
}
```

Allowed `kind`: `tented`, `minimum-filament`, `low-profile`, `high-profile`, `other`. Allowed `switches`: `mx`, `choc`.

A file entry:

```json
{
  "id": "case-left",
  "label": "Case, left half",
  "role": "case",
  "side": "left",
  "format": "stl",
  "url": "TODO(user)",
  "hosted": false,
  "size_kb": null,
  "author": "TODO(user)",
  "author_url": "TODO(user)",
  "license": "TODO(user)",
  "license_url": "TODO(user)",
  "source_url": "TODO(user)",
  "redistribution_ok": false,
  "modified_by_us": false
}
```

`data/site.json`:

```json
{
  "title": "TODO(user)",
  "tagline": "TODO(user)",
  "repo": "TODO(user)",
  "contact_email": "kathiravanbtm@gmail.com",
  "sponsor_url": "https://github.com/sponsors/kathiravanbtm",
  "goal": { "min_usd": 120, "full_usd": 250, "raised_usd": 0, "deadline": "2027-03-31" },
  "progress_note": "",
  "supporters": [],
  "upi": { "enabled": false }
}
```

A supporter entry is `{ "name": "...", "url": "", "consent": true }`. `progress_note` is plain text written by the owner; empty means the Support page shows no note.

`scripts/validate.mjs` must fail the run when any of these is true:

- Invalid JSON, an unknown enum value, a duplicate id, or a model id that equals a fixed page folder name.
- A file entry lacks `author`, `license` or `source_url`.
- `hosted: true` without `redistribution_ok: true` and a `license_url`, or the hosted file is missing from `files/`.
- A variant with files has status `wanted`, or a variant with no files has any other status.
- `community_tested` without `evidence_url`.
- A `print` block with values but no `source`.
- A supporter entry without `consent: true`.
- A file `url`, `source_url` or `author_url` whose host is `yeggi.com` or `www.yeggi.com`.
- `data/site.json` missing a required key.
- A model `image` path that does not exist (warning only).

`scripts/test-validate.mjs` runs the validator against deliberately broken samples and fails if the validator does not catch every one. `scripts/check-links.mjs` checks every `source_url`, `license_url` and `author_url`. `scripts/check-release.mjs` fails on any `TODO(user)`, on missing About content, and on any fixed page that lacks a `<title>`, a meta description or an `<h1>`.

## 7. Page content

- **Home.** See section 5.
- **Guide.** The Guide page renders the section files in order with a section list at the top. Use owner-provided text or clearly credited trusted sources; keep other guides open for contribution until suitable content is available.
- **About.** A real page about the owner. Provide the structure (who, why, what the money buys, how AI assistance was used) with `TODO(user)` blocks. No stock photo or generated persona. Ends with the compact support card.
- **Credits.** Generated from the data: one row per file with author, license and source, sorted by model. Also lists vendored libraries. Starts with a short plain notice: files belong to their authors, each file's terms are shown in its row and set on the original listing, the site's own license covers only the owner's text and original designs, and anyone who wants a link or hosted copy removed can write to `contact_email`. The owner confirms the notice wording (`TODO(user)`). Ends with the compact support card.
- **Support.** See section 10.
- **Feedback.** See section 11.
- **404.** A short message, what to try, and links to Home and the model grid.

## 8. Viewer

- three.js with `STLLoader` and `OrbitControls`, loaded only when the viewer opens.
- Select the first STL by default for a variant and auto-load it when its known size is 5000 KB or less on desktop and mobile. Above that, or when the size is unknown, require a click. Show the file size before loading.
- Neutral grey material, two lights, no background art. Fit the camera to the bounding box, show dimensions in mm (assume STL units are mm and say so), and provide reset, top, bottom, left, right, front and back view controls.
- If a cross-origin fetch fails, say what happened and show the link to the source. Never fail silently. Expect this for most linked files (Printables and Thingiverse downloads usually block cross-site fetches or need login). Do not work around it with a proxy or by hotlinking; the preview works for hosted files only.
- The canvas has an `aria-label` and a text alternative with the file name and dimensions.

## 9. Design direction

Subject: a hobbyist workshop tool where people compare and download files. The workspace (sidebar, viewer, file bar) is the one memorable thing. Everything else stays quiet.

- **Palette.** Light is the default: `--bg #F6F7F8`, `--surface #FFFFFF`, `--ink #1A1F24`, `--muted #5A6670`, `--rule #D3D9DE`, `--accent #0B6E8E`. The visitor can switch to dark mode: `--bg #14181B`, `--surface #1B2024`, `--ink #E8ECEF`, `--muted #9AA7B0`, `--rule #2D353B`, `--accent #5BB6D4`. Save that choice in local storage. Status badges use text plus a shape, never colour alone.
- **Type.** `system-ui` sans for everything, 17px body, line-height 1.6, line length at most 70ch, weights 400 and 600. A monospace face only for file names, sizes, dimensions and print numbers.
- **Shape.** One border radius (4px) everywhere. 1px rules for structure. No shadows.
- CSS stays minimal: browser defaults first, no decorative styling, and every rule must serve layout, readability, contrast or focus. The only exceptions are a bordered sponsor link, a bold thicker-bordered selected file chip, a 1px rule between Credits rows, and muted empty-state labels.
- **Page layout.** Fixed pages (About, Guide, Credits, Support, Feedback) share one reading layout: a single column at most 70ch wide, a clear `<h1>`, a one-line intro, then sections with `<h2>`. Consistent spacing, so each page looks like part of one site.
- **Home.** The first screen is the sentence and the model grid. Grid tiles are equal-ratio image tiles with the name and key count beneath.
- **Placeholders.** Until the owner supplies `assets/img/<model>.webp` (at most 120 KB, 4:3), show a flat tinted box with the model name set in type. Variant images are optional owner-supplied 4:3 WebP files (at most 120 KB) in `assets/img/`, referenced by the variant's `image` field. Show the variant name in a flat tinted placeholder when absent. No stock art or generated imagery.
- **Motion.** Only the sidebar or drawer opening (150ms or less). Respect `prefers-reduced-motion`.
- **Copy.** Sentence case, plain verbs, specific. Buttons name the action: "Load 3D preview", "Report a fit issue", "Sponsor on GitHub". Errors say what happened and what to do. Empty states say what is missing and how to contribute.
- **Avoid these defaults:** cream background with a terracotta accent, near-black with a single acid accent, rows of identical rounded cards with soft shadows, gradients, glass effects, all-caps labels above headings, spaced dot-separated meta strings, an arrow appended to links, emoji, hover lift effects, scroll-triggered entrance animations. Number steps only where the content is a real sequence, such as guide steps.

## 10. Support and money

The word for this is "Support". Route `support/`, nav label "Support", page heading "Support this project".

### Support page (dedicated, laid out like About)

In this order:

1. Intro: why a printer is needed. Owner-written (`TODO(user)`).
2. Goal bar, from `data/site.json`: draw the raised amount against the full goal, with a marker at the minimum labelled for a refurbished printer. Amounts and the deadline shown as plain text. The deadline is `2027-03-31` (owner to confirm).
3. Progress note: shown only when `progress_note` is non-empty. Plain text, written by the owner. If empty, show nothing, not a placeholder sentence.
4. "Sponsor on GitHub" button linking to `https://github.com/sponsors/kathiravanbtm`.
5. What the money buys, and what happens if the goal is missed. Owner-written (`TODO(user)`). You do not write promises.
6. Supporters list: names from `supporters`, each with consent. If the list is empty, show one plain line saying no supporters are listed yet. Never generate names.
7. UPI block: hidden unless `upi.enabled` is true and `assets/img/upi-qr.png` exists. Never fabricate a UPI ID or QR.

### Compact support card

One reusable component in `shell.js`: a single sentence (owner-written, `TODO(user)`), a thin goal bar, and one link labelled "See how to support". It appears at the end of Home, About, Credits, Guide and every variant page. It is quiet: no banner styling, no colour fill, no popup.

### Elsewhere

- `.github/FUNDING.yml` contains `github: kathiravanbtm`.
- A small "Support this project" link in the footer on every page.
- No pop-ups, banners, countdown timers or urgency wording anywhere.

## 11. Community and feedback

- Issue forms with fields for model, variant, printer, filament, nozzle, layer height, slicer, result and photos. Variant pages link to them with prefilled title and labels, for example `.../issues/new?template=build-report.yml&title=...&labels=...`. Try prefilling form fields by field id and check whether GitHub honours it. If not, fall back to title and labels and say so in the README. The repo slug lives in `data/site.json` as `repo` (owner to supply).
- The Feedback page links to the four issue forms (public route) and offers an email route: a `mailto:` link to `kathiravanbtm@gmail.com` with a prefilled subject and a short body template. The address is read from `data/site.json` (`contact_email`). Do not add a hosted form service. Tell the owner in the milestone summary that the address will be visible in the page source.
- The Feedback page also says in two or three sentences how requests are handled. The owner writes that text (`TODO(user)`).

## 12. Quality floor

- Responsive from 360px wide, no horizontal page scroll.
- Everything works by keyboard: the sidebar tree, the file chips, the viewer's reset button, the header navigation. Visible focus. Semantic landmarks. `lang="en"`. Contrast at least 4.5:1. Alt text on images.
- Shell (HTML, CSS and JS, excluding vendor) at most 150 KB uncompressed. Images lazy-load.
- No analytics, cookies, web fonts or third-party requests in v1. The only external fetches are STL files the visitor chooses to load and links they click. The light/dark preference is saved in local storage.
- A deep link to any fixed page or hash route must work after a hard refresh.

## 13. Workflow and commits

- Work one milestone at a time. At the end of each: summarise what changed, list what the owner must supply or decide, then stop and wait.
- If browser automation is available, screenshot at 1280px and 390px wide and review before reporting done. If not, say visual checks are pending.
- Commit locally only. Never run `git push` in any form, never add or change remotes, never ask for or handle credentials or tokens. The owner reviews and pushes. Never commit secrets, never run destructive commands outside this repo, never rewrite existing commits.
- When blocked or unsure, ask. Do not fill the gap.

### Commit style

- Commit iteratively. One logical change per commit, several commits per milestone, built up step by step. Never one large dump at the end of a milestone.
- Run `npm run validate` and `npm run test` before every commit.
- Subject line: short, imperative, lower-case start is fine, under 72 characters. Examples: `add hash router with not-found route`, `validator: reject hosted files with no license_url`, `fix drawer focus trap on mobile`.
- Body: plain sentences in the first person or neutral voice, saying what changed, why, and what is still not done or was tried and dropped. Two to six lines is normal. Small fixes may have a one-line body.
- Write the way a person working through a project writes: specific, sometimes a little rough, never templated. Do not use boilerplate, marketing tone, bullet-point headers in every message, or the same opening phrase repeatedly.
- No emoji. No fake history: no backdated commits, no invented authors, no rewriting of earlier commits.
- The README states, in one plain line, that AI assistance was used for parts of the build. The same line appears on the About page structure.

## 14. Decisions the owner still owes

Ask these in the first message of the first session. Proceed on the default only if the owner says to.

| Decision | Default |
| --- | --- |
| Repo name and `repo` slug | none, ask |
| Site title and tagline | none, ask |
| Content license (owner's guide text and original designs only; third-party files keep their own licenses) | CC BY-NC 4.0 |
| Code license | MIT |
| Goal deadline | 2027-03-31 |
| Analytics | none |
| UPI QR | disabled |
| Contact email on the Feedback page | kathiravanbtm@gmail.com |
| Support card sentence and Support page text | none, owner writes |

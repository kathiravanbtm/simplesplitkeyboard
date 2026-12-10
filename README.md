# Simple Split Keyboard

A static site for building handwired split keyboards and finding printable case and plate files for Corne and Cornedeon. Files are credited to their authors and linked to the original listing.

## Run locally

```sh
npm run dev
```

Open http://localhost:8000/. The dev server sends `Cache-Control: no-cache`, so
a normal refresh always shows your latest edits. Pass a port to run elsewhere:
`node scripts/dev-server.mjs 8123`.

The plain `python3 -m http.server 8000` works too, but the browser may serve a
cached copy of a changed JSON or JS file; hard refresh (Ctrl+Shift+R) if an edit
does not appear.

The site starts in light mode. The theme toggle saves your choice in browser
storage so it stays selected after refreshes and page navigation.

## Scripts

- `npm run dev` starts the local server on port 8000 with no-cache headers.
- `npm run validate` checks the site and model data.
- `npm run test` runs the validator against deliberately broken samples.
- `npm run links` checks every source, license and author link in the production data, plus the sponsor link.
- `npm run release` fails on leftover placeholders, an incomplete About page, or a fixed page without a title, description or h1.

Node scripts use only Node built-ins. There are no dependencies and no build step.

Before deploying, work through `RELEASE_CHECKLIST.md`. It covers the four local checks, the one-time GitHub Pages setup and the post-deploy checks.

## Layout

Fixed pages are real HTML files. Model and variant views are hash routes inside `index.html`.

```
index.html
404.html
about/  guide/  credits/  support/  feedback/
assets/css/  assets/js/  assets/img/  assets/vendor/
content/guide/
data/site.json  data/models/
files/<model>/<variant>/
scripts/
```

## Data and credit rules

- Never invent file URLs, authors, licenses, key counts, dimensions, print settings, bills of materials, guide text, progress updates or supporter names.
- Every file entry needs an author, a license and a source URL.
- Third-party files are linked by default. A copy is hosted only when the owner has set `hosted`, `redistribution_ok` and `license_url` after reading the license.
- Use the original listing as the source, never an aggregator such as Yeggi.
- Optional variant card images are owner-supplied 4:3 WebP files (up to 120 KB) in `assets/img/`, referenced by that variant's `image` field. A name placeholder is shown when no image is supplied.

## Licensing

| File | License | Covers |
| --- | --- | --- |
| `LICENSE` | MIT | Code only: page HTML, `assets/css/`, `assets/js/`, `scripts/`, `package.json` |
| `CONTENT_LICENSE.md` | CC BY-NC 4.0 | The owner's written content, `data/` descriptions and owner-made images |
| `files/corne/*.stl` | CC BY 4.0 | Remixed from Daniel Yordanov's wireless Corne base, credited individually on the Credits page |
| `files/cornedeon/*.stl` | CC BY 4.0 | Remixed from alko's Cornedeon base, credited individually on the Credits page |
| `files/tools/minimal flat keycap*.stl` | CC BY 4.0 | takuma3_'s keycaps, converted from 3MF and credited on the Credits page |
| `files/tools/keypuller.stl` | CC BY-NC-SA 4.0 | al177's keycap puller, hosted and credited on the Credits page |
| `THIRD_PARTY.md` | Each library's own license | `assets/vendor/` |
| Credits page | Each author's own license | Third-party files, shown per file |

Third-party files keep their authors' licenses. The site's own licenses do not cover them, and do not cover the site name or logo.

## Issue forms

The four issue forms live in `.github/ISSUE_TEMPLATE/`. Variant pages link to them with a prefilled title and labels. Field-level prefill by input id is checked in a later milestone; if GitHub does not honour it, the links fall back to title and labels.

## AI assistance

AI assistance was used for parts of the build.

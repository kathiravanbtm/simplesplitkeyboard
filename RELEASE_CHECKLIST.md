# Release checklist

This file is the last gate before the site goes to GitHub Pages. Work through it
in order and do not skip a step because an earlier one passed.

## 1. Local checks

Run all four scripts from the repository root:

```
npm run validate
npm run test
npm run links
npm run release
```

- `validate` checks the data model and credits. The three missing model images
  are warnings today; they become errors only if the owner decides they should.
- `test` proves the validator still catches the broken fixtures.
- `links` fetches every `source_url`, `license_url` and `author_url` in the
  production data. A blocked or timed-out host is a failure, not a warning.
- `release` fails while any `TODO(user)` remains outside `data/dev/`, while the
  About page still holds placeholder blocks, while production data mentions the
  dev fixture, or while a fixed page lacks a `<title>`, a meta description or
  an `<h1>`.

Do not edit a check to make it pass. Fix the content or ask the owner.

## 2. Content the owner must supply

- Guide text for all seven sections.
- Support intro, what the money buys, what happens if the goal is missed, and
  the compact support card sentence.
- A progress note only if there is real progress to report.
- Supporter names, each with `consent: true`. Never add a name without it.
- UPI QR and `upi.enabled` only if the owner enables that route.
- The Credits licensing notice wording.
- About: who, why, what the money buys, and how AI assistance was used.
- Feedback handling text.
- Real goal amounts, the deadline and any raised total.
- Model images at `assets/img/<model>.webp`, at most 120 KB each and 4:3.

The owner alone sets `hosted`, `redistribution_ok` and `tested_by_me`. A file is
hosted only when the license allows redistribution and the required flags and
`license_url` are present.

## 3. GitHub Pages setup

Do this once, before the first deploy.

1. Open the repository settings and choose Pages.
2. Under Build and deployment, set Source to Deploy from a branch.
3. Set the branch to `main` and the folder to `/ (root)`, then save.
4. Confirm `.nojekyll` is present in the repository root. It stops Jekyll from
   ignoring folders whose names start with an underscore.
5. Under the custom domain setting, leave the default project URL unless the
   owner supplies a domain. `https://kathiravanbtm.github.io/simplesplitkeyboard/`
   is the expected project path, and every site URL is relative so the path
   works without changes.
6. Turn on Enforce HTTPS once the certificate is ready.

The first deploy starts when the owner pushes `main`. This repository never
pushes from the build session; the owner reviews and pushes.

## 4. After the deploy

Open the deployed site in a fresh browser profile and check each item.

- The Pages build finished without an error. Check the Pages build status or the
  Actions log.
- The home page loads at the project URL, not only at the domain root.
- Every fixed page loads directly by URL: About, Guide, Credits, Support and
  Feedback. Refresh each one and confirm it still renders.
- An unknown path shows the 404 page and its links work.
- A model and a variant open from a fresh URL with the hash route intact, for
  example `#/corne/tented`, and the sidebar marks the current item.
- The Guide lists all seven sections in order and the section links land on the
  right heading.
- The Credits page lists every production file and both libraries, and its
  license links open the vendored texts.
- The Support page shows the real goal, the deadline and any progress note. No
  supporters appear without consent.
- The Feedback page opens the four issue forms and the `mailto:` link.
- On a variant with a hosted file, the viewer loads the STL, the file bar works
  by keyboard, the reset button works and the dimensions are shown.
- No `TODO(user)` or placeholder sentence is visible on any page.
- The browser console has no uncaught errors.
- Under a production hostname the dev fixture does not appear anywhere.
- The only third-party requests are STL files the visitor chose to load and
  links the visitor clicked. No analytics, cookies, web fonts or CDN requests.
- At 360px wide no page scrolls sideways. The drawer opens, closes on Escape and
  returns focus to the toggle. All controls have a visible focus outline.
- Check light and dark mode for readable text and a visible goal bar.

If a check fails, fix it locally, run the four scripts again, and ask the owner
to redeploy.

## 5. Record the release

After a successful deploy, note the date and the deployed commit in the owner's
release record. Do not edit old commits or history to make a release date fit.

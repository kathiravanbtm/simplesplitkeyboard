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
- `release` fails while any `TODO(user)` remains, while the About page still
  holds placeholder blocks, or while a fixed page lacks a `<title>`, a meta
  description or an `<h1>`.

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

## 3. GitHub Pages setup walkthrough

This has to be done by the repository owner. The build session never enables
Pages, pushes or changes remotes.

1. Open `https://github.com/kathiravanbtm/simplesplitkeyboard` and sign in as the
   owner.
2. Click the Settings tab in the repository navigation.
3. In the left sidebar, find Code and automation and click Pages. If you do not
   see it, you are not signed in as an owner or admin.
4. Under Build and deployment, open the Source dropdown and choose Deploy from a
   branch.
5. Set Branch to `main` and the folder next to it to `/ (root)`. Click Save.
6. Confirm `.nojekyll` is present in the repository root. It stops Jekyll from
   ignoring folders whose names start with an underscore.
7. The first deployment starts when `main` is pushed. Watch the Actions tab for
   the pages build and deployment workflow, or watch the deployment status on
   the Pages settings page.
8. When the build finishes, the Pages settings page shows the live address and a
   Visit site button. The expected address is
   `https://kathiravanbtm.github.io/simplesplitkeyboard/`.
9. Confirm the deployment finished by checking for a green check on the workflow
   run and a deployment entry that names the pushed commit. Open the address and
   hard refresh once.
10. Leave the custom domain empty unless the owner supplies a domain. Every site
    URL is relative, so the project path works without changes.
11. Once GitHub has issued the certificate, turn on Enforce HTTPS.

## 4. Post-deploy checklist

Open the live site in a fresh private window with the browser console and the
Network panel open. Use `https://kathiravanbtm.github.io/simplesplitkeyboard/`
as the base for the paths below.

### Fixed pages

- [ ] Home loads: `/`
- [ ] About loads: `/about/`
- [ ] Guide loads: `/guide/`
- [ ] Credits loads: `/credits/`
- [ ] Support loads: `/support/`
- [ ] Feedback loads: `/feedback/`
- [ ] The Guide lists all seven sections in order and its section links land on
      the right headings.
- [ ] Credits lists the production file entries and both libraries, and the
      license links open the vendored texts.
- [ ] Support shows the real goal, deadline and any progress note. No supporter
      appears without consent.
- [ ] Feedback shows the four issue forms and the handling text.
- [ ] Hard refresh each fixed page and confirm it still renders.
- [ ] The shared header, navigation, footer and license line appear on every
      page, and the current page is marked in the navigation.
- [ ] No `TODO(user)` or placeholder sentence is visible on any page.

### Not found

- [ ] A mistyped deep URL such as `/no-such-page/` shows the 404 page and the
      Home and model-grid links work.
- [ ] A mistyped hash route such as `/#/no-such-model` shows the in-app not-found
      state with a link home.

### Hash routes

- [ ] A model opens directly: `/#/corne`, with the variant grid and the current
      model marked in the sidebar.
- [ ] A variant opens directly: `/#/corne/tented`, with the status, summary,
      files, print settings, bill of materials and issue links in order.
- [ ] A file route opens directly: `/#/corne/tented/<file>` on a variant that
      has a file. If no variant has files yet, confirm the file bar is absent
      and note that this route cannot be exercised live.
- [ ] Switching model and variant in the sidebar works on desktop and in the
      drawer on mobile.

### Hard refresh on a deep link

- [ ] Open `/#/corne/tented` in a new tab, hard refresh, and confirm the same
      variant renders.
- [ ] Open `/guide/#wiring-the-matrix` in a new tab, hard refresh, and confirm
      the page scrolls to and focuses that section.
- [ ] Open a fixed page by its full path, hard refresh, and confirm it renders.

### Links

- [ ] The Sponsor on GitHub link on the Support page opens the sponsor profile.
- [ ] A compact support card's link opens the Support page.
- [ ] The Support this project link in the footer appears on every page and
      opens the Support page.
- [ ] The email link on Feedback opens a message to
      `kathiravanbtm@gmail.com` with the subject and body template filled in.
- [ ] All four Feedback issue links open the correct repository forms for a
      build report, a fit issue, a variant request and general feedback.

### Loading behaviour

- [ ] Opening a variant selects its first STL. If its known size is 5000 KB or
      less, the preview loads automatically on desktop and mobile. Larger files
      and files with an unknown size wait for the Load 3D preview button.
- [ ] The viewer shows file size before loading. Reset, top, bottom, left,
      right, front and back view controls work after loading.
- [ ] `marked` loads on the Guide page only. It is not requested on Home, About,
      Credits, Support or Feedback.
- [ ] Only production models and files appear in the model grid, sidebar and
      Credits page.

### Section 12 checks that only the live site can prove

- [ ] At 360px wide no page or workspace scrolls sideways.
- [ ] The drawer opens, closes on Escape, keeps focus inside while open and
      returns focus to the toggle.
- [ ] The sidebar tree, file chips, viewer reset button and header navigation all
      work by keyboard with a visible focus outline.
- [ ] Landmarks and `lang="en"` are present, and the skip link reaches main
      content.
- [ ] Text and controls meet 4.5:1 contrast in light and dark mode, and the goal
      bar and status badge stay visible.
- [ ] Light mode is the default. Switching themes persists through reloads and
      navigation to another fixed page.
- [ ] The console has no uncaught errors.
- [ ] Network requests stay on the site host apart from an STL the visitor chose
      to load and links the visitor clicked. No analytics, cookies, web fonts or
      CDN requests appear.
- [ ] `document.cookie` is empty. The only site storage is the saved light/dark
      preference.
- [ ] A deep link still works after a hard refresh under the project path.

If a check fails, fix it locally, run the four scripts in section 1 again, and
ask the owner to redeploy.

## 5. Record the release

After a successful deploy, note the date and the deployed commit in the owner's
release record. Do not edit old commits or history to make a release date fit.

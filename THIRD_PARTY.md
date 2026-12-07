This file covers only the vendored libraries in assets/vendor/.

Nothing here is modified. Each library keeps the license text shipped with its
release, next to the files.

## three.js 0.160.0

- License: MIT. Full text in `assets/vendor/three/0.160.0/LICENSE`
  (Copyright 2010-2023 three.js authors).
- Source: `https://registry.npmjs.org/three/-/three-0.160.0.tgz`
  (sha256 of the tarball: `1ee2f935c4f555814b388e87b5ef78a44856bd2e9d0feb88643a6e193fb42856`).
- Why this version: it is the version suggested in AGENTS.md. It was checked
  against the npm registry and published well before the 14-day freshness rule.
- Files vendored, copied unchanged from the tarball:
  - `assets/vendor/three/0.160.0/three.module.js` from `package/build/three.module.js`
  - `assets/vendor/three/0.160.0/STLLoader.js` from `package/examples/jsm/loaders/STLLoader.js`
  - `assets/vendor/three/0.160.0/OrbitControls.js` from `package/examples/jsm/controls/OrbitControls.js`
- Used for: the 3D preview on variant pages only. Read from `assets/js/viewer.js`,
  which is loaded on demand.
- `marked` is not vendored yet. It will be added with its own version and license
  when the Guide page renders the markdown files.

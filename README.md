# Silhouette Atelier

An original browser game where you rotate, move and adjust the depth of 3D objects to match a projected shadow. Former working title: Shadow Architect.

![Moonlit rabbit study solved: two abstract pieces cast one rabbit shadow](docs/screenshots/desktop-solved.png)

| Single-object study | Paired study in progress |
| --- | --- |
| ![The brass key study at 8% shadow match](docs/screenshots/desktop-key.png) | ![Set sail paired study at 49% shadow match](docs/screenshots/desktop-pair.png) |

<p>
  <img src="docs/screenshots/phone-pair.png" alt="Below the surface paired study on a phone-sized screen" width="260">
  <img src="docs/screenshots/phone-help.png" alt="How-to-play card on a phone-sized screen" width="260">
</p>

Screenshots are from desktop Chrome (WebGL2) at 1440×900 and a 390×844 phone viewport. They are not from a real device.

## Run on your laptop

Install Node.js 20 or newer, open Terminal in this folder, then run:

```sh
npm run dev
```

Open http://localhost:5173 in your browser. Running the game and rebuilding it require no npm packages: Three.js and the photo textures are included. Stop the server with Ctrl+C.

To run the geometry/projection tests, install the test dependency first:

```sh
npm install
npm test
```

## Continue in Codex

Open this folder as a local project in Codex. Give it this first task:

> Read AGENTS.md and CODEX_HANDOFF.md. Run npm run dev, inspect the game, and continue developing Silhouette Atelier. Preserve the existing shadow physics, 75% assisted alignment, sharp target outline, and independent controls for two-object puzzles. Keep it local and unpublished unless I ask otherwise.

## Put it on GitHub

With Git and GitHub CLI installed, run these commands from this folder. The last command creates a private repository in your GitHub account and pushes the source:

```sh
git init -b main
git add .
git commit -m "Initial Silhouette Atelier game"
gh auth login
gh repo create silhouette-atelier --private --source=. --remote=origin --push
```

Alternatively, create a local repository in GitHub Desktop using this folder, then choose Publish repository and keep it private.

This export has no connection to the original ChatGPT Site repository. It contains no Git history, hosting identity or access credentials. The conversation itself is not transferred; CODEX_HANDOFF.md carries the project context.

## iPhone / iPad

To test on the same Wi-Fi network, run:

```sh
npm run dev -- --host=0.0.0.0
```

Open `http://YOUR-LAPTOP-LAN-IP:5173` in Safari. The laptop must remain running and reachable on that network. This is a development preview. An installable Home Screen app or App Store package has not been prepared yet.

## Source files

| File | Purpose |
| --- | --- |
| `models.js` | Original key, cup, chair and paired abstract sculptures |
| `gameplay.js` | Piece selection, controls, projection, scoring, progress, auto-alignment |
| `app.js` | Scene, photographic materials, lighting, WebGL and compatible renderer |
| `index.template.html` | Responsive interface, branding and startup |
| `scripts/build.mjs` | Produces one self-contained HTML game |
| `dist/index.html` | Ready-to-run build; rebuild after editing source |
| `assets/` | Vendored engine, original downloaded maps and processed runtime textures |
| `puzzle-tests.cjs` | Geometry and physical projection checks |

## Included studies

Key, ceramic cup, wooden chair, and paired abstract sculptures whose combined shadows form a sailboat, fish or rabbit. Choose any study through the Studies menu. Piece 1 and Piece 2 are independently controlled. At 75% combined overlap, all pieces smoothly align to their target poses.

## Status and licensing

This is a playable draft, not a released native app. Phone-sized browser testing and the compatible renderer passed. Actual iPhone/iPad WebGL quality and device performance remain unverified. The compatible renderer approximates surface lighting; geometric shadow projection is calculated from the actual meshes. Full ray-traced global illumination and gravity are not simulated.

Three.js r170 is MIT licensed; see LICENSE-THREE.txt. Photographic textures are CC0 from Poly Haven; sources and hashes are in texture-provenance.json and AUTHORED-ASSETS.md. Original game code has no public license selected; package.json is private. No Shadowmatic models, art, level data or music are included.

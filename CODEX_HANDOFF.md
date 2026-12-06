# Project handoff: Silhouette Atelier

## User intent and preferences

- Henrique is building an original atmospheric light-and-shadow puzzle for iPhone, with iPad support also useful.
- The chosen name is **Silhouette Atelier**. The prototype previously used **Shadow Architect**. The exported interface adopts the chosen name; the legacy localStorage key intentionally remains unchanged.
- Objects should be recognizable, realistically textured 3D geometry, with shadows produced by actual light/geometry relationships.
- He explicitly requested smooth automatic adjustment once overlap reaches **75%**. Do not restore the earlier 92% completion rule.
- He requested a sharper target outline. Display targets render at **1024 × 1024**, independently of the **192 × 192** scoring mask.
- He requested more objects and puzzles with two separate abstract objects that combine into one defined shadow, and asked us to check Shadowmatic as a reference. Geometry and authored profiles here are original.
- Preserve his preference to **keep this as an unpublished draft**. GitHub backup may be private. Do not deploy or publish the game without his instruction.
- This project is distinct from his other project, The Chamber of Light, which concerns mirrors/prisms on a tabletop. Do not mix them together.

## Current implementation

- Three.js r170, bundled locally. Vanilla JavaScript and HTML/CSS.
- Classic inline script in the final build: an earlier module-script file hung in the iPhone attachment viewer. All runtime assets are embedded; there are no network fetches after the page loads.
- Fixed spotlight, receiver plane, physical perspective projection, dynamic WebGL shadow map, PBR photo textures, studio environment.
- Compatible Canvas 2D renderer when WebGL2 is unavailable. It projects the same actual triangles and uses photographic textures, with approximate surface lighting.
- Six study families: key, cup, chair, two-piece boat, two-piece fish, two-piece rabbit. Later cycles vary initial poses; single-object targets also vary.
- Abstract pieces are closed, depth-warped meshes constructed along rays from the spotlight. They exist separately at different depths and combine into a recognizable silhouette at their target poses.
- Combined matching uses the union of both projected meshes. Controls select a piece by button or raycast tap. Rotate, Move, Depth and Roll act on the selected piece.
- Nudge acts on the selected piece. Reset resets all pieces. At 75% combined overlap, every piece animates to its target over 400 ms and completion is recorded once.
- Local progress persists under `shadow-architect-v1`; schema 2 migrates prior progress. No backend, accounts, cloud sync or analytics.

## Verification completed

- JavaScript syntax checks and self-contained builds passed.
- Six geometry/projection cases passed: finite coordinates/normals, unclipped target silhouettes, independent pieces affect the shadow, pair projection equals the union of individual projections, and abstract solids have closed indexed topology.
- Browser-tested collection selection, piece switching, Nudge, two-piece combined score, 75% auto-alignment of both pieces and 100% completed sailboat.
- Visually checked cup, chair, fish, rabbit and boat in a 390 × 844 browser frame. Paired camera framing was expanded to keep both abstract meshes visible.
- Test browser had WebGL disabled. **Do not claim actual iPhone/iPad or WebGL performance has passed.**

## Sensible next work

1. Run locally and test on the user's physical iPhone/iPad in Safari.
2. Verify WebGL appearance and compare displayed shadow against the outline and score.
3. Improve surface realism, mesh finishing and object variety as requested.
4. If asked, add installable PWA assets/offline caching, or package with Capacitor for an iOS build. No such packaging exists yet.
5. Keep the game original. No paid generation service is required; no API keys are configured or needed.

## Commands

```sh
npm run dev
npm run build
npm install
npm test
```

The README includes optional LAN preview and private GitHub setup instructions. Build and dev commands work without installing packages. Only tests need the dev dependency.

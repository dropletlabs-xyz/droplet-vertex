# Droplet Vertex — website

Marketing site for Droplet Vertex, the Droplet Labs humanoid data business
("Data infrastructure for the humanoid buildout"). Static HTML/CSS/JS, no build step, no frameworks.

## Run locally

```
python tools/serve.py 8806
```

Open http://localhost:8806 (no-cache server). `?lang=zh` opens the Chinese version.

## Pages

| Page | Sections |
| --- | --- |
| `index.html` home | Hero · 01 Thesis · 02 What we deliver (links to the pages below) · 03 Contact |
| `data.html` Data | One episode · Spec · Coverage |
| `body.html` Any body | Retargeting · Raw stays |
| `trust.html` Trust | Quality gates · Provenance |
| `work.html` Work with us | Tiers · Get in touch |

The nav, its dropdown submenus, the phone menu, each sub-page header, the "Next" link and the footer
are all built by `js/main.js` from `pages` in `content.js`. Add or rename a submenu item there.

## Where things live

| File | What it holds |
| --- | --- |
| `content.js` | **All copy**, English and Chinese, same keys. Edit words here only. Also the contact email, the parent link and the page list. |
| `*.html` | Page structure; text is filled in from `content.js` via `data-t` / `data-th`. Each page loads only the figure scripts it uses. |
| `styles.css` | Design layer: colours, type, layout, responsive rules. |
| `js/core.js` | Shared 3D math, camera projection, canvas sizing, off-screen pausing loop, SHA-256. |
| `js/sim.js` | The procedural "recording": two 26-joint hands (OpenXR layout), head pose, objects, validity, contact. Every figure samples it. |
| `js/hero.js` | Fig. 00, the orbitable live capture in the hero. |
| `js/thesis.js` | Fig. 01, video pixels vs action trajectories. |
| `js/episode.js` | Fig. 02, first-person stereo views + scrubbable multi-track timeline (hash is a real SHA-256 of the track data). |
| `js/diversity.js` | Fig. 03, task × scene × object cube. |
| `js/body.js` | Fig. 04, retargeting: human, dexterous hand, parallel gripper, arm (real IK). |
| `js/gates.js` | Fig. 05, three quality gates. |
| `js/proof.js` | Fig. 06, Merkle tree of a day's clips (real SHA-256), anchored root. |
| `js/drop.js` | Footer droplet point cloud. |
| `js/main.js` | Shell (nav + submenus, phone menu, footer), language switch, reveal-on-scroll, progress chain. |

## Type

Hubot Sans (display, wide), Mona Sans (text), Martian Mono (data labels), Doto (dot-matrix section numbers),
Noto Sans SC (Chinese, loaded only when needed). All from Google Fonts.

## Debug parameters

`?static` draws one frame and skips transitions (for screenshots) · `?ht=4.5` hero start time ·
`?cam=yaw,pitch,dist,follow` hero camera · `?bm=0..3` retargeting mode.

## Before going live

- Live at https://vertex.dropletlabs.xyz/ (GitHub Pages, branch `main`, custom domain set by the `CNAME` file; DNS is a CNAME record in Cloudflare pointing to `dropletlabs-xyz.github.io`). `og:image` uses that domain.
- Contact email comes from `VX_CONTENT.site.email` (currently support@dropletlabs.xyz).
- Animations deliberately ignore `prefers-reduced-motion` (same choice as the Droplet Labs site).

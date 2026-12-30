# Vertex — website

Pitch site for Vertex, custom training data for robotics, operated by Droplet Labs.
Static HTML/CSS/JS, no build step, no frameworks.

## Run locally

```
python tools/serve.py 8806
```

Open http://localhost:8806 (no-cache server). `?lang=zh` opens the Chinese version.

## Idea

A vertex is the point where lines meet. Two lights, one warm (studio) and one cool (real workplaces), meet on
the task; where they overlap the light is white. The logo, the pictures and the contact section
all use this. The interface itself is only black, white and grey: every colour on the site comes from the two lights.

## Pages

| Page | Sections |
| --- | --- |
| `index.html` Home | One continuous camera move: the task → `#studio` → `#network` → `#line`. Then services and contact |
| `data.html` Data services | Data modalities · Project specification · Condition coverage |
| `body.html` Embodiments | Robots and end effectors · World models and evaluation |
| `trust.html` Quality and compliance | Quality control · Consent and licensing |
| `work.html` Submit a brief | Project brief form (choices become an e-mail draft). Reached from the buttons, not listed as a service |

## Where things live

| File | What it holds |
| --- | --- |
| `content.js` | **All copy**, English and Chinese, same keys. Edit words here only. Also the contact e-mail and page list. |
| `*.html` | Page structure; text is filled in from `content.js` through `data-t`, `data-rows`, `data-steps`, `data-ctl`, `data-each`. |
| `styles.css` | Colours, type, layout, responsive rules. |
| `js/main.js` | Menu, phone menu, footer, language switch, project brief form. |
| `js/logo.js` | The wordmark as inline SVG. Files for other uses are in `assets/`. |
| `js/core.js` | Vectors, easing, canvas sizing, animation loop: pauses off screen, 60 fps while the visitor scrolls or points, 30 fps otherwise. |
| `js/sim.js` | The demonstration: two 26-joint hands, head pose and objects as a function of time. Grips are solved so that fingers stop at the surface of the part. |
| `js/gl.js` | Small WebGL2 renderer: capsules and boxes, two shadow-casting spotlights with visible beams, bloom, grain, data layers. Draws at most 1.7 million pixels per frame and lowers that when frames come late. |
| `js/set.js` | Everything that stands on set: operator, robots, benches, sets, camera rigs, factory stations, line modules. |
| `js/home.js` `js/take.js` `js/lineup.js` `js/sheet.js` | Home camera move · four data layers · embodiment line-up · contact sheets. |

Without WebGL the home page shows `assets/still-1..4.jpg` and the other pictures are hidden.

## Logo files

`vertex-logo.svg` (dark background) · `vertex-logo-light.svg` (light background) · `vertex-logo-white.svg` ·
`vertex-logo-black.svg` · `vertex-mark.svg` · `vertex-mark-light.svg` · `vertex-tile.svg` (app icon) · `favicon.svg`

## Type

Special Gothic (text and headings), Special Gothic Expanded One (wordmark, outlined), Noto Sans SC (Chinese, loaded only when needed).

## Debug parameters

`?u=0..3` holds the home camera at one position · `?st=4.4` moment of the demonstration ·
`?set=line|kitchen|depot`, `?light=both|warm|low`, `?cam=wide|close|ego` studio options · `?static` draws one frame.

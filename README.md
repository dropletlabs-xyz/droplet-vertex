# Vertex — website

Pitch site for Vertex, custom training data for robotics, operated by Droplet Labs.
Static HTML/CSS/JS, no build step, no frameworks.

## Run locally

```
python tools/serve.py 8806
```

Open http://localhost:8806 (no-cache server). `?lang=zh` opens the Chinese version.

## Idea

A person demonstrates a task, a sheet of light passes over it, and a robot carries on with the same motion. Two lights
meet on that task: warm for the person, cool for the robot. The logo, the pictures and the closing section use the same
two lights. The interface itself is only black, white and grey.

## Layout

- Words stand on the left, pictures on the right or in a row of windows with their captions directly below.
- Words never lie on a picture that moves, and nothing in the page is moved on every frame.
- Every page opens with a title, one or two sentences and one picture that shows the message.

## Pages

| Page | Sections |
| --- | --- |
| `index.html` Home | One continuous camera move beside the words: person and robot → `#studio` → `#network` → `#line`. Then services, `#vision` and contact |
| `data.html` Data services | `#layers` four kinds of data from one moment · `#coverage` nine conditions · `#spec` project specification |
| `body.html` Robots | `#lineup` a person and three robots in step · `#signals` recorded and derived signals · `#models` world models and evaluation |
| `trust.html` Quality and compliance | `#quality` take review and three checks · `#verdict` outcome and data quality · `#rights` consent and licensing |
| `work.html` Submit a brief | One open question and optional choices; they become an e-mail draft or copied text. Nothing is sent by the page |

## Where things live

| File | What it holds |
| --- | --- |
| `content.js` | **All copy**, English and Chinese, same keys. Edit words here only. Also the contact e-mail and page list. |
| `*.html` | Page structure; text is filled in from `content.js` through `data-t`, `data-lines` and `data-rows`. |
| `styles.css` | Colours, type, layout, responsive rules. |
| `js/main.js` | Menu, phone menu, footer, language switch, page headings, brief form. |
| `js/logo.js` | The wordmark as inline SVG. Files for other uses are in `assets/`. |
| `js/core.js` | Vectors, easing, animation loop: pauses off screen, 60 fps while the visitor scrolls or points, 30 fps otherwise. |
| `js/sim.js` | The demonstration: two 26-joint hands, head pose and objects as a function of time. Grips are solved so that fingers stop at the surface of the part. |
| `js/gl.js` | Small WebGL2 renderer: capsules and boxes, two shadow-casting spotlights with visible beams, bloom, grain, data layers, scan plane, fine lines. Limits the pixels per frame and lowers them when frames come late. |
| `js/set.js` | Everything that stands on set: operator, robots, benches, sets, camera rigs, factory stations, line modules. |
| `js/home.js` `js/take.js` `js/lineup.js` `js/sheet.js` | Home camera move · four data windows · four robot windows · conditions, camera views and take review. |

Without WebGL the home page shows `assets/still-1..4.jpg` and the other pages show the captions only.

## Type and language

- Latin: Zalando Sans in its wide cuts. Chinese: Glow Sans SC, widest cut for headings, slightly wide for text. Both are
  under the SIL Open Font License; the texts are in `assets/fonts/`. The changed files are named "Vertex Sans", as the
  licence asks.
- The wordmark is drawn from Special Gothic Expanded One and stored as outlines.
- The Chinese files hold only the characters the site uses. After adding Chinese words, run
  `python tools/fonts.py --check`, and rebuild with `python tools/fonts.py <folder with the originals>` if any are missing.
- The site opens in English. The switch to Chinese is in the footer and lasts for the visit. `?lang=zh` opens a page in
  Chinese directly.

## Logo files

`vertex-logo.svg` (dark background) · `vertex-logo-light.svg` (light background) · `vertex-logo-white.svg` ·
`vertex-logo-black.svg` · `vertex-mark.svg` · `vertex-mark-light.svg` · `vertex-tile.svg` (app icon) · `favicon.svg`

## Debug parameters

`?u=0..3` holds the home camera at one position · `?st=4.4` moment of the demonstration ·
`?sc=0..1` position of the scan · `?set=line|kitchen|depot` studio set · `?static` draws one frame.

# BlobNotes

A small note-taking tool. Made for a design project to promote collective thinking in classroom settings where every session has a unique visual outcome. Click to drop a note. Notes that sit close together melt into one organic blob, and each group of blobs is detected as a cluster. Built with plain HTML, CSS and JavaScript. 

**Live demo:** _https://fixed-chocolate-lacp8dxp.edgeone.dev/_

## Run it

Extract or clone the whole folder, then open `index.html` in a browser. That is all.

`index.html` needs the `css/` and `js/` folders next to it. Opening it from inside a zip, or copying only that one file, will not work.

To host it, push the folder to GitHub and turn on **Settings > Pages** for the main branch.

## Controls

| Action | What it does |
| --- | --- |
| Click empty space | Add a blob and start typing |
| Drag a blob | Move it. Blobs that get close pull toward each other and merge |
| Click a blob | Edit its text |
| Hold a blob + press `1`-`9` | Set the text size. The blob grows or shrinks with it |
| Hold a blob with the **right** mouse button + `1`-`9` | Change its colour. The palette is ordered around the colour wheel (`1` = reds, `9` = pinks). Press the same number again to step through the hues in that group |
| Right-click and drag | Moves a blob just like a left-click drag |
| Hold a blob (either button) + `Esc` | Delete it |
| `Esc` | Undo the last step (including a deletion) |
| Colour wheel | Change the background hue |
| Slider button (top right) | Open the settings panel |

The depth bar at the bottom right scores your session from the number of blobs, clusters, connections and the variety of sizes inside clusters. The formula is in `js/depth.js`.

## Project layout

```
index.html        page structure
css/style.css     all styling (colours, fonts and spacing are variables at the top)
js/config.js      every setting, with comments. Start here
js/state.js       shared state and the undo history
js/blobs.js       create, edit and delete blobs, colours
js/input.js       mouse, touch and keyboard
js/physics.js     growth, magnetism, clusters
js/render.js      drawing blobs and the goo filter
js/depth.js       the depth level formula
js/ui.js          date, settings panel, colour wheel, title
js/main.js        start-up and window resize
fonts/            optional font files
```

The scripts are plain `<script>` tags loaded in order, so the page also works when opened straight from disk.

## Customise

- **Behaviour, sizes, colours of blobs, depth formula:** `js/config.js`
- **Page colours, fonts, spacing:** variables at the top of `css/style.css`
- **How strongly blobs merge:** `GOO_BLUR` and `GOO_CUTOFF` (look) and `ATTRACT_*`, `OVERLAP` (movement)
- **Palette:** `PALETTE` is a list of hues. Each blob is darkened until white text on it passes `MIN_TEXT_CONTRAST`

From the browser console: `getClusters()` returns the note text grouped by cluster, and `getDepth()` returns the depth scores.

## Troubleshooting

- **Blank page or a message about css and js:** the folders are not next to `index.html`. Extract the zip fully, or use the live demo.
- **Title font looks different:** Iosevka Charon is only used if installed or added to `fonts/`. See `fonts/README.md`.
- **No web fonts offline:** Intel One Mono and Figtree load from Google Fonts. Without internet the page uses fallback fonts.

## Accessibility

Keyboard focus outlines, labelled controls, screen-reader announcements for adding, undoing and resizing, and reduced-motion support. Blobs themselves are still created and moved with a pointer only.

## Licence

MIT [Advaith Manojkumar].

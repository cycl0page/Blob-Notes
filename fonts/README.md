# Fonts

The page works without anything in this folder. It falls back to a system font.

- **Iosevka Charon** (title): used automatically if it is installed on your computer.
  To ship it with the project, add `IosevkaCharon-Regular.woff2` to this folder and uncomment the `@font-face` block at the top of `css/style.css`.
  Check the font's licence before committing the file.
- **Intel One Mono** and **Figtree** are loaded from Google Fonts in `index.html`.

To use different fonts, change the three `--font-*` variables at the top of `css/style.css`.

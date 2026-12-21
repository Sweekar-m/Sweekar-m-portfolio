# Sweekar M. · From Bengaluru

[Visit my rooftop](https://sweekar-m-portfolio.vercel.app/)

A personal portfolio written in HTML, CSS and JavaScript. The view switches between daylight and moonlight. Each project opens a short account of how it works and links to its source.

## Run locally

Use Node.js 22 or later to check the scripts, links and assets and build the static site. No packages to install.

```sh
node build.mjs
python3 -m http.server 8000 --directory dist
```

Open <http://localhost:8000>. The GitHub integration builds the same directory on Vercel.

## Editing

- Edit the introduction, projects, timeline and contact information in `index.html`. Each project has a regular GitHub link and a template for its reading view.
- `style.css` controls layout, typography, illustration crops and both colour palettes.
- `sky.js` restores the saved sky before the page paints. `portfolio.js` handles interactions. `sound.js` plays an original eight-bar loop with Web Audio only after a visitor opts in.
- `assets/art` contains the day and night views and a sheet of four spot illustrations created for this portfolio with generative AI.
- Fraunces, DM Sans and Caveat are served locally. See [font licences](assets/type/LICENSES.txt).

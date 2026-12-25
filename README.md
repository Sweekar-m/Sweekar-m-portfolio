# Sweekar M. — Software Engineer

[Visit the portfolio](https://sweekar-m-portfolio.vercel.app/)

An interactive WebGL 2 portfolio with three planetary landscapes. Drag a planet or use the left and right arrow keys when the canvas has focus. Click, tap or press Space to pause or resume rotation. The two circular buttons switch worlds.

## Run and deploy

Use Node.js 22 or later. There are no package dependencies.

```sh
node build.mjs
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. Vercel builds the same static directory on pushes to main. Browser tests run separately from the production build.

## Project map

- `index.html` contains the three project stories, source links, experience and contact details.
- `flight.js` maps the native scroll position to camera moves, the orbital route and the final horizon. Each project has its own anchor. Short landscape screens and visitors who prefer reduced motion get the compact gallery.
- `orbit.js` uses a seeded noise texture, ray–sphere intersections and a tilted orbital plane to render the planets. The animation pauses offscreen and honours reduced motion.
- The starfield and travel streaks are cached in `assets/sky.webp` and `assets/dust.webp`. The compositor moves these layers and the planet independently. On slow devices the renderer reduces its pixel budget and reuses the last surface between waypoints while scrolling.
- `assets/world*.webp` are static renders of the same shader used for project images and browsers without WebGL 2.
- `portfolio.js` handles navigation, project dialogs, pointer tilt, the Bengaluru clock and email copying.
- `style.css` defines the responsive layout. Local DM Sans fonts are covered by the [font licences](assets/type/LICENSES.txt).

Check that all three project links work with and without JavaScript, the mobile menu closes on Escape, and the worlds still switch with WebGL disabled.

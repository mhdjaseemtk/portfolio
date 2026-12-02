# Jaseem T K — Portfolio

An animated developer portfolio built with Vite, Three.js, GSAP ScrollTrigger and Lenis.

- A landing screen with a large serif headline, floating notes joined by thin curved lines,
  and glass cards circling a central portrait (swap in your photo with `portrait` in content.js).
- A small media card in the intro bends, twists and grows into a wide panel as you scroll
  (a WebGL plane that follows two page elements and morphs between them).
- One thick ribbon with round ends draws itself along the page as you scroll and weaves
  in front of and behind the panel.
- Heavy, inertial smooth scrolling, large light-weight type, pill header with a menu,
  word reveals, project cards that tilt up out of perspective and come into focus as they
  scroll in, a big statement the ribbon loops through, services, counting stats and a contact band.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in /dist
```

## Edit the content

All text is in **`src/content.js`**: name, headline, intro, projects, services, stats,
email, phone and socials.

- `portrait`: your photo for the landing (a cut-out PNG in `/public` works best, e.g. `'/me.png'`).
  `heroTitle`, `heroText`, `orbit`, `heroNotes` and `statement` hold the landing and statement text.
- `panelMedia`: an image or `.mp4` URL to show inside the bending panel instead of the
  generated swirl (put the file in `/public` for the most reliable loading).
- Project cards use the screenshots from jaseem.work. To be safe, copy them into
  `public/images/` and change each `image` to `'/images/name.png'`.
- The ribbon's route is the `route` list in `src/main.js`: each point is anchored to a page
  element, with x as a share of screen width, y as a share of that element's height, and a
  depth (positive = in front of the panel, negative = behind).

## Files

| File | What it does |
| --- | --- |
| `src/content.js` | All editable text and project data |
| `src/scene.js` | WebGL: the bending panel shader and the drawn ribbon |
| `src/main.js` | Smooth scroll, menu, loader, reveals, ribbon route, scroll triggers |
| `src/style.css` | Colors and type tokens at the top, then each section |

## Deploy

Push this folder to GitHub, then import it at vercel.com/new (framework preset: Vite).

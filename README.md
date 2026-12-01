# Portfolio

A vinyl-themed personal site in plain HTML, CSS and JavaScript, deployed on Vercel.
`site/` is the whole website. There is no build step.

## Work on it

```
python -m http.server --directory site     # preview at http://localhost:8000
node tools/check.mjs                       # run before every push (Node 22+)
```

Pushing to `main` deploys the site.

## Where things are

| To change | Edit |
|---|---|
| Words, projects, skills, experience, photos | `site/content.js` |
| Page title, description, link preview text | `site/index.html` (search apps read these without running scripts) |
| The sections in the navbar, mobile menu and footer | `site/js/sections-list.js` |
| How one part of the page looks | `site/css/<part>.css` |
| How one part of the page behaves | `site/js/<part>.js` |
| Drawn project sleeves | `site/js/covers.js` (one drawing per project slug) |
| Link preview picture | open `tools/share-image.html` (instructions inside) |

`site/js/main.js` imports the scripts in the order they set up the page.
Shared helpers and the screen widths the scripts use are in `site/js/utils.js`.

## Things to know

- **Order of stylesheets matters.** They are linked in `index.html`; `base.css` comes first; `motion.css` and then `phone.css` come last.
- **Phones get lighter effects** (`handheld` in `utils.js`, `css/phone.css`): the skill map rests until touched, and the grain and navbar frosting are off.
- **Scroll animations** (`motion.js`) are as far along as their card is on screen: half in view is half done. Keep them linear and free of timers. The script moves them itself, because browsers' own scroll timelines did not hold up on phones. The opening (`opening.js`) is the exception: it eases after the scroll and the record also spins by itself.
- **Adding a script:** import it from `main.js` (or another script) and add its `modulepreload` line in `index.html`. The check tells you if you forget.
- **Adding a skill:** list it in `content.js`. It also needs a dot on the skill map in `js/cortex-data.js`, which is a snapshot from the previous site and no longer updates itself. Its group and level come from `content.js`.
- **Project colours:** `colour` is the sleeve colour. Give a project with a dark sleeve an `accent` too, for the light colour behind its text.

The previous Astro version is kept at the tag `old-astro-site`.

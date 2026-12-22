# Danyil Odynets

Sponsor site for Danyil Odynets, professional triathlete. React and Vite, hosted on Vercel.

- English: `/`
- German: `/de/`

Both pages run the same app. The `lang` on `index.html` and `de/index.html` decides which copy loads.

## Local dev

```bash
npm install
npm run dev      # http://localhost:5173 and http://localhost:5173/de/
npm run build    # outputs dist/
npm run preview  # serves the built site
```

## Going live

The Vercel project `danyil` is deployed from the command line. Pushing to `main` alone does not change the live site.

```bash
git pull
cd site           # the repo folder itself has no package.json, the build fails there
vercel --prod
```

To make every push go live by itself, connect the project to this repo in Vercel (Project, Settings, Git) and set the Root Directory to `site`.

## Where to edit

| What | Where |
| --- | --- |
| All text, English and German | `src/content/en.js`, `src/content/de.js` (keep the keys identical) |
| Race times, results list, 2027 goals, email, phone | `src/content/races.js` |
| Photos | `src/photos/` (WebP, race photos are 4:5) |
| Page titles, descriptions, link previews | `index.html`, `de/index.html`, `public/share.jpg`, `public/share-de.jpg` |
| Look | `src/styles.css`, colours at the top |
| Background | `data-air`, `data-wind` and `data-quiet` on the sections, explained in `src/air/air.js` |

### After a new race

1. Add it to the top of `RESULTS` in `src/content/races.js`, and to `rows` in both language files.
2. If it is a new personal best, add it to `BESTS` too, and to `clock.steps` in both language files. The race clock and the time line pick it up by themselves. Update `hero.time`, `hero.timeNote` and the share images.

### After changing the opening photo

The lines behind him are the airflow around his outline. Replace `src/photos/danyil-medal.webp` with a cut-out on a transparent background, then let `tools/airflow.py` work out the flow again (the commands are at the top of that file).

## How the page moves

- `src/air/` paints the background with WebGL: the colours of his race suit melting into each other, and the airflow. Slow computers get a softer picture, very slow ones only the colours.
- `src/components/Clock.jsx` turns the digits, the photos and the time line while you scroll. The air is choppy at 9:53 and calms down towards eight hours.
- `src/scroll.js` makes mouse-wheel scrolling soft. Touch screens keep their own scrolling.
- Visitors who ask their device for less motion get a still background and no gliding.

## Presenting it

The right and left arrow keys glide through the page like slides, one race at a time in the clock.
In full screen a presentation clicker works as well (Page Up and Page Down).

## Fonts

Google Sans Flex in two cuts, a wide slanted one for headlines ("Flow") and an upright one for text ("Sans"). Open Font License, see `src/fonts/OFL.txt`.

## Custom domain

Vercel, Project, Settings, Domains. Then replace `https://danyil-two.vercel.app` in `index.html` and `de/index.html`.

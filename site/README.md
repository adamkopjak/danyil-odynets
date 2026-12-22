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

Every push to `main` goes live through Vercel (project `danyil`). `vercel.json` in the repo folder tells Vercel that the app is in `site/`.

To deploy by hand:

```bash
cd site
vercel --prod
```

## Where to edit

| What | Where |
| --- | --- |
| All text, English and German | `src/content/en.js`, `src/content/de.js` (keep the keys identical) |
| Results, the steps and the goal in "My path", email, phone | `src/content/races.js` |
| Photos | `src/photos/` (WebP, race photos are 4:5) |
| Contact form | `formKey` in `src/content/races.js`. With a key from web3forms.com messages go straight to Danyil's inbox, without one the form opens the visitor's mail app |
| Page titles, descriptions, link previews | `index.html`, `de/index.html`, `public/share.jpg`, `public/share-de.jpg` |
| Look | `src/styles.css`, colours at the top |
| Background | `data-air`, `data-wind` and `data-quiet` on the sections, explained in `src/air/air.js` |

### After a new race

1. Add it to the top of `RESULTS` in `src/content/races.js`, and to `rows` in both language files.
2. If it is a step forward, add it to `STEPS` too, and to `journey.steps` in both language files. The year, the photos and the line pick it up by themselves.

### The goal

His coach's line: development, the world elite within two years, not the time on the clock. The goal is `GOAL` in `src/content/races.js`, `hero.goal`, `hero.goalNote` and `journey.steps.elite` in both language files, and it is on the two share images.

### After changing the opening photo

The lines behind him are the airflow around his outline. Replace `src/photos/danyil-medal.webp` with a cut-out on a transparent background, then let `tools/airflow.py` work out the flow again (the commands are at the top of that file).

## How the page moves

- `src/air/` paints the background with WebGL: the colours of his race suit melting into each other, and the airflow. Slow computers get a softer picture, very slow ones only the colours.
- `src/components/Journey.jsx` turns the year, the photos and the line while you scroll, one step at a time from his first Ironman to the goal. The air is choppy at the start and calms down on the way.
- `src/scroll.js` makes mouse-wheel scrolling soft. Touch screens keep their own scrolling.
- Visitors who ask their device for less motion get a still background and no gliding.

## Presenting it

The right and left arrow keys glide through the page like slides, one step at a time in "My path".
In full screen a presentation clicker works as well (Page Up and Page Down).

## Fonts

Google Sans Flex in two cuts, a wide slanted one for headlines ("Flow") and an upright one for text ("Sans"). Open Font License, see `src/fonts/OFL.txt`.

## Custom domain

Vercel, Project, Settings, Domains. Then replace `https://danyil-two.vercel.app` in `index.html` and `de/index.html`.

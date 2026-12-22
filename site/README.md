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

Every push to `main` goes live through Vercel.

## Where to edit

| What | Where |
| --- | --- |
| All text, English and German | `src/content/en.js`, `src/content/de.js` (keep the keys identical) |
| Race times, results list, 2027 goals, email, phone | `src/content/races.js` |
| Photos | `src/photos/` (WebP, race photos are 4:5) |
| Page titles, descriptions, link previews | `index.html`, `de/index.html`, `public/share.jpg`, `public/share-de.jpg` |
| Look | `src/styles.css`, colours at the top |

### After a new race

1. Add it to the top of `RESULTS` in `src/content/races.js`, and to `rows` in both language files.
2. If it is a new personal best, add it to `BESTS` too, and to `clock.steps` in both language files. The race clock and the time scale pick it up by themselves. Update `hero.time`, `hero.timeNote` and the share images.

## Presenting it

The right and left arrow keys step through the page like slides, one race at a time in the clock.
In full screen a presentation clicker works as well (Page Up and Page Down).

## Custom domain

Vercel, Project, Settings, Domains. Then replace `https://danyil-two.vercel.app` in `index.html` and `de/index.html`.

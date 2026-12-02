# Bhavya Shah · Portfolio

Personal portfolio site. A static site built with [Vite](https://vitejs.dev), animated with
[GSAP](https://gsap.com) + ScrollTrigger and [Lenis](https://lenis.darkroom.engineering) smooth scroll.
No backend, no API keys, no environment variables.

## Run it on any computer

You need **Node.js 18 or newer** (20 LTS recommended, see `.nvmrc`). Check with `node -v`;
download it from <https://nodejs.org> if it is missing or older.

```bash
git clone https://github.com/B3CODER/Bhavya-s-Portfolio.git
cd Bhavya-s-Portfolio          # run every command inside this folder
npm install                    # once, downloads the dependencies into node_modules/
npm run dev                    # local dev server → http://localhost:5173
```

Other commands:

```bash
npm run build     # production build → dist/
npm run preview   # serve the production build → http://localhost:4173
```

### If it does not start

- **`Could not read package.json`**: you are in the wrong folder. `cd` into the project folder first.
- **`vite: command not found` / `'vite' is not recognized`**: run `npm install` first.
- **Errors about syntax or `node:` imports**: Node is too old. Install Node 20 and run `npm install` again.
- **Still broken after copying the folder from another computer**: delete `node_modules/` (never copy it
  between computers, it is built for one machine) and run `npm install` again.

## Page sections

| Section | Look | Code |
|---|---|---|
| Loader + nav | 4-tile logo assembles, counter to 100 | `src/js/loader.js`, `src/js/logo.js` |
| Hero | a live photo of a desk at night: the TV plays the intro, shelf notebooks are the projects, a flat book stack is the menu | `src/js/room.js`, `public/img/room*.webp`, `public/img/books/` |
| Tech stack | pinned, giant title shrinks to a heading, painted tool pills per category | `src/js/stack/` |
| Experience | pinned month reel + editorial spread | `src/js/experience/` |
| Projects | "left on the desk": each project is a pile of papers, the camera pans between them | `src/js/work/work.js`, `src/styles/projects.css` |
| Let's connect | card with a hand-drawn checklist of links and doodles | `src/js/footer.js`, `src/styles/footer.css` |

## Common edits

- **Tech stack:** `src/js/stack/data.js`. A tool with a new icon must also be imported in `src/js/icons.js`
  (icon names: https://lucide.dev/icons).
- **Experience:** `src/js/experience/data.js`.
- **Projects:** the `P` list at the top of `src/js/work/work.js` (text, results, sketches) and
  `src/js/work/projects.js` (names used by the hero shelf).
- **About text on the hero TV:** the `ABOUT` block in `src/js/room.js`.
- **Links (LinkedIn, GitHub, Resume):** the `ct-rows` list in `index.html`.
- **Colours and fonts:** the `:root` block in `src/styles/base.css`.

## Project layout

```
index.html        page markup
public/           served as-is (images, favicon, robots.txt)
src/main.js       entry: imports styles, starts every section
src/styles/       one stylesheet per section
src/js/           one module per section (see the table above)
design/           source images and early drafts, not shipped
tools/            Python scripts that generated images, not needed to run the site
```

## Deploy (Vercel, free, custom domain)

1. On [vercel.com](https://vercel.com) choose **Add New → Project** and import this GitHub repository.
   Vercel detects Vite (build command `npm run build`, output folder `dist`).
2. **Settings → Domains**: add your domain and the DNS records Vercel shows. HTTPS is automatic.

Netlify and Cloudflare Pages work the same way: build `npm run build`, publish `dist`.

## Before launch

- [ ] Resume PDF: add `public/resume.pdf` and link the "Resume · PDF" row in `index.html`
- [ ] Project detail pages ("View project")
- [ ] A social preview image (`og:image`, 1200×630)

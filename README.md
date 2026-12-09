# UI/UX Prototypes

A collection of animated landing pages and website prototypes. Each site lives in its own folder and is a self-contained Vite project with its own dependencies, so each one can be deployed separately.

| Folder | Site | What it is |
| --- | --- | --- |
| [`orene/`](orene) | ORÉNE | Luxury watch store: home, collection, product, cart, checkout and more |
| [`licoria/`](licoria) | Licoria | Funky taco restaurant landing page with a drinks carousel |
| [`vantyx/`](vantyx) | Vantyx | Awwwards-style creative agency page with stacked service cards |
| [`roofco/`](roofco) | Roof & Co. | Hand-drawn, paper-feel roofing contractor landing page |

Built with Vite, GSAP (ScrollTrigger, SplitText) and Lenis smooth scroll.

## Run a site locally

```bash
cd roofco        # or orene, licoria, vantyx
npm install
npm run dev
```

## Deploy on Vercel (one project per site)

1. In Vercel, choose **Add New → Project** and import this repository.
2. Set **Root Directory** to the site's folder, for example `roofco`.
3. Leave the framework preset on **Vite** (build command `npm run build`, output `dist`).
4. Deploy. Repeat for each folder you want online.

Each project gets its own URL. Under **Settings → Git** you can turn on skipping deployments when nothing changed in that project's root directory, so editing one site doesn't rebuild the others.

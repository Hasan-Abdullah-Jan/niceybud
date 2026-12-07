# NiceyBud — Agency Website

Animated, multi-page static website for **NiceyBud**, *Your AI Partner for Growth, Creativity & Automation*.

There's no build step and nothing to install: it's plain HTML, CSS and vanilla JavaScript. Deploy the folder as-is to Vercel, Netlify, GitHub Pages or any static host.

## Pages
| Page | File |
|---|---|
| Home | `index.html` |
| Services, pricing and FAQ | `services.html` (deep links such as `services.html#automation`) |
| Products: filters, search, detail dialog | `products.html` (`?cat=agents`, `?id=budbot`) |
| Blog: featured post, topics, search | `blog.html` (`?topic=AI`) |
| Blog article | `post.html?p=<slug>` |
| About: manifesto, values, team, timeline | `about.html` |
| Contact: form, budget slider, emails | `contact.html` (`?service=…`, `?plan=…`, `?product=…`) |
| 404 | `404.html` |

## Editing content
- **Services, products, blog posts and article text:** `js/data.js`. Add an entry and it shows up everywhere (home, listings, footer, article page, related posts).
- **Logo:** `assets/brand/logo-transparent.png` is the cut-out master. The web sizes are `assets/logo-96/192/512.webp`, plus the favicons and `assets/og.jpg` for link previews. The original upload is kept at `assets/brand/logo-source.jpeg`.
- **Fonts:** Space Grotesk, Inter and JetBrains Mono are self-hosted in `assets/fonts/` (SIL Open Font License).

## Contact form
By default, a valid submission shows a success screen with a pre-filled `mailto:` button addressed to support@niceybud.com. To receive messages directly, create a free form endpoint (for example Formspree or Getform) and paste its URL into `contact.html`:
```html
<form class="form" id="contactForm" novalidate data-endpoint="https://formspree.io/f/XXXXXXX">
```
The form also has a hidden honeypot field that filters out spam bots.

## Performance and quality
- Fonts and images are self-hosted, so there are no third-party requests.
- Images are WebP with responsive `srcset`, and the hero logo is preloaded.
- Scripts are deferred, scroll work is batched into one handler per frame, and animations pause when they're off-screen or the tab is hidden.
- Space is reserved for content that JavaScript fills in, so pages don't jump while loading (layout shift is 0 in the tests).
- Phones use native swipe for the process section, a lighter particle network and no noise texture.
- Accessibility: skip link, visible keyboard focus, a focus-trapped product dialog, `aria-current` on the active nav link, readable headings for screen readers, and full support for `prefers-reduced-motion`.
- Without JavaScript, every page's content still shows, with a plain menu.
- SEO: per-page meta and Open Graph tags, Organization JSON-LD, `sitemap.xml`, `robots.txt` and a web manifest. `vercel.json` sets long-lived caching for assets.

> `sitemap.xml` and `robots.txt` assume the domain is **https://niceybud.com**. Change them if you deploy elsewhere.

## Run locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.

## End-to-end tests
The test suite (`tests/e2e.mjs`) starts its own server and drives every page in Chromium at phone, tablet and desktop sizes. It covers:
- JavaScript and network errors, sideways scrolling, broken images, links and IDs;
- navigation, the theme toggle and the mobile menu;
- the home page demos, pricing, filters and search, and the product dialog with the keyboard;
- every article, and contact form validation;
- reduced-motion and no-JavaScript modes;
- performance budgets for loading speed, layout shift and page weight.

To run it:
```bash
npm i --no-save playwright && npx playwright install chromium
```
```bash
npm test
```

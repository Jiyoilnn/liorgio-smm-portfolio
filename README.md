# Liorgio Ilanan · Social Media & Community Manager

Portfolio site for Liorgio Ilanan, a Philippines-based Social Media & Community Manager.
It covers Friesta (Facebook and TikTok), DDTank Haven and Newborn Vape Lounge, with
figures taken from Meta Business Suite and TikTok Studio. A Certifications section features the Meta Certified Digital Marketing Associate credential (verified on Credly) and links each Meta
(Coursera), Google and Udemy certificate to its verification page. A Graphic design section shows 40 picks from the Friesta post design library.

Live site: https://liorgioilanan.com

## What's in here

| Path | What it is |
| --- | --- |
| `index.html`, `work.html`, `showcase.html`, `design.html`, `services.html`, `about.html`, `contact.html` | The pages of the site |
| `site.css`, `site.js` | Styles and scripts shared by every page |
| `img/` | The studio hero video and its frames, work screenshots, post designs and certificates |
| `og-image.jpg` | Preview image shown when the link is shared (linked from GitHub's raw file host so it loads even while the domain is changing) |
| `favicon.svg`, `apple-touch-icon.png` | Browser tab and home-screen icons |
| `sitemap.xml`, `robots.txt` | Tell search engines what to index. Update `<lastmod>` in the sitemap after a big change |
| `404.html` | Page shown for broken links |

The `<head>` of `index.html` holds the search and sharing details: title, description,
canonical URL, Open Graph tags and JSON-LD structured data (Person with credentials and
profile links, ProfilePage and FAQPage). If you edit the FAQ, update the FAQPage answers too.
| `netlify.toml` | Netlify settings (no build step, publish the repo root) |

No build tools or dependencies. Fonts load from Google Fonts.

## Edit the site

- **Text and numbers:** search `index.html` for the words you want to change.
- **Images:** add the file to `img/`, then point an `<img src="img/...">` at it.
- **Colors:** change the tokens at the top of `site.css` (`--sun`, `--ink`, `--bg`, and so on).
- **Preview locally:** run `npx serve` in this folder and open the address it prints. Links have no `.html` (`/showcase`), and `npx serve` handles that the same way GitHub Pages does.
- **Links between pages:** write `/showcase`, not `showcase.html`. The files keep their `.html` names.

## Hosting

The site is served by **GitHub Pages** from the `main` branch (repository root).
`CNAME` holds the custom domain and `.nojekyll` tells Pages to serve the files as they are.

1. **Settings → Pages → Build and deployment:** Source = Deploy from a branch, Branch = `main`, folder `/ (root)`.
2. **Custom domain:** `liorgioilanan.com`, then tick **Enforce HTTPS** once it becomes available.
3. **DNS at the registrar:** four `A` records on `@` → `185.199.108.153`, `185.199.109.153`,
   `185.199.110.153`, `185.199.111.153`, and a `CNAME` on `www` → `jiyoilnn.github.io`.

Every push to `main` republishes the site. `netlify.toml` is kept only in case the site moves back to Netlify.

# Rules for agents

Binding rules for anyone, human or AI, who changes this repository. `README.md` explains the structure and the how-tos.

## Technology

- **No build.** Only hand-written HTML, CSS and JavaScript. No package manager, generator, framework or preprocessor.
- **No external resources.** No CDNs, web fonts, analytics, trackers or remote images. The only exception is YouTube through `youtube-nocookie.com`, loaded after a click. Plain links to other sites are fine.
- **Content works without JavaScript.** Text and images are in the HTML, gallery items link to the large image, and videos link to YouTube. JavaScript only enhances.
- **One stylesheet**, `assets/css/site.css`, with system fonts, light and dark mode. No inline styles or scripts: the Content Security Policy blocks them.
- **Keep the CSP** (`default-src 'self'`) on every page, including stubs. Only pages with videos add `frame-src https://www.youtube-nocookie.com`.
- **Use relative links** without a leading slash (`../assets/…`, computed from the page depth), so the site works at the domain root and under a project path. `site.js` derives the site root from `import.meta.url`. Exception: `404.html` keeps root-absolute paths because it is served at any depth, so it is styled only at the domain root.
- **Bump versions.** When a CSS or JS file changes, raise its `?v=YYYY-MM-DD` in every HTML file, with the same value everywhere.

## Pages

- **Maintain DE and EN together.** Same facts, same structure, reciprocal `hreflang`, matching `alt-href`, own canonical URL.
- **Header and footer exist twice:** in `assets/js/site.js` and as static fallback in every page, where the current page has `aria-current="page"`. Change both.
- **Do not rename or remove `id`s** in `archiv/`, `de/` or `en/` without checking the redirect stubs that point to them.
- **Keep the stubs.** Canonical, `refresh` target and visible link must match. Old author and category URLs return 404 on purpose.
- **`sitemap.xml`** lists indexable pages only: no stubs, no `404.html`, no gallery (`noindex`).
- **The root `index.html` is the English landing page, not a redirect stub.** `assets/js/lang-redirect.js` sends browsers whose primary language starts with `de` to `/de/`; everyone else stays on English. Without JavaScript the English page remains usable and links to Deutsch. Keep `/en/` as the English canonical page.
- **Accessibility:** WCAG AA contrast, visible focus, full keyboard use, useful `alt` texts (empty if decorative), no skipped heading levels, `lang` on passages in another language.

## Content

- **Do not invent anything.** No made-up dates, names, captions, numbers or quotes. If a fact is missing, leave it out or ask.
- **Do not change legal texts on your own.** Legal notice, privacy policy, liquidators, address and register data change only on explicit instruction. If the site's behaviour no longer matches the privacy policy, say so.
- **Tone:** warm, plain and forward-looking. Short sentences, no harsh or final wording, no marketing language.
- **Never refer to an earlier version of this website**, not even indirectly ("on our old site", "this page has moved", "no longer has its own posts"). Describe history as facts.
- **Design:** black, white and neutral greys. The accent colour is for links, focus and small details only.

## Privacy and security

- **No secrets or private data:** no tokens, keys, `.env` files, local paths, host names, internal notes or private contact details. Everything here is public, including comments, this file and the Git history.
- **No image metadata.** Strip EXIF and GPS before adding a file.
- **No new photos or personal details** without confirmed rights and consent. Do not name people in `alt` texts or captions without their consent.

## Before every commit

Run the site locally (`python3 -m http.server 8088`) and check:

1. Every page and stub returns 200; every internal link, image and anchor exists. This script prints broken references:

   ```sh
   python3 - <<'PY'
   import re, pathlib, posixpath
   files = {p.as_posix() for p in pathlib.Path('.').rglob('*') if p.is_file()}
   html = {p.as_posix(): p.read_text() for p in pathlib.Path('.').rglob('*.html')}
   for page, text in html.items():
       refs = re.findall(r'(?:href|src|alt-href)="([^"]*)"', text)
       refs += re.findall(r'url=([^"#]*)', text)
       refs += [c.split()[0] for s in re.findall(r'srcset="([^"]*)"', text) for c in s.split(',') if c.strip()]
       for ref in refs:
           if not ref or ref.startswith(('http', 'mailto:', 'data:', '//')):
               continue
           path, _, anchor = ref.partition('#')
           path = path.split('?')[0]
           if not path:
               continue
           if path.startswith('/'):
               target = posixpath.normpath(path.lstrip('/'))
           else:
               target = posixpath.normpath(posixpath.join(posixpath.dirname(page), path))
           if path.endswith('/'):
               target = posixpath.join(target, 'index.html')
           if target not in files:
               print(page, '->', ref)
           elif anchor and target in html and f'id="{anchor}"' not in html[target]:
               print(page, '->', ref, 'missing anchor')
   PY
   ```

2. In a real browser, at desktop and mobile width, light and dark, with and without JavaScript: no console errors, no horizontal scrolling, no requests to other hosts before a click.
3. Lightbox (buttons, arrow keys, Escape, swipe, focus returns) and videos still work.
4. External links you added are reachable.
5. The diff contains only what was asked for, and no temporary files.

## Deployment

GitHub Pages publishes the root of `main` (Deploy from a branch, `/`), so every push goes live at https://dell-mic.github.io/hackerstolz-legacy/. Do not add workflows or other deployment branches. Do not commit or push unless you were asked to. Keep `.nojekyll`. Do not add `CNAME` until the custom domain `www.hackerstolz.de` is switched on purpose: while `CNAME` exists, GitHub Pages redirects the project URL to that domain.

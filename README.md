# hackerstolz.de

Farewell and archive site of Hackerstolz e.V. i.L., a dissolved non-profit association from Mannheim, Germany. It says thank you, documents what the association did, and names the contacts for formal enquiries.

The site is plain HTML, CSS and JavaScript in German and English. There is no build step and there are no dependencies: the repository root is exactly what GitHub Pages serves.

## Structure

| Path | Content |
|---|---|
| `index.html` | English landing page; browsers preferring German are redirected to `/de/` by `assets/js/lang-redirect.js` |
| `de/`, `en/` | Farewell pages |
| `archiv/`, `archive/` | Chronicle (DE, EN) |
| `galerie/`, `gallery/` | Photo gallery (DE, EN), `noindex`; both use the images in `galerie/img/` |
| `kontakt/`, `contact/` | Contact (DE, EN) |
| `impressum/`, `legal-notice/` | Legal notice (DE, EN) |
| `datenschutzerklaerung/`, `privacy-policy/` | Privacy policy (DE, EN) |
| `404.html` | Error page, served by GitHub Pages for unknown paths |
| `2015/`, `2016/`, `about-de/`, `spenden/`, … | Redirect stubs for old URLs |
| `assets/css/site.css` | The only stylesheet |
| `assets/js/site.js` | Header, footer and click-to-load YouTube videos |
| `assets/js/gallery.js` | Gallery: lightbox and marker for the current section |
| `wp-content/uploads/Satzung-V3.pdf` | Statutes, kept at their original URL |
| `.nojekyll`, `robots.txt`, `sitemap.xml` | Hosting and search engine files |

Header and footer are custom elements. Every page also contains a static version of both, so all content works without JavaScript. A menu change therefore goes into `site.js` **and** into the `<site-header>` or `<site-footer>` of every page.

## Local preview

```sh
python3 -m http.server 8088
```

Open <http://localhost:8088/>. Links are relative, so the site also works under a subpath such as `https://<user>.github.io/<repo>/`. The Python server shows its own error page; `/404.html` uses root-absolute paths and is styled only at the domain root.

## Deployment

1. In the repository, open **Settings → Pages** and choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
2. When you are ready to switch the domain: set the custom domain to `www.hackerstolz.de` in the Pages settings and commit a `CNAME` file containing `www.hackerstolz.de`. While no `CNAME` exists, the site is served at `https://<user>.github.io/<repo>/`.
3. Point the DNS records to GitHub Pages as described in [GitHub's documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Leave the MX records alone, otherwise email stops working.
4. Once GitHub has issued the certificate, turn on **Enforce HTTPS**.

After that, every push to `main` publishes the site. All files in the repository are public, including this one.

## Changing content

After any change to `site.css`, `site.js` or `gallery.js`, raise the `?v=YYYY-MM-DD` value of that file in all pages, so browsers load the new version.

### Add a photo

1. Clear the rights first: permission from the photographer, and a reason why the people shown may be published.
2. Create two WebP files without metadata, for example with ffmpeg:

   ```sh
   mkdir -p galerie/img/2016-event
   ffmpeg -i in.jpg -map_metadata -1 -vf "scale=480:-2" -c:v libwebp -quality 78 galerie/img/2016-event/01-480.webp
   ffmpeg -i in.jpg -map_metadata -1 -vf "scale=1600:-2" -c:v libwebp -quality 78 galerie/img/2016-event/01-1600.webp
   ```

3. Copy an existing `<li>` in `galerie/index.html` **and** `gallery/index.html`. Set `href`, `src`, the real `width` and `height` of the thumbnail, `alt` (what is visible) and `data-caption`. A new event also needs an entry in the list of events (`.toc`) on both pages.

To remove a photo, delete the files and all references, including the album links on `/`, `/de/` and `/en/`. The file stays in the Git history until the history is rewritten.

### Add a video

Copy a `<figure class="video">` block in `archiv/index.html` and `archive/index.html`. Replace the video ID in `href`, `data-video` and the image path, and the title in `data-title`, `aria-label` and `<figcaption>`. Save the preview image as `assets/img/video/<ID>.webp` (640 × 360).

Then play the video in a browser, because some YouTube videos cannot be embedded. Use a normal link for those. A new page with videos also needs `frame-src https://www.youtube-nocookie.com` in its Content Security Policy.

### Add a person

Only with that person's consent. Copy a `<li class="person">` in `kontakt/index.html` and `contact/index.html`, save a square portrait as `assets/img/people/<name>.webp`, and adjust links, `alt` and `aria-label`.

### Add a page

Create a German and an English version that reference each other through `hreflang` and `alt-href`, each with its own canonical URL. Add both to `sitemap.xml`, unless they are `noindex`.

### Add a redirect stub

GitHub Pages has no server-side redirects. Copy an existing stub, for example `spenden/index.html`, to `<old-path>/index.html` and change three things: the canonical URL (without the anchor), the `refresh` target and the visible link. If the target has an anchor, that `id` must exist on the page. Stubs do not belong in `sitemap.xml`.

## Legal

- The liquidators named in the [legal notice](https://www.hackerstolz.de/impressum/) are responsible for the content. Changes to the legal notice, the privacy policy, names or addresses need their approval.
- Update the privacy policy in both languages **before** the site starts to process data in a new way, for example through a new embed or service.
- This repository contains no licence. Photos, logos and texts may belong to different rights holders.

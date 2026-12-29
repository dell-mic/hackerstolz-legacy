// Header and footer as light-DOM custom elements. Each page ships a static
// fallback inside the elements, so everything stays reachable without JS.

// The script lives in <root>/assets/js/, so two levels up is the site root
// (works at the domain root and under a project path such as /hackerstolz-legacy/).
const ROOT = new URL('../../', import.meta.url).pathname;

const TEXT = {
  de: {
    home: 'de/',
    navLabel: 'Hauptmenü',
    nav: [['de/', 'Abschied'], ['archiv/', 'Archiv'], ['galerie/', 'Galerie'], ['kontakt/', 'Kontakt']],
    legal: [['impressum/', 'Impressum'], ['datenschutzerklaerung/', 'Datenschutz']],
    other: ['en', 'English'],
    otherHome: 'en/',
    note: 'Hackerstolz e.V. i.L., Mannheim',
    playVideo: 'YouTube-Video abspielen',
    toTop: 'Nach oben scrollen',
  },
  en: {
    home: 'en/',
    navLabel: 'Main menu',
    nav: [['en/', 'Farewell'], ['archive/', 'Archive'], ['gallery/', 'Gallery'], ['contact/', 'Contact']],
    legal: [['legal-notice/', 'Legal notice'], ['privacy-policy/', 'Privacy policy']],
    other: ['de', 'Deutsch'],
    otherHome: 'de/',
    note: 'Hackerstolz e.V. i.L. (in liquidation), Mannheim',
    playVideo: 'Play YouTube video',
    toTop: 'Back to top',
  },
};

const text = TEXT[document.documentElement.lang === 'en' ? 'en' : 'de'];
const path = location.pathname.replace(/index\.html$/, '');

const items = (links) => links.map(([href, label, hreflang]) => {
  const full = ROOT + href;
  const current = full === path ? ' aria-current="page"' : '';
  const language = hreflang ? ` hreflang="${hreflang}"` : '';
  return `<li><a href="${full}"${language}${current}>${label}</a></li>`;
}).join('');

customElements.define('site-header', class extends HTMLElement {
  connectedCallback() {
    const [lang, label] = text.other;
    const alt = this.getAttribute('alt-href');
    const href = alt ? new URL(alt, location.href).pathname : ROOT + text.otherHome;
    this.innerHTML = `
      <a class="brand" href="${ROOT}${text.home}">
        <img class="logo" src="${ROOT}assets/img/hackerstolz-duo-small.png" width="74" height="45" alt="">
        Hackerstolz e.V.
      </a>
      <nav aria-label="${text.navLabel}">
        <ul>
          ${items(text.nav)}
          <li class="lang"><a href="${href}" lang="${lang}" hreflang="${lang}">${label}</a></li>
        </ul>
      </nav>`;
  }
});

customElements.define('site-footer', class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <p>${text.note}</p>
      <ul>
        ${items(text.legal)}
        <li><a href="mailto:info@hackerstolz.de">info@hackerstolz.de</a></li>
      </ul>`;
  }
});

// Back-to-top button on desktop, shown once the visitor has scrolled down.
// Without JS the button does not exist, which is fine: the header stays reachable.
const toTop = document.createElement('button');
toTop.type = 'button';
toTop.className = 'to-top';
toTop.setAttribute('aria-label', text.toTop);
toTop.title = text.toTop;
toTop.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"></path></svg>';
document.body.append(toTop);

const toggleToTop = () => toTop.classList.toggle('is-visible', window.scrollY > 600);
window.addEventListener('scroll', () => requestAnimationFrame(toggleToTop), { passive: true });
toggleToTop();

toTop.addEventListener('click', () => {
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
  // The button hides at the top, so the focus returns to the start of the page, as after loading:
  // nothing is highlighted, and the next Tab reaches the skip link.
  document.body.tabIndex = -1;
  document.body.focus({ preventScroll: true });
  document.body.removeAttribute('tabindex');
});

// Click-to-load YouTube. Without JS, each preview is a plain link to YouTube.
// With JS it becomes a button; the iframe is only created after a click, using
// the no-cookie domain. The preview image is served from our own host.
document.querySelectorAll('a.video-facade').forEach((link) => {
  const { video, title } = link.dataset;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = link.className;
  button.setAttribute('aria-label', `${text.playVideo}: ${title}`);
  button.append(...link.childNodes);
  button.querySelector('.video-label').textContent = text.playVideo;
  button.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video)}?autoplay=1&rel=0`;
    iframe.title = title;
    iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    button.replaceWith(iframe);
    iframe.focus();
  });
  link.replaceWith(button);
});

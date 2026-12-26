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

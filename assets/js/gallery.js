// Gallery page: lightbox and marker for the current section.
// Without JS, each thumbnail simply links to the large image.

const dialog = document.querySelector('#lightbox');
const links = [...document.querySelectorAll('.gallery a')];

if (dialog && links.length > 0) {
  const caption = dialog.querySelector('p');
  const controls = dialog.firstElementChild; // images go before the buttons, so the buttons stay on top
  let index = 0;
  let opener = null;
  let current = null; // image on screen
  let pending = null; // image still loading
  let timer = 0;

  // Runs once the transitions of an element are over; at once if there are none (reduced motion)
  const afterTransition = (element, callback) =>
    Promise.allSettled(element.getAnimations().map((animation) => animation.finished)).then(callback);

  const hideCurrent = (direction) => {
    if (!current) return;
    const old = current;
    current = null;
    old.dataset.offset = -direction;
    old.classList.remove('shown');
    afterTransition(old, () => old.remove());
  };

  const cancelPending = () => {
    clearTimeout(timer);
    dialog.classList.remove('loading');
    pending?.removeAttribute('src'); // stops the download
    pending = null;
  };

  // direction: 1 = next, -1 = previous, 0 = just opened
  const show = (next, direction) => {
    cancelPending();
    index = (next + links.length) % links.length;
    const link = links[index];
    const { alt } = link.querySelector('img');
    const counter = document.createElement('span');
    counter.textContent = `${index + 1}/${links.length}`;
    caption.replaceChildren(link.dataset.caption ?? alt, ' ', counter);

    const image = new Image();
    image.alt = alt;
    image.src = link.href;
    pending = image;

    // The new image appears only when it is decoded, so nothing flashes or jumps
    const reveal = () => {
      if (pending !== image) return; // the visitor has moved on
      pending = null;
      cancelPending();
      hideCurrent(direction);
      image.dataset.offset = direction;
      controls.before(image);
      image.getBoundingClientRect(); // applies the start state, so the transition runs
      image.classList.add('shown');
      current = image;
      for (const near of [index + 1, index - 1]) {
        new Image().src = links[(near + links.length) % links.length].href;
      }
    };
    image.decode().then(reveal, reveal); // on errors the alt text is shown

    // Slow connection: do not leave the old image next to the new caption
    timer = setTimeout(() => {
      hideCurrent(direction);
      dialog.classList.add('loading');
    }, 150);
  };

  const step = (direction) => show(index + direction, direction);

  const clear = () => {
    cancelPending();
    current = null;
    dialog.querySelectorAll('img').forEach((image) => image.remove());
  };

  links.forEach((link, i) => link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; // keep "open in new tab"
    event.preventDefault();
    clear();
    opener = link;
    show(i, 0);
    dialog.showModal();
  }));

  let justSwiped = false;

  dialog.addEventListener('click', (event) => {
    if (justSwiped) return; // a swipe over the edge must not close the lightbox
    const button = event.target.closest('[data-step]');
    if (button) step(Number(button.dataset.step));
    else if (event.target === dialog) dialog.close(); // empty area around the image
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });

  // The mouse wheel does not scroll the page behind the lightbox; Ctrl + wheel still zooms
  dialog.addEventListener('wheel', (event) => {
    if (!event.ctrlKey) event.preventDefault();
  }, { passive: false });

  // Horizontal swipe with one finger; pinch-zoom and vertical moves are ignored
  let start = null;
  dialog.addEventListener('touchstart', (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  dialog.addEventListener('touchend', (event) => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      justSwiped = true;
      setTimeout(() => { justSwiped = false; }, 350);
      step(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
  dialog.addEventListener('touchcancel', () => { start = null; }, { passive: true });

  dialog.addEventListener('close', () => {
    cancelPending();
    opener?.focus();
    afterTransition(dialog, () => { if (!dialog.open) clear(); });
  });
}

// Marks the current section in the table of contents of the gallery page.
const toc = document.querySelector('.photos .toc ul');

if (toc) {
  const entries = [...toc.querySelectorAll('a')].map((link) => [link, document.querySelector(link.hash)]);
  let current = null;

  const mark = () => {
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const passed = entries.filter(([, heading]) => heading.getBoundingClientRect().top < window.innerHeight / 3);
    const link = (atEnd ? entries : passed).at(-1)?.[0] ?? null;
    if (link === current) return;
    current?.removeAttribute('aria-current');
    link?.setAttribute('aria-current', 'true');
    current = link;
    // Small screens: keep the marked entry visible in the row
    if (link) toc.scrollLeft += link.getBoundingClientRect().left - toc.getBoundingClientRect().left - 20;
  };

  window.addEventListener('scroll', mark, { passive: true });
  mark();
}

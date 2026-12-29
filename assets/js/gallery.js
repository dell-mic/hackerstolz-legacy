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
  let peeks = []; // the two neighbouring images, ready to slide in
  let timer = 0;
  let swipe = null; // finger on the screen
  let finishSwipe = null; // ends the running slide animation at once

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

  const clearPeeks = () => {
    for (const image of peeks) image.remove();
    peeks = [];
  };

  const setIndex = (next) => {
    index = (next + links.length) % links.length;
    const link = links[index];
    const { alt } = link.querySelector('img');
    const counter = document.createElement('span');
    counter.textContent = `${index + 1}/${links.length}`;
    caption.replaceChildren(link.dataset.caption ?? alt, ' ', counter);
    return { alt, src: link.href };
  };

  // Keeps the previous and next photo in the DOM beside the current one, which also preloads them.
  // They are off screen, so they get their alt text only when they become the current photo.
  const ensurePeeks = () => {
    clearPeeks();
    if (links.length < 2) return;
    for (const side of [-1, 1]) {
      const image = new Image();
      image.alt = '';
      image.className = 'peek';
      image.dataset.side = String(side);
      image.src = links[(index + side + links.length) % links.length].href;
      controls.before(image);
      peeks.push(image);
    }
  };

  // direction: 1 = next, -1 = previous, 0 = just opened
  const show = (next, direction) => {
    cancelPending();
    clearPeeks();
    const image = Object.assign(new Image(), setIndex(next));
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
      ensurePeeks();
    };
    image.decode().then(reveal, reveal); // on errors the alt text is shown

    // Slow connection: do not leave the old image next to the new caption
    timer = setTimeout(() => {
      hideCurrent(direction);
      dialog.classList.add('loading');
    }, 150);
  };

  const step = (direction) => {
    if (links.length < 2) return;
    finishSwipe?.();
    show(index + direction, direction);
  };

  const clear = () => {
    cancelPending();
    swipe = null;
    finishSwipe = null;
    current = null;
    clearPeeks();
    dialog.classList.remove('dragging');
    dialog.style.removeProperty('--drag');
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

  dialog.addEventListener('click', (event) => {
    const button = event.target.closest('[data-step]');
    if (button) step(Number(button.dataset.step));
    else if (event.target === dialog) dialog.close(); // empty area around the image
  });

  // On the document: the focus may be outside the dialog, for example after a click on the image
  document.addEventListener('keydown', (event) => {
    if (!dialog.open || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; // keep browser shortcuts
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });

  // The mouse wheel does not scroll the page behind the lightbox; Ctrl + wheel still zooms
  dialog.addEventListener('wheel', (event) => {
    if (!event.ctrlKey) event.preventDefault();
  }, { passive: false });

  // Horizontal swipe with one finger: the strip of current image and its two
  // neighbours follows the finger; pinch-zoom and vertical moves are ignored
  const snapBack = () => {
    dialog.classList.remove('dragging');
    dialog.style.setProperty('--drag', '0px');
  };

  const commitSwipe = (direction) => {
    const old = current;
    const incoming = peeks.find((image) => image.dataset.side === String(direction));
    if (!old || !incoming) { // still loading, or a single photo
      snapBack();
      step(direction);
      return;
    }
    dialog.classList.remove('dragging');
    dialog.style.setProperty('--drag', `${direction * -100}vw`);
    const finish = () => {
      if (finishSwipe !== finish) return; // already finished, or the lightbox was closed
      finishSwipe = null;
      dialog.classList.add('dragging'); // swap without a second animation
      dialog.style.removeProperty('--drag');
      peeks = peeks.filter((image) => image !== incoming);
      old.remove();
      incoming.alt = setIndex(index + direction).alt;
      incoming.classList.remove('peek');
      incoming.removeAttribute('data-side');
      incoming.classList.add('shown');
      current = incoming;
      ensurePeeks();
      incoming.getBoundingClientRect();
      dialog.classList.remove('dragging');

      // Slow connection: the neighbour may not be loaded yet
      dialog.classList.toggle('loading', !incoming.complete);
      const loaded = () => { if (current === incoming) dialog.classList.remove('loading'); };
      if (!incoming.complete) incoming.decode().then(loaded, loaded);
    };
    finishSwipe = finish;
    afterTransition(incoming, finish);
  };

  const touchHandlers = {
    touchmove(event) {
      if (!swipe || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const dx = touch.clientX - swipe.x;
      const dy = touch.clientY - swipe.y;
      if (!swipe.active) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.2) { swipe = null; return; } // vertical: let the browser handle it
        swipe.active = true;
        dialog.classList.add('dragging');
      }
      if (event.cancelable) event.preventDefault();
      dialog.style.setProperty('--drag', `${dx}px`);
    },

    touchend(event) {
      if (!swipe) return;
      const state = swipe;
      swipe = null;
      if (!state.active) return;
      if (event.cancelable) event.preventDefault(); // no click: a swipe over the edge must not close the lightbox
      const touch = event.changedTouches[0];
      const dx = touch.clientX - state.x;
      const dy = touch.clientY - state.y;
      const elapsed = performance.now() - state.time;
      const far = Math.abs(dx) > dialog.clientWidth * 0.22 || (Math.abs(dx) > 36 && elapsed < 250);
      if (far && Math.abs(dx) > Math.abs(dy) * 1.2) commitSwipe(dx < 0 ? 1 : -1);
      else snapBack();
    },

    touchcancel() {
      if (swipe?.active) snapBack();
      swipe = null;
    },
  };

  for (const [type, handler] of Object.entries(touchHandlers)) {
    dialog.addEventListener(type, handler, { passive: false });
  }

  // A touched image can be replaced during the gesture; its events then no longer reach the dialog
  const forwardTouch = (event) => {
    if (!event.currentTarget.isConnected) touchHandlers[event.type](event);
  };

  dialog.addEventListener('touchstart', (event) => {
    if (swipe?.active) snapBack(); // a second finger ends the swipe
    swipe = null;
    const zoomed = window.visualViewport?.scale > 1.01; // one finger moves the zoomed image
    if (zoomed || event.touches.length !== 1 || event.target.closest('button')) return;
    finishSwipe?.(); // the next swipe does not wait for the animation
    const touch = event.touches[0];
    swipe = { x: touch.clientX, y: touch.clientY, time: performance.now(), active: false };
    if (event.target.matches('img')) {
      for (const type of Object.keys(touchHandlers)) event.target.addEventListener(type, forwardTouch, { passive: false });
    }
  }, { passive: true });

  dialog.addEventListener('close', () => {
    if (dialog.open) return; // already opened again
    cancelPending();
    swipe = null;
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

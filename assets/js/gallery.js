// Lightbox for the gallery and the photo strip on the landing page.
// Without JS, each thumbnail simply links to the large image.

const dialog = document.querySelector('#lightbox');
const links = [...document.querySelectorAll('.gallery a, .strip a')];

if (dialog && links.length > 0) {
  const image = document.createElement('img');
  dialog.prepend(image);
  const caption = dialog.querySelector('p');
  let index = 0;

  const show = (next) => {
    index = (next + links.length) % links.length;
    const link = links[index];
    const { alt } = link.querySelector('img');
    const text = link.dataset.caption ?? link.querySelector('span')?.textContent ?? alt;
    image.src = link.href;
    image.alt = alt;
    caption.textContent = `${text} (${index + 1}/${links.length})`;
  };

  links.forEach((link, i) => link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; // keep "open in new tab"
    event.preventDefault();
    show(i);
    dialog.showModal();
  }));

  dialog.addEventListener('click', (event) => {
    const step = event.target.closest('[data-step]')?.dataset.step;
    if (step) show(index + Number(step));
    else if (event.target === dialog) dialog.close(); // empty area around the image
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });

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
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    links[index].focus();
  });
}

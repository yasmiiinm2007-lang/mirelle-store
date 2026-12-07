/**
 * MIRELLE – Application bootstrap
 * Renders the shared layout, then starts the controller registered for the
 * current page (<body data-page="…">).
 *
 * Page controllers live in their own files and register themselves with
 *   Mirelle.Pages.<name> = { init() { … } };
 */
window.Mirelle = window.Mirelle || {};
Mirelle.Pages = Mirelle.Pages || {};

document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('js');
  Mirelle.UI.initShared();

  const page = document.body.dataset.page;
  const controller = Mirelle.Pages[page];
  if (controller && typeof controller.init === 'function') {
    try {
      const result = controller.init();
      if (result && typeof result.catch === 'function') result.catch(handleError);
    } catch (err) {
      handleError(err);
    }
  }
  Mirelle.UI.bindReveal();
});

function handleError(err) {
  // Keep the console useful for developers, and tell the visitor something friendly.
  console.error('[MIRELLE]', err);
  Mirelle.Utils.toast('Something went wrong while loading this page. Please refresh and try again.', 'error');
}

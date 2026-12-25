// Initialize Plausible Cloud cookieless analytics queue and startup hook.
// Loaded as a same-origin static script to avoid requiring inline script execution.
// Explicit feature flags prevent remote dashboard toggles from enabling auto-capture unexpectedly.
window.plausible =
  window.plausible ||
  function () {
    (window.plausible.q = window.plausible.q || []).push(arguments);
  };
window.plausible.init =
  window.plausible.init ||
  function (options) {
    window.plausible.o = options || {};
  };
window.plausible.init({
  formSubmissions: false,
  fileDownloads: false,
  outboundLinks: false,
});

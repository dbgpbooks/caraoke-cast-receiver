(function () {
  var NAMESPACE = 'urn:x-cast:com.dbgp.caraoke.jam';

  function setJamUrl(url) {
    if (!document.body || typeof url !== 'string') return;
    var trimmed = url.trim();
    if (trimmed.length === 0) return;
    document.body.setAttribute('data-jam-url', trimmed);
  }

  function start() {
    if (!window.cast || !cast.framework || !cast.framework.CastReceiverContext) return;
    var context = cast.framework.CastReceiverContext.getInstance();
    context.addCustomMessageListener(NAMESPACE, function (event) {
      var data = event && event.data;
      if (data && data.type === 'jam' && typeof data.url === 'string') {
        setJamUrl(data.url);
      }
    });
    // Keep the application session alive between tracks; the jamWeb TV layout lives inside this receiver page.
    context.start({ disableIdleTimeout: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

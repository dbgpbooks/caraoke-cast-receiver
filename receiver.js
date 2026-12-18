(function () {
  var NAMESPACE = 'urn:x-cast:com.dbgp.caraoke.jam';
  var context = null;

  function setJamUrl(url) {
    if (!document.body || typeof url !== 'string') return;
    var trimmed = url.trim();
    if (trimmed.length === 0) return;
    document.body.setAttribute('data-jam-url', trimmed);
  }

  function collectDiag() {
    var root = document.getElementById('jam-root');
    var rect = root && root.getBoundingClientRect();
    var cs = root && window.getComputedStyle(root);
    return {
      ua: navigator.userAgent,
      viewport: [window.innerWidth, window.innerHeight],
      bodyAttrs: document.body ? Array.prototype.map.call(document.body.attributes, function (a) { return a.name + '=' + a.value; }) : null,
      rootExists: !!root,
      rootRect: rect ? [rect.x, rect.y, rect.width, rect.height] : null,
      rootStyle: cs ? { position: cs.position, display: cs.display, width: cs.width, height: cs.height, top: cs.top, left: cs.left, visibility: cs.visibility } : null,
      rootChildren: root ? root.children.length : 0,
      compose: document.querySelectorAll('compose-component').length,
      composeRect: (function () {
        var c = document.querySelector('compose-component');
        if (!c) return null;
        var r = c.getBoundingClientRect();
        return [r.x, r.y, r.width, r.height, c.children.length, c.innerHTML.length];
      })(),
      canvases: document.querySelectorAll('canvas').length,
      loading: !!document.getElementById('jam-loading'),
      errors: window.__castDiagErrors || [],
      cacheApi: typeof window.caches + ':' + (window.caches ? typeof window.caches.open : 'none'),
      contextStarted: !!context
    };
  }

  function sendDiag() {
    if (!context) return;
    try {
      var senders = context.getSenders ? context.getSenders() : [];
      for (var i = 0; i < senders.length; i++) {
        context.sendCustomMessage(NAMESPACE, senders[i].senderId, { type: 'diag', data: JSON.stringify(collectDiag()) });
      }
    } catch (e) {}
  }

  function start() {
    if (context) return true;
    if (!window.cast || !cast.framework || !cast.framework.CastReceiverContext) return false;
    context = cast.framework.CastReceiverContext.getInstance();
    if (!context) {
      context = null;
      return false;
    }
    context.addCustomMessageListener(NAMESPACE, function (event) {
      var data = event && event.data;
      if (data && data.type === 'jam' && typeof data.url === 'string') {
        setJamUrl(data.url);
        setTimeout(sendDiag, 2000);
      }
    });
    // Keep the application session alive between tracks; the jamWeb TV layout lives inside this receiver page.
    context.start({ disableIdleTimeout: true });
    [500, 2000, 5000, 10000].forEach(function (ms) { setTimeout(sendDiag, ms); });
    return true;
  }

  // Start immediately so media LOAD requests are answered before the (large) TV bundle finishes loading.
  if (!start()) {
    document.addEventListener('DOMContentLoaded', start);
    window.addEventListener('load', start);
  }
})();

(function () {
  var NAMESPACE = 'urn:x-cast:com.dbgp.caraoke.jam';
  var context = null;

  function argbToCss(value) {
    if (typeof value !== 'number') return null;
    var rgb = (value >>> 0) & 0xFFFFFF;
    return '#' + ('000000' + rgb.toString(16)).slice(-6);
  }

  function setJamUrl(url) {
    if (!document.body || typeof url !== 'string') return;
    var trimmed = url.trim();
    if (trimmed.length === 0) return;
    document.body.setAttribute('data-jam-url', trimmed);
  }

  function applyTheme(theme) {
    if (!document.body || !theme || typeof theme !== 'object') return;
    try {
      document.body.setAttribute('data-jam-theme', JSON.stringify(theme));
    } catch (e) {}
    var colors = theme.colors || {};
    var background = argbToCss(colors.background);
    var foreground = argbToCss(colors.onBackground) || argbToCss(colors.onSurface);
    var muted = argbToCss(colors.onSurfaceVariant) || foreground;
    if (background) {
      document.documentElement.style.background = background;
      document.body.style.background = background;
    }
    if (foreground) document.body.style.color = foreground;
    var loading = document.getElementById('jam-loading');
    if (loading && muted) loading.style.color = muted;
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
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch (e) {
          return;
        }
      }
      if (!data || data.type !== 'jam') return;
      if (typeof data.url === 'string') setJamUrl(data.url);
      if (data.theme && typeof data.theme === 'object') applyTheme(data.theme);
    });
    // Keep the application session alive between tracks; the jamWeb TV layout lives inside this receiver page.
    context.start({ disableIdleTimeout: true });
    return true;
  }

  // Start immediately so media LOAD requests are answered before the (large) TV bundle finishes loading.
  if (!start()) {
    document.addEventListener('DOMContentLoaded', start);
    window.addEventListener('load', start);
  }
})();

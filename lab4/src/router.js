export function createRouter(routes) {
  function match(pathname, routePath) {
    const pa = pathname.split('/');
    const ra = routePath.split('/');
    if (pa.length !== ra.length) return null;
    const params = {};
    for (let i = 0; i < ra.length; i++) {
      if (ra[i].startsWith(':')) params[ra[i].slice(1)] = decodeURIComponent(pa[i]);
      else if (ra[i] !== pa[i]) return null;
    }
    return params;
  }

  function navigate() {
    const hash = location.hash.slice(1) || '/ideas';
    for (const r of routes) {
      const params = match(hash, r.path);
      if (params) return r.handler({ params });
    }
    document.getElementById('app').innerHTML = '<h1>404: Страница не найдена</h1>';
  }

  window.addEventListener('hashchange', navigate);
  window.addEventListener('load', navigate);
}
/* 모델 파일을 스크립트 안에 담아 두고, 네트워크 대신 여기서 꺼내 쓰게 하는 연결부 */
(function () {
  var cache = {};
  function bytes(name) {
    var base = String(name).split('?')[0].split('/').pop();
    var b64 = window.__mpFiles && window.__mpFiles[base];
    if (!b64) return null;
    if (!cache[base]) {
      var bin = atob(b64), u = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      cache[base] = u.buffer;
    }
    return cache[base];
  }
  window.__mpPreload = function (name) { var b = bytes(name); return b ? b.slice(0) : null; };
  var orig = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var b = bytes(url);
    if (b) return Promise.resolve(new Response(b.slice(0), { status: 200, headers: { 'Content-Type': 'application/octet-stream' } }));
    return orig.apply(this, arguments);
  };
})();

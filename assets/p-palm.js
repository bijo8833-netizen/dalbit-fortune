/* 손금 — 손 모양은 사진으로 재고(MediaPipe Hands, 기기 안에서), 네 줄은 그림을 보며 직접 고르기 */
(function () {
  var T = Texts, U = UI;
  var cv = U.$('#cv'), ctx = cv.getContext('2d'), status = U.$('#status');
  var hands = null, img = new Image(), handType = null;

  /* 선 고르기 */
  U.$('#lines').innerHTML = T.PALM.map(function (l) {
    return '<fieldset><legend>' + l.name + '</legend><p class="hint">' + l.where + '</p><div class="opts">' +
      l.opts.map(function (o, i) {
        return '<label for="' + l.key + i + '"><input type="radio" name="' + l.key + '" id="' + l.key + i + '" value="' + i + '"' + (i === 0 ? ' checked' : '') + '><span>' + o[0] + '</span></label>';
      }).join('') + '</div></fieldset>';
  }).join('');

  function render() {
    var parts = T.PALM.map(function (l) {
      var v = +document.querySelector('input[name="' + l.key + '"]:checked').value;
      return { name: l.name, o: l.opts[v] };
    });
    var hand = handType ? T.HAND[handType] : null;
    U.$('#out').innerHTML = '<section class="panel"><p class="kicker">손금 풀이</p><h2>' + (hand ? hand[0] : '내 손금 이야기') + '</h2>' +
      (hand ? '<p>' + hand[1] + '</p>' : '<p class="hint">손바닥 사진을 올리면 손 모양(흙·불·바람·물의 손)도 함께 풀이해 드려요.</p>') +
      parts.map(function (p) { return '<h3>' + p.name + ' · ' + p.o[0] + '</h3><p>' + p.o[1] + '</p>'; }).join('') +
      '<p class="hint">손금은 왼손은 타고난 운, 오른손은 살아가며 만든 운으로 봐요. 두 손을 비교해 보는 것도 재미있습니다.</p>' +
      '<div class="save-row"><button class="btn ghost" type="button" id="saveImg">결과 이미지로 저장·공유</button><span class="toast" id="saveToast" role="status"></span></div></section>';
    U.saveCard(U.$('#saveImg'), function () {
      return { kicker: '손금 풀이', title: hand ? hand[0].split(' (')[0] : '내 손금 이야기', body: parts.map(function (p) { return p.name + ': ' + p.o[0]; }).join(' · ') };
    }, U.$('#saveToast'));
  }
  U.$('#f').addEventListener('submit', function (e) { e.preventDefault(); render(); U.$('#out').scrollIntoView({ behavior: 'smooth', block: 'start' }); });

  /* 사진으로 손 모양 */
  function getHands() {
    if (hands) return Promise.resolve(hands);
    if (typeof Hands === 'undefined') return Promise.reject(new Error('load'));
    hands = new Hands({ locateFile: function (f) { return 'assets/mp/hands/' + f; } });
    hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
    return hands.initialize().then(function () { return hands; });
  }
  function run() {
    var W = img.naturalWidth, H = img.naturalHeight, k = 1000 / Math.max(W, H);
    cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    status.textContent = '손을 찾는 중이에요… 처음 한 번은 10초쯤 걸릴 수 있어요.';
    getHands().then(function (h) {
      return new Promise(function (res) { h.onResults(res); h.send({ image: cv }); });
    }).then(function (r) {
      var L = r.multiHandLandmarks && r.multiHandLandmarks[0];
      if (!L) { status.textContent = '손을 찾지 못했어요. 손바닥을 펴고 손 전체가 나오게 밝은 곳에서 찍어 주세요.'; return; }
      var Wc = cv.width, Hc = cv.height;
      function P(i) { return { x: L[i].x * Wc, y: L[i].y * Hc }; }
      function d(a, b) { a = P(a); b = P(b); return Math.hypot(a.x - b.x, a.y - b.y); }
      var palmL = d(0, 9), palmW = d(5, 17), finger = d(9, 10) + d(10, 11) + d(11, 12);
      var wide = palmW / palmL >= 0.72, longF = finger / palmL >= 0.82;
      handType = wide ? (longF ? 'air' : 'earth') : (longF ? 'water' : 'fire');
      // 손가락 뼈대와 네 줄이 놓이는 자리 안내
      var s = Math.max(Wc, Hc) / 800;
      ctx.strokeStyle = 'rgba(147,171,232,.8)'; ctx.lineWidth = 2 * s;
      [[0,1,2,3,4],[0,5,6,7,8],[9,10,11,12],[13,14,15,16],[0,17,18,19,20],[5,9,13,17]].forEach(function (ch) {
        ctx.beginPath(); ch.forEach(function (i, n) { var p = P(i); n ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
      });
      function lerp(a, b, t) { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }
      var w = P(0), i5 = P(5), m9 = P(9), p17 = P(17), t2 = P(2), c = lerp(w, m9, .5);
      var guides = [
        ['생명선', [lerp(i5, t2, .35), lerp(c, t2, .25), lerp(w, t2, .2)]],
        ['두뇌선', [lerp(i5, t2, .35), c, lerp(c, p17, .75)]],
        ['감정선', [lerp(p17, w, .18), lerp(m9, w, .2), lerp(i5, w, .15)]],
        ['운명선', [lerp(w, m9, .1), c, lerp(m9, w, .15)]]
      ];
      ctx.setLineDash([7 * s, 6 * s]); ctx.lineWidth = 3 * s; ctx.strokeStyle = '#e0705f'; ctx.fillStyle = '#e0705f';
      ctx.font = (18 * s) + 'px "IBM Plex Sans KR", sans-serif';
      guides.forEach(function (g) {
        var a = g[1]; ctx.beginPath(); ctx.moveTo(a[0].x, a[0].y); ctx.quadraticCurveTo(a[1].x, a[1].y, a[2].x, a[2].y); ctx.stroke();
        ctx.fillText(g[0], a[2].x + 6 * s, a[2].y);
      });
      ctx.setLineDash([]);
      window.__handMeasure = { width: palmW / palmL, finger: finger / palmL, type: handType };
      status.textContent = '손을 찾았어요. 점선은 각 줄이 보통 놓이는 자리예요. 내 손금과 비교해 아래에서 모양을 골라 주세요.';
      render();
    }).catch(function () { status.textContent = '손 인식 도구를 불러오지 못했어요. 새로고침해 주세요. 사진 없이 아래에서 직접 골라도 됩니다.'; });
  }
  function onFile(e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    U.$('.stage').hidden = false; img.onload = run; img.src = URL.createObjectURL(f);
  }
  U.$('#pick').addEventListener('change', onFile);
  U.$('#cam').addEventListener('change', onFile);
  render();
})();

/* 주역점 — 동전 세 닢을 여섯 번 던져 괘를 얻는 전통 척전법(擲錢法) */
(function () {
  var U = UI, H = window.ICHING;
  var TRI = ['111', '110', '101', '100', '011', '010', '001', '000']; // 아래→위 (건 태 리 진 손 감 간 곤)
  var TN = [['乾', '하늘'], ['兌', '연못'], ['離', '불'], ['震', '우레'], ['巽', '바람'], ['坎', '물'], ['艮', '산'], ['坤', '땅']];
  var POS = ['일의 시작', '생활과 실무', '고비와 갈림길', '윗사람 곁, 선택의 자리', '중심, 이끄는 자리', '끝, 지나침의 자리'];
  var CAT = { all: ['a', '지금 할 일'], m: ['m', '재물'], l: ['l', '관계·연애'], w: ['w', '일·시험'] };
  function find(lines) {
    var lo = TRI.indexOf(lines.slice(0, 3).join('')), up = TRI.indexOf(lines.slice(3).join(''));
    return H.filter(function (h) { return h.u === up && h.d === lo; })[0];
  }
  function rnd3() { // 동전 세 닢: 앞 3, 뒤 2
    var a = new Uint8Array(3); (window.crypto || window.msCrypto).getRandomValues(a);
    return (a[0] & 1 ? 3 : 2) + (a[1] & 1 ? 3 : 2) + (a[2] & 1 ? 3 : 2);
  }
  function drawLines(vals, changed) { // 위가 6효
    var s = '<svg class="hexsvg" viewBox="0 0 120 112" role="img" aria-label="괘 그림">';
    for (var i = 0; i < vals.length; i++) {
      var y = 96 - i * 17, yang = vals[i] === 1, mv = changed && changed[i];
      var c = mv ? '#f0a070' : 'url(#hg)';
      s += yang ? '<rect x="14" y="' + y + '" width="92" height="9" rx="3" fill="' + c + '"/>' :
        '<rect x="14" y="' + y + '" width="40" height="9" rx="3" fill="' + c + '"/><rect x="66" y="' + y + '" width="40" height="9" rx="3" fill="' + c + '"/>';
      if (mv) s += '<circle cx="112" cy="' + (y + 4.5) + '" r="3" fill="#f0a070"/>';
    }
    return s + '<defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="#f7e2a8"/><stop offset="1" stop-color="#d9b46a"/></linearGradient></defs></svg>';
  }
  function hexPanel(h, lines, moving, title, cat) {
    var c = CAT[cat] || CAT.all;
    return '<section class="panel hexpanel"><p class="kicker">' + title + '</p>' +
      '<div class="hexhead">' + drawLines(lines, moving) + '<div><h2>' + h.n + '. ' + h.k + ' <span style="font-family:var(--display);color:var(--accent)">' + h.h + '</span></h2>' +
      '<p class="hint" style="margin:2px 0 6px">위는 ' + TN[h.u][1] + '(' + TN[h.u][0] + '), 아래는 ' + TN[h.d][1] + '(' + TN[h.d][0] + ')</p>' + U.pill(h.g) + ' <b>' + h.t + '</b></div></div>' +
      '<p>' + h.x + '</p>' +
      '<p><b>' + c[1] + '</b> · ' + h[c[0]] + '</p>' +
      (cat === 'all' ? '<p class="hint" style="margin:0">재물 · ' + h.m + '<br>관계 · ' + h.l + '<br>일·시험 · ' + h.w + '</p>' : '<p class="hint" style="margin:0">지금 할 일 · ' + h.a + '</p>') +
      '</section>';
  }
  function cast() {
    var vals = [], lines = [], moving = [], after = [];
    for (var i = 0; i < 6; i++) { var v = rnd3(); vals.push(v); lines.push(v % 2 ? 1 : 0); moving.push(v === 6 || v === 9); after.push(v === 6 ? 1 : v === 9 ? 0 : (v % 2 ? 1 : 0)); }
    return { vals: vals, lines: lines, moving: moving, after: after };
  }
  function render(r) {
    var q = U.$('#q').value.trim(), cat = U.$('#cat').value, h1 = find(r.lines), mv = r.moving.some(Boolean);
    var coins = r.vals.map(function (v, i) { return '<li>' + (i + 1) + '번째 줄: ' + ['', '', '', '', '', '', '노음 (움직이는 음)', '소양', '소음', '노양 (움직이는 양)'][v] + '</li>'; }).join('');
    var html = (q ? '<p class="kicker" style="text-align:center">질문 · ' + U.esc(q) + '</p>' : '') +
      hexPanel(h1, r.lines, r.moving, '지금의 괘 (본괘)', cat);
    if (mv) {
      var h2 = find(r.after), idx = [];
      r.moving.forEach(function (m, i) { if (m) idx.push(i); });
      html += '<section class="panel"><p class="kicker">움직이는 줄</p><h2>' + idx.map(function (i) { return (i + 1) + '번째 줄'; }).join(', ') + '이 변해요</h2>' +
        '<p>' + idx.map(function (i) { return '아래에서 ' + (i + 1) + '번째는 <b>' + POS[i] + '</b>예요.'; }).join(' ') + ' 이 자리에서 변화가 일어나, 지금의 흐름이 아래 괘로 바뀌어 갑니다.</p></section>' +
        hexPanel(h2, r.after, null, '앞으로의 흐름 (변괘)', cat);
    } else {
      html += '<section class="panel"><p class="kicker">움직이는 줄 없음</p><h2>흐름이 한동안 이어져요</h2><p>여섯 줄 모두 고요해 변괘가 없어요. 지금 괘의 뜻이 당분간 그대로 이어진다고 봅니다.</p></section>';
    }
    html += '<section class="panel"><p class="kicker">동전을 던진 결과</p><ol class="hint" style="margin:0;padding-left:1.2em">' + coins + '</ol>' +
      '<p class="hint">동전 세 닢을 던져 앞면은 3, 뒷면은 2로 세어 더한 수로 한 줄씩 아래부터 쌓았어요. 6·9가 나온 줄은 움직이는 줄이에요. 괘 이름과 구성은 주역 그대로이고, 풀이는 달빛운세가 쉬운 말로 새로 쓴 참고용이에요.</p>' +
      '<div class="save-row"><button class="btn ghost" type="button" id="again">다시 뽑기</button></div></section>';
    U.$('#out').innerHTML = html;
    U.$('#again').addEventListener('click', go);
  }
  function go() {
    var r = cast(), out = U.$('#out'), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { render(r); out.scrollIntoView({ block: 'start' }); return; }
    out.innerHTML = '<section class="panel" style="text-align:center"><p class="kicker">동전을 던지고 있어요</p><div id="build"></div></section>';
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var n = 0, t = setInterval(function () {
      n++; U.$('#build').innerHTML = drawLines(r.lines.slice(0, n), r.moving.slice(0, n));
      if (n >= 6) { clearInterval(t); setTimeout(function () { render(r); }, 450); }
    }, 280);
  }
  U.$('#f').addEventListener('submit', function (e) { e.preventDefault(); go(); });
  window.__ichingFind = find; // 점검용
})();

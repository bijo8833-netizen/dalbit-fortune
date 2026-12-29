/* 타로 — 섞고, 고르고, 뒤집어 풀이 */
(function () {
  var U = UI, D = TAROT.DECK;
  var CATS = [
    { key: 'today', name: '오늘의 운세', q: '오늘 하루 나에게 필요한 메시지는?' },
    { key: 'love', name: '연애·관계', q: '그 사람과 나의 관계는 어떻게 될까?' },
    { key: 'money', name: '재물·돈', q: '나의 돈 흐름은 어떻게 될까?' },
    { key: 'work', name: '직장·사업', q: '지금 하는 일은 잘 풀릴까?' },
    { key: 'yn', name: '예·아니오', q: '이 일을 해도 될까?' }
  ];
  var SPREADS = { 1: ['오늘의 카드'], 3: ['과거·원인', '현재', '앞으로'] };
  var state = { cat: 'today', n: 1, pool: [], picked: [], rev: [] };
  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

  function rnd(n) { var a = new Uint32Array(1); try { crypto.getRandomValues(a); return a[0] % n; } catch (e) { return Math.floor(Math.random() * n); } }
  function shuffle(arr) { for (var i = arr.length - 1; i > 0; i--) { var j = rnd(i + 1), t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }

  /* ---------- 카드 그림 (SVG, 직접 그림) ---------- */
  var SUIT_COL = { wand: ['#7a2e1f', '#e0835f'], cup: ['#1f3f6e', '#7fb0e8'], sword: ['#33384a', '#c3cad8'], pent: ['#4a3a14', '#e0b84e'] };
  function pip(key, x, y, s) {
    var c = SUIT_COL[key][1];
    if (key === 'wand') return '<g transform="translate(' + x + ' ' + y + ') rotate(-20) scale(' + s + ')"><rect x="-2" y="-12" width="4" height="24" rx="2" fill="' + c + '"/><circle cy="-12" r="3" fill="' + c + '"/></g>';
    if (key === 'cup') return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-8 -9h16c0 9-4 13-8 13s-8-4-8-13z" fill="' + c + '"/><rect x="-1.5" y="3" width="3" height="6" fill="' + c + '"/><rect x="-6" y="9" width="12" height="2.5" rx="1" fill="' + c + '"/></g>';
    if (key === 'sword') return '<g transform="translate(' + x + ' ' + y + ') rotate(25) scale(' + s + ')"><path d="M0 -14 L2 6 L-2 6 Z" fill="' + c + '"/><rect x="-6" y="6" width="12" height="2.5" fill="' + c + '"/><rect x="-1.2" y="8" width="2.4" height="6" fill="' + c + '"/></g>';
    var pts = [];
    for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 4 * Math.PI / 5; pts.push((Math.cos(a) * 7).toFixed(1) + ',' + (Math.sin(a) * 7).toFixed(1)); }
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle r="10" fill="none" stroke="' + c + '" stroke-width="2"/><polygon points="' + pts.join(' ') + '" fill="none" stroke="' + c + '" stroke-width="1.6"/></g>';
  }
  var PIP_POS = [
    [[60, 95]], [[60, 70], [60, 120]], [[60, 62], [60, 95], [60, 128]], [[42, 70], [78, 70], [42, 120], [78, 120]],
    [[42, 65], [78, 65], [60, 95], [42, 125], [78, 125]], [[42, 62], [78, 62], [42, 95], [78, 95], [42, 128], [78, 128]],
    [[42, 60], [78, 60], [60, 78], [42, 98], [78, 98], [42, 128], [78, 128]], [[42, 58], [78, 58], [42, 82], [78, 82], [42, 106], [78, 106], [42, 130], [78, 130]],
    [[42, 56], [78, 56], [42, 79], [78, 79], [60, 95], [42, 111], [78, 111], [42, 134], [78, 134]],
    [[42, 55], [78, 55], [60, 68], [42, 82], [78, 82], [42, 108], [78, 108], [60, 122], [42, 135], [78, 135]]
  ];
  function face(c) {
    var g;
    if (c.major) {
      var n = c.num, pts = 5 + (n % 5), r1 = 26, r2 = 11, star = [];
      for (var i = 0; i < pts * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / pts, r = i % 2 ? r2 : r1; star.push((60 + Math.cos(a) * r).toFixed(1) + ',' + (98 + Math.sin(a) * r).toFixed(1)); }
      g = '<defs><linearGradient id="mg' + n + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232c4d"/><stop offset="1" stop-color="#121729"/></linearGradient></defs>' +
        '<rect width="120" height="200" rx="9" fill="url(#mg' + n + ')"/><rect x="6" y="6" width="108" height="188" rx="6" fill="none" stroke="#d9b25c" stroke-width="1.5"/>' +
        '<text x="60" y="30" text-anchor="middle" font-family="Noto Serif KR, serif" font-size="15" fill="#d9b25c">' + ROMAN[n] + '</text>' +
        '<circle cx="60" cy="98" r="38" fill="none" stroke="#d9b25c" stroke-opacity=".5"/><circle cx="60" cy="98" r="31" fill="none" stroke="#d9b25c" stroke-opacity=".25"/>' +
        '<polygon points="' + star.join(' ') + '" fill="#d9b25c" fill-opacity=".9"/><circle cx="60" cy="98" r="5" fill="#121729"/>' +
        '<text x="60" y="164" text-anchor="middle" font-family="Song Myung, Noto Serif KR, serif" font-size="' + (c.name.length > 6 ? 12 : c.name.length > 4 ? 14 : 17) + '" fill="#f2ead3">' + c.name + '</text>' +
        '<text x="60" y="181" text-anchor="middle" font-family="Georgia, serif" font-size="' + (c.en.length > 14 ? 6.5 : 8) + '" fill="#d9b25c" letter-spacing=".3">' + c.en.toUpperCase() + '</text>';
    } else {
      var col = SUIT_COL[c.suit.key], k = c.suit.key, inner = '';
      if (c.rank < 10) PIP_POS[c.rank].forEach(function (p) { inner += pip(k, p[0], p[1], c.rank === 0 ? 2.6 : 1); });
      else {
        inner = '<circle cx="60" cy="92" r="30" fill="none" stroke="' + col[1] + '" stroke-opacity=".6"/>' +
          '<text x="60" y="104" text-anchor="middle" font-family="Song Myung, serif" font-size="32" fill="' + col[1] + '">' + ['侍', '騎', '后', '王'][c.rank - 10] + '</text>' + pip(k, 60, 136, 1);
      }
      g = '<rect width="120" height="200" rx="9" fill="' + col[0] + '"/><rect x="6" y="6" width="108" height="188" rx="6" fill="none" stroke="' + col[1] + '" stroke-opacity=".7" stroke-width="1.2"/>' +
        '<text x="14" y="26" font-family="Noto Serif KR, serif" font-size="13" fill="' + col[1] + '">' + (c.rank === 0 ? 'A' : c.rank < 10 ? c.rank + 1 : ['P', 'N', 'Q', 'K'][c.rank - 10]) + '</text>' + inner +
        '<text x="60" y="172" text-anchor="middle" font-family="Song Myung, Noto Serif KR, serif" font-size="15" fill="#f4efe2">' + c.name + '</text>' +
        '<text x="60" y="186" text-anchor="middle" font-family="IBM Plex Sans KR, sans-serif" font-size="8.5" fill="' + col[1] + '">' + c.kw + '</text>';
    }
    return '<svg viewBox="0 0 120 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + c.name + '">' + g + '</svg>';
  }
  var BACK = '<svg viewBox="0 0 120 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="120" height="200" rx="9" fill="#2f4a8a"/><rect x="6" y="6" width="108" height="188" rx="6" fill="none" stroke="#c9d3f0" stroke-opacity=".6"/>' +
    '<path d="M60 20 L100 100 L60 180 L20 100 Z" fill="none" stroke="#c9d3f0" stroke-opacity=".35"/><circle cx="60" cy="100" r="22" fill="#f3ecd7"/><circle cx="69" cy="93" r="20" fill="#2f4a8a"/></svg>';

  /* ---------- 고르기 화면 ---------- */
  function setCat(k) {
    state.cat = k;
    U.$('#cats').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-k') === k); });
    var c = CATS.filter(function (x) { return x.key === k; })[0];
    U.$('#tq').placeholder = '예: ' + c.q;
    U.$('#spread3').disabled = k === 'yn';
    if (k === 'yn') setN(1);
  }
  function setN(n) {
    state.n = n;
    U.$('#spreads').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-n') === n); });
  }
  U.$('#cats').innerHTML = CATS.map(function (c) { return '<button type="button" data-k="' + c.key + '">' + c.name + '</button>'; }).join('');
  U.$('#cats').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setCat(b.getAttribute('data-k')); });
  U.$('#spreads').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !b.disabled) setN(+b.getAttribute('data-n')); });

  function deal() {
    var deck = shuffle(D.slice());
    state.pool = deck.slice(0, 22);
    state.picked = []; state.rev = [];
    U.$('#out').innerHTML = '';
    var html = state.pool.map(function (c, i) {
      return '<button type="button" class="tcard back" data-i="' + i + '" aria-label="' + (i + 1) + '번째 카드 고르기" style="--d:' + (i * 25) + 'ms">' + BACK + '</button>';
    }).join('');
    U.$('#table').innerHTML = html;
    U.$('#pickHint').textContent = '마음속으로 질문을 떠올리며 카드 ' + state.n + '장을 골라 주세요.';
    U.$('#pickArea').hidden = false;
    U.$('#pickArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  U.$('#shuffle').addEventListener('click', deal);

  U.$('#table').addEventListener('click', function (e) {
    var b = e.target.closest('.tcard'); if (!b || b.classList.contains('chosen') || state.picked.length >= state.n) return;
    b.classList.add('chosen'); b.disabled = true;
    state.picked.push(state.pool[+b.getAttribute('data-i')]);
    state.rev.push(rnd(100) < 30);
    var left = state.n - state.picked.length;
    U.$('#pickHint').textContent = left ? left + '장 더 골라 주세요.' : '카드를 펼치는 중이에요…';
    if (!left) setTimeout(reveal, 450);
  });

  /* ---------- 풀이 ---------- */
  function meaning(c, rev) {
    var k = state.cat;
    if (rev) return c.rev + (k === 'love' || k === 'money' || k === 'work' ? ' ' + c[k] + ' 다만 지금은 그 기운이 약하거나 막혀 있으니 한 박자 늦춰 가세요.' : '');
    if (k === 'love' || k === 'money' || k === 'work') return (c.major ? c[k] + ' ' + c.up : c.up + ' ' + c[k]);
    return c.up;
  }
  function reveal() {
    var labels = SPREADS[state.n], qv = U.$('#tq').value.trim();
    var cat = CATS.filter(function (x) { return x.key === state.cat; })[0];
    var cards = state.picked.map(function (c, i) {
      var rev = state.rev[i];
      return '<article class="tread"><div class="tflip" style="--d:' + (i * 350) + 'ms"><div class="tface' + (rev ? ' rev' : '') + '">' + face(c) + '</div></div>' +
        '<div class="tbody"><p class="kicker">' + labels[i] + '</p><h3>' + c.name + ' <span class="pill ' + (rev ? 'mid' : 'good') + '">' + (rev ? '역방향' : '정방향') + '</span></h3>' +
        '<p class="hint" style="margin:0">' + c.kw + '</p><p>' + meaning(c, rev) + '</p></div></article>';
    }).join('');

    // 종합
    var score = 0, majors = 0, suits = {};
    state.picked.forEach(function (c, i) {
      var y = state.rev[i] ? Math.min(2, c.yn + 1) : c.yn; score += y; if (c.major) majors++;
      if (!c.major) suits[c.suit.name] = (suits[c.suit.name] || 0) + 1;
    });
    var avg = score / state.n, verdict;
    if (state.cat === 'yn') verdict = ['예 — 해도 좋아요', '글쎄요 — 조건을 더 살펴보세요', '아니오 — 지금은 멈추는 게 좋아요'][score];
    else verdict = avg < 0.7 ? '흐름이 좋아요' : (avg < 1.4 ? '조심하면 좋아지는 흐름이에요' : '지금은 다지고 기다릴 때예요');
    var notes = [];
    if (majors >= 2) notes.push('메이저 카드가 ' + majors + '장 나왔어요. 작은 일이 아니라 인생의 큰 흐름과 관련된 메시지예요.');
    var top = Object.keys(suits).sort(function (a, b) { return suits[b] - suits[a]; })[0];
    if (top && suits[top] >= 2) notes.push(top + ' 카드가 많아요. ' + { '완드': '일과 도전이', '컵': '감정과 관계가', '소드': '생각과 결정이', '펜타클': '돈과 현실이' }[top] + ' 지금 고민의 중심이에요.');
    var rc = state.rev.filter(Boolean).length;
    if (rc) notes.push('역방향 카드가 ' + rc + '장 있어요. 흐름이 잠시 막혀 있거나 속도를 늦추라는 뜻이니 서두르지 마세요.');
    var adv = state.picked[state.picked.length - 1];
    var majorCard = state.picked.filter(function (c, i) { return c.major && !state.rev[i]; })[0];
    var adviceText = majorCard ? majorCard.advice : (state.rev[state.n - 1] ? adv.rev + ' 서두르지 말고 한 걸음씩 가세요.' : '‘' + adv.kw + '’, 이 한마디를 오늘의 주문으로 삼아 보세요. ' + adv.up.split('. ').slice(-1)[0]);
    var story = state.n === 3 ? '<p>' + state.picked.map(function (c, i) {
      return ['지금 고민은 <b>' + c.kw.split(' · ')[0] + '</b>에서 시작됐고', '현재는 <b>' + c.kw.split(' · ')[0] + '</b>의 흐름 속에 있으며', '앞으로는 <b>' + c.kw.split(' · ')[0] + '</b> 카드가 ' + (state.rev[2] ? '거꾸로 나와 그 흐름이 늦어지거나 약해질 수 있어요' : '기다리고 있어요')][i];
    }).join(', ') + '.</p>' : '';

    U.$('#out').innerHTML = '<section class="panel"><p class="kicker">' + cat.name + (qv ? ' · ‘' + U.esc(qv) + '’' : '') + '</p>' +
      '<h2>' + verdict + '</h2>' + story + notes.map(function (n) { return '<p>' + n + '</p>'; }).join('') +
      '<div class="treads">' + cards + '</div>' +
      '<h3>카드가 전하는 조언</h3><p>' + adviceText + '</p>' +
      '<div class="save-row"><button class="btn" type="button" id="again">다시 뽑기</button><button class="btn ghost" type="button" id="saveImg">결과 이미지로 저장·공유</button><span class="toast" id="saveToast" role="status"></span></div></section>';
    U.$('#pickArea').hidden = true;
    U.$('#again').addEventListener('click', deal);
    U.saveCard(U.$('#saveImg'), function () {
      return { kicker: '달빛운세 타로 · ' + cat.name, title: verdict.split(' — ')[0], body: state.picked.map(function (c, i) { return labels[i] + ': ' + c.name + (state.rev[i] ? '(역)' : ''); }).join(' · ') + ' — ' + adviceText.replace(/<[^>]+>/g, '') };
    }, U.$('#saveToast'));
    U.$('#out').scrollIntoView({ behavior: 'smooth', block: 'start' });
    saveHistory(cat.name, verdict);
  }

  /* ---------- 최근 뽑은 기록 (이 기기에만) ---------- */
  function saveHistory(catName, verdict) {
    var h = U.load('tarot') || [], now = new Date(Date.now() + 9 * 3600000);
    h.unshift({ t: (now.getUTCMonth() + 1) + '/' + now.getUTCDate() + ' ' + String(now.getUTCHours()).padStart(2, '0') + ':' + String(now.getUTCMinutes()).padStart(2, '0'),
      c: catName, v: verdict.split(' — ')[0], k: state.picked.map(function (c, i) { return c.name + (state.rev[i] ? '(역)' : ''); }).join(', ') });
    U.store('tarot', h.slice(0, 8)); showHistory();
  }
  function showHistory() {
    var h = U.load('tarot') || [];
    U.$('#hist').hidden = !h.length;
    U.$('#histList').innerHTML = h.map(function (x) { return '<li><b>' + x.t + '</b><span>' + x.c + ' · ' + x.k + ' — ' + x.v + '</span></li>'; }).join('');
  }

  setCat('today'); setN(1); showHistory();
  window.__tarotFace = face;
})();

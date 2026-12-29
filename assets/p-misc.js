/* 궁합 · 띠별 · 별자리 · 꿈해몽 */
(function () {
  var S = Saju, T = Texts, U = UI, page = document.body.getAttribute('data-page');

  /* ---------- 궁합 ---------- */
  if (page === 'gunghap') {
    var G = T.GUNG;
    U.fillDateSelects('a', { y: 1988, m: 3, d: 12 }); U.fillDateSelects('c', { y: 1990, m: 9, d: 27 });
    var nm = function (id, def) { var v = U.$(id).value.trim(); return v ? U.esc(v) : def; };
    var renderG = function (example) {
      var a = U.readDate('a'), c = U.readDate('c'), e = a.error || c.error; U.$('#err').textContent = e || ''; if (e) return false;
      var A = S.computeSaju(a), B = S.computeSaju(c), an = nm('#an', '첫 번째 분'), bn = nm('#bn', '두 번째 분');
      var tti = S.branchRelation(A.year.branch, B.year.branch), ilji = S.branchRelation(A.day.branch, B.day.branch);
      var sa = A.day.stem, sb = B.day.stem, hap = S.mod(sa - sb, 10) === 5;
      var er = hap ? 'hap' : S.elementRelation(S.STEM_EL[sa], S.STEM_EL[sb]);
      var pts = { hap: 14, produce: 8, produced: 8, same: 3, control: -6, controlled: -6 }[er];
      // 오행 보완: 한 사람에게 없는 기운을 다른 사람이 가졌는지
      var fill = 0; for (var i = 0; i < 5; i++) { if (A.elements[i] === 0 && B.elements[i] > 0) fill++; if (B.elements[i] === 0 && A.elements[i] > 0) fill++; }
      var r = S.rng(a.y + '-' + a.m + '-' + a.d + '|' + c.y + '-' + c.m + '-' + c.d);
      var score = Math.max(35, Math.min(98, Math.round(62 + tti.score * 4 + pts + ilji.score * 3 + fill * 2 + (r() * 6 - 3))));
      var v = G.verdict.filter(function (x) { return score >= x[0]; })[0];
      var st = G.stem[er].replace(/\{a\}/g, an).replace(/\{b\}/g, bn);
      var lv = function (sc) { return sc > 0 ? 0 : (sc < 0 ? 2 : 1); };
      var stLv = pts > 5 ? 0 : (pts < 0 ? 2 : 1);
      U.$('#out').innerHTML = '<section class="panel">' + (example ? '<p class="kicker">예시 · 위에서 두 분의 생일로 바꿔 보세요</p>' : '') +
        '<p class="kicker">' + an + ' (' + A.animal + '띠 · ' + S.STEMS[sa] + S.ELEMENTS[S.STEM_EL[sa]] + ') × ' + bn + ' (' + B.animal + '띠 · ' + S.STEMS[sb] + S.ELEMENTS[S.STEM_EL[sb]] + ')</p>' +
        '<div class="gauge"><span class="num">' + score + '</span><span class="of">/ 100점</span></div>' +
        '<h2>' + v[1] + '</h2><p>' + v[2] + '</p>' +
        '<div class="sig"><div><span>겉궁합 (띠)</span>' + U.pill(lv(tti.score)) + '</div><div><span>마음궁합 (일간)</span>' + U.pill(stLv) + '</div><div><span>속궁합 (배우자궁)</span>' + U.pill(lv(ilji.score)) + '</div><div><span>오행 보완</span>' + U.pill(fill > 0 ? 0 : 1) + '</div></div>' +
        '<div class="save-row" style="margin-top:14px"><button class="btn ghost" type="button" id="saveImg">결과 이미지로 저장·공유</button><span class="toast" id="saveToast" role="status"></span></div></section>' +
        '<section class="panel"><p class="kicker">겉궁합 · ' + tti.label + '</p><h2>' + A.animal + '띠와 ' + B.animal + '띠</h2><p>' + G.tti[tti.type] + '</p>' +
        '<h3>마음궁합 · 일간</h3><p>' + st + '</p>' +
        '<h3>속궁합 · 배우자궁 (' + ilji.label + ')</h3><p>' + G.ilji[ilji.type] + '</p>' +
        '<h3>오행 보완</h3><p>' + (fill > 0 ? '한 사람에게 없는 기운을 다른 사람이 채워 주는 관계예요. 함께 있으면 서로 부족한 점이 메워집니다.' : '두 사람의 오행이 서로 비슷하게 놓여 있어요. 공감은 쉽지만 같은 약점을 함께 가질 수 있으니 서로 다른 취미를 하나씩 가져 보세요.') + '</p></section>';
      U.saveCard(U.$('#saveImg'), function () { return { kicker: an + ' × ' + bn + ' 궁합', title: score + '점 · ' + v[1], rows: [['겉궁합', lv(tti.score)], ['마음궁합', stLv], ['속궁합', lv(ilji.score)]], body: v[2] }; }, U.$('#saveToast'));
      return true;
    };
    U.$('#f').addEventListener('submit', function (e) { e.preventDefault(); if (renderG(false)) U.$('#out').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    renderG(true);
  }

  /* ---------- 띠별 ---------- */
  if (page === 'tti') {
    var t = S.todayKST(), p = S.todayPillar(), key = t.y + '-' + t.m + '-' + t.d;
    for (var i = 0; i < 12; i++) {
      var rel = S.branchRelation(i, p.branch), r = S.rng(key + '|tti|' + i);
      U.$('[data-t="' + i + '"]').textContent = S.pick(r, T.TTI[rel.type]);
      var tag = U.$('[data-tag="' + i + '"]'); tag.textContent = rel.label;
      if (rel.score > 0) tag.classList.add('good'); if (rel.score < 0) tag.classList.add('bad');
    }
    document.querySelectorAll('[data-y]').forEach(function (el) { el.textContent = S.pick(S.rng(key + '|y|' + el.getAttribute('data-y')), T.TTI_YEAR); });
  }

  /* ---------- 별자리 ---------- */
  if (page === 'zodiac') {
    var tz = S.todayKST(), kz = tz.y + '-' + tz.m + '-' + tz.d, mine = U.load('birth'), myZ = mine ? S.zodiacOf(mine.m, mine.d) : -1;
    var html = '';
    T.ZODIAC.forEach(function (z, i) {
      var r = S.rng(kz + '|z|' + i), lv = [Math.floor(r() * 3), Math.floor(r() * 3), Math.floor(r() * 3)].map(function (x) { return x === 2 && r() < .5 ? 1 : x; });
      html += '<section class="panel" id="z' + i + '"' + (i === myZ ? ' style="border-color:var(--accent)"' : '') + '>' +
        '<p class="kicker">' + z.range + ' · ' + z.el + '의 별자리' + (i === myZ ? ' · 내 별자리' : '') + '</p><h2>' + z.name + '</h2>' +
        '<div class="sig"><div><span>총운</span>' + U.pill(lv[0]) + '</div><div><span>애정</span>' + U.pill(lv[1]) + '</div><div><span>금전</span>' + U.pill(lv[2]) + '</div></div>' +
        '<p style="margin-top:10px">' + S.pick(r, T.ZODIAC_DAY.total) + ' ' + S.pick(r, T.ZODIAC_DAY.love) + ' ' + S.pick(r, T.ZODIAC_DAY.money) + '</p>' +
        '<p class="hint">' + z.trait + ' 행운의 색은 ' + z.color + '.</p></section>';
    });
    U.$('#zout').innerHTML = html;
  }

  /* ---------- 꿈해몽 ---------- */
  if (page === 'dream') {
    var D = window.DREAMS, CATS = ['전체', '길몽만', '동물', '자연', '사람', '몸', '물건·상황'], cat = '전체';
    var GL = [['길몽', 'good'], ['보통', 'mid'], ['주의', 'bad']];
    U.$('#chips').innerHTML = CATS.map(function (c) { return '<button type="button" aria-pressed="' + (c === cat) + '">' + c + '</button>'; }).join('');
    var show = function () {
      var q = U.$('#dq').value.trim().replace(/꿈$/, '');
      var list = D.filter(function (d) {
        if (cat === '길몽만' && d[2] !== 0) return false;
        if (cat !== '전체' && cat !== '길몽만' && d[1] !== cat) return false;
        return !q || (d[0] + ',' + d[4] + ',' + d[3]).indexOf(q) >= 0;
      });
      U.$('#dcount').textContent = (q ? '‘' + q + '’ ' : '') + list.length + '개의 꿈풀이';
      U.$('#dlist').innerHTML = list.length ? list.map(function (d) {
        return '<article><h3>' + d[0] + ' 꿈 <span class="pill ' + GL[d[2]][1] + '">' + GL[d[2]][0] + '</span></h3><p>' + d[3] + '</p></article>';
      }).join('') : '<article><p>아직 등록되지 않은 꿈이에요. ‘돼지’, ‘이빨’, ‘물’처럼 꿈에 나온 핵심 한 단어로 찾아보세요.</p></article>';
    };
    U.$('#dq').addEventListener('input', show);
    U.$('#ds').addEventListener('submit', function (e) { e.preventDefault(); show(); });
    U.$('#chips').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; cat = b.textContent;
      U.$('#chips').querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); show();
    });
    if (location.hash.length > 1) { try { U.$('#dq').value = decodeURIComponent(location.hash.slice(1)); } catch (e) {} }
    show();
  }
})();

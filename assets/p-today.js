/* 오늘의 운세 — 생년월일을 넣으면 분야별로 자세히 */
(function () {
  var S = Saju, T = Texts, U = UI;
  var saved = U.load('birth');
  U.fillDateSelects('b', saved || { y: 1965, m: 5, d: 15 });
  var AREAS = [['총운', null], ['재물운', 'money'], ['애정운', 'love'], ['직장·사업운', 'work'], ['건강운', 'health'], ['대인관계', 'people']];
  var WD = ['일', '월', '화', '수', '목', '금', '토'];

  function lvl(n) { return n >= 4 ? 0 : (n === 3 ? 1 : 2); }

  function render(b, example) {
    var s = S.computeSaju({ y: b.y, m: b.m, d: b.d, hourBranch: b.h });
    var t = S.todayKST(), p = S.todayPillar();
    var ssI = S.sipsin(s.day.stem, p.stem), ss = S.SIPSIN[ssI], D = T.DAILY[ssI], X = T.TODAY[ss];
    var br = S.branchRelation(s.day.branch, p.branch), REL = T.TODAY_REL[br.type];
    var r = S.rng(t.y + '-' + t.m + '-' + t.d + '|' + b.y + '-' + b.m + '-' + b.d + '|' + b.h);
    var adj = br.score > 0 ? 1 : (br.score < 0 ? -1 : 0);
    // 점수: [총운, 재물, 애정, 일, 건강] + 대인관계
    var base = D.score;
    var sc = [base[0] + adj, base[1], base[2], base[4], base[3], base[0] + (br.score > 0 ? 1 : (br.score < 0 ? -1 : 0))]
      .map(function (v, i) { return Math.max(1, Math.min(5, v + (i ? Math.round(r() * 2 - 1) : 0))); });
    var point = Math.min(98, Math.round(40 + sc.reduce(function (a, c) { return a + c; }, 0) * 1.9 + r() * 4));
    var dmEl = S.STEM_EL[s.day.stem], luckEl = (dmEl + 4) % 5, nums = S.LUCK.num[luckEl];

    // 시간대별
    var hrs = S.hourly(s.day.stem, p.stem), now = new Date(Date.now() + 9 * 3600000);
    var nowB = Math.floor((now.getUTCHours() * 60 + now.getUTCMinutes() + 30) / 120) % 12;
    var best = hrs.filter(function (h) { return h.score === 2; }).map(function (h) { return S.BRANCHES[h.branch] + '시 ' + S.HOURS[h.branch]; });
    var worst = hrs.filter(function (h) { return h.score === -1; }).map(function (h) { return S.BRANCHES[h.branch] + '시 ' + S.HOURS[h.branch]; });
    var hourHtml = hrs.map(function (h) {
      return '<div class="s' + h.score + (h.branch === nowB ? ' now' : '') + '" title="' + S.HOURS[h.branch] + '">' +
        '<i style="height:' + (25 + (h.score + 1) * 25) + '%"></i><span>' + S.BRANCHES[h.branch] + '</span></div>';
    }).join('');

    // 내일
    var tm = new Date(Date.UTC(t.y, t.m - 1, t.d) + 86400000), ti = S.dayIndex(tm.getUTCFullYear(), tm.getUTCMonth() + 1, tm.getUTCDate());
    var tss = S.SIPSIN[S.sipsin(s.day.stem, ti % 10)];

    function areaText(key, l) { return X[key] + ((REL && REL[key]) || '') + T.TODAY_LV[key][l]; }

    var h =
      '<section class="panel">' + (example ? '<p class="kicker">예시 · ' + b.y + '년 ' + b.m + '월 ' + b.d + '일생 (위에서 내 생일로 바꿔 보세요)</p>' : (b.note ? '<p class="hint" style="margin:0 0 6px">' + b.note + '</p>' : '')) +
      '<span class="seal-big" aria-hidden="true">' + S.SIPSIN_H[ssI].charAt(0) + '<br>' + S.SIPSIN_H[ssI].charAt(1) + '</span>' +
      '<p class="kicker">' + t.y + '년 ' + t.m + '월 ' + t.d + '일 (' + WD[t.wd] + ') · ' + p.text + '일 · ' + s.animal + '띠 · 나에게 ' + ss + '의 날</p>' +
      '<div style="display:flex;align-items:baseline;gap:8px;margin:6px 0 4px"><span class="bignum">' + point + '</span><span class="kicker">/ 100점</span></div>' +
      '<h2>' + D.head + '</h2>' +
      '<p>' + D.text + (T.DAILY_BRANCH[br.type] ? ' ' + T.DAILY_BRANCH[br.type] : '') + '</p>' +
      '<div class="sig">' + AREAS.map(function (a, i) { return '<div><span>' + a[0] + '</span>' + U.pill(lvl(sc[i])) + '</div>'; }).join('') + '</div>' +
      '</section>' +

      '<section class="panel"><p class="kicker">분야별 운세</p><h2>오늘 하루 자세히 보기</h2>' +
      AREAS.slice(1).map(function (a, i) {
        return '<h3>' + a[0] + ' ' + U.pill(lvl(sc[i + 1])) + '</h3><p>' + areaText(a[1], lvl(sc[i + 1])) + '</p>';
      }).join('') + '</section>' +

      '<section class="panel"><p class="kicker">오늘의 실천</p><h2>이렇게 하면 운이 좋아져요</h2>' +
      '<div class="two" style="margin-top:8px">' +
      '<div><h3 style="margin-top:0;color:var(--good)">하면 좋은 일</h3><ul class="todo">' + X.do.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '<div><h3 style="margin-top:0;color:var(--bad)">피해야 할 일</h3><ul class="todo no">' + X.dont.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '</div></section>' +

      '<section class="panel"><p class="kicker">시간대별 운세 · 지금은 ' + S.BRANCHES[nowB] + '시</p><h2>오늘 언제가 좋을까</h2>' +
      '<div class="hours" role="img" aria-label="12시진별 운세 막대">' + hourHtml + '</div>' +
      '<p class="hour-best">' + (best.length ? '<b style="color:var(--good)">좋은 시간</b> ' + best.join(', ') : '오늘은 시간대별 기복이 크지 않아요.') + '</p>' +
      (worst.length ? '<p class="hour-best"><b style="color:var(--bad)">조심할 시간</b> ' + worst.join(', ') + '</p>' : '') +
      '<p class="hint">중요한 연락·결제·약속은 좋은 시간에 잡아 보세요.</p></section>' +

      '<section class="panel"><p class="kicker">오늘의 행운</p><div class="lucky">' +
      '<div><b>행운의 색</b>' + S.LUCK.color[luckEl] + '</div><div><b>행운의 숫자</b>' + nums[0] + ', ' + nums[1] + '</div>' +
      '<div><b>좋은 방향</b>' + S.LUCK.dir[luckEl] + '</div><div><b>곁에 두면 좋은 것</b>' + S.LUCK.item[luckEl] + '</div></div>' +
      '<h3>내일 미리보기</h3><p>내일은 <b>' + T.TOMORROW[tss] + '</b>이에요. 내일 아침 다시 확인해 보세요.</p>' +
      '<div class="save-row"><button class="btn ghost" type="button" id="saveImg">결과 이미지로 저장·공유</button><span class="toast" id="saveToast" role="status"></span></div></section>';

    U.$('#out').innerHTML = h;
    U.saveCard(U.$('#saveImg'), function () {
      return { kicker: t.m + '월 ' + t.d + '일 오늘의 운세 · ' + point + '점', title: D.head,
        rows: AREAS.slice(0, 5).map(function (a, i) { return [a[0], lvl(sc[i])]; }), body: X.do[0] };
    }, U.$('#saveToast'));
  }

  U.$('#f').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = U.readDate('b'); U.$('#err').textContent = b.error || ''; if (b.error) return;
    U.store('birth', U.$('#remember').checked ? b : null);
    render(b, false); U.$('#out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  if (saved) render(saved, false);
})();

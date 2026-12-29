/* 2027 정미년 신년운세 */
(function () {
  var S = Saju, T = Texts, U = UI;
  var YEAR = 2027;
  var saved = U.load('birth');
  U.fillDateSelects('n', saved || { y: 1965, m: 5, d: 15 });
  var yp = S.computeSaju({ y: YEAR, m: 6, d: 1 }).year; // 정미
  var AREAS = [['재물운', 'money'], ['직장·사업운', 'work'], ['애정·가족운', 'love'], ['건강운', 'health']];

  function render(b, example) {
    var s = S.computeSaju({ y: b.y, m: b.m, d: b.d, hourBranch: b.h });
    var ss = S.SIPSIN[S.sipsin(s.day.stem, yp.stem)], N = T.NEWYEAR[ss];
    var tti = S.branchRelation(s.year.branch, yp.branch);
    var sj = S.samjae(s.year.branch, yp.branch);
    var sig = N.sig.slice();
    if (tti.score < 0) sig[2] = Math.min(2, sig[2] + 1);
    if (sj === '눌삼재') sig[3] = Math.min(2, sig[3] + 1);

    // 월별: 2027년 1월~12월 (각 달 15일 기준 월주)
    var nowM = S.todayKST(), rows = '';
    for (var m = 1; m <= 12; m++) {
      var mp = S.computeSaju({ y: YEAR, m: m, d: 15 }).month;
      var mss = S.SIPSIN[S.sipsin(s.day.stem, mp.stem)];
      var rel = S.branchRelation(s.day.branch, mp.branch);
      var lv = T.MONTH_SIG[mss]; if (rel.score < 0) lv = Math.min(2, lv + 1); if (rel.score > 1 && lv > 0) lv--;
      rows += '<tr' + (nowM.y === YEAR && nowM.m === m ? ' class="now"' : '') + '><td>' + m + '월</td><td>' + U.pill(lv) + '</td><td>' +
        '<b>' + mss + '</b> · ' + T.MONTH[mss] + (rel.type === 'chung' ? ' 이달은 충이 있어 이동·건강을 조심하세요.' : (rel.score > 1 ? ' 합이 들어 인연이 잘 맺어집니다.' : '')) + '</td></tr>';
    }

    var h = '<section class="panel">' + (example ? '<p class="kicker">예시 · ' + b.y + '년 ' + b.m + '월 ' + b.d + '일생 (위에서 내 생일로 바꿔 보세요)</p>' : (b.note ? '<p class="hint" style="margin:0 0 6px">' + b.note + '</p>' : '')) +
      '<span class="seal-big" aria-hidden="true">丁<br>未</span>' +
      '<p class="kicker">' + YEAR + '년 ' + yp.text + '년 · 나에게 ' + ss + '의 해 · ' + s.animal + '띠</p>' +
      '<h2>' + N.head + '</h2>' +
      '<div class="sig">' + AREAS.map(function (a, i) { return '<div><span>' + a[0] + '</span>' + U.pill(sig[i]) + '</div>'; }).join('') + '</div>' +
      '<p style="margin-top:14px">' + N.total + '</p>' +
      '<div class="save-row"><button class="btn ghost" type="button" id="saveImg">결과 이미지로 저장·공유</button><span class="toast" id="saveToast" role="status"></span></div></section>' +
      '<section class="panel"><p class="kicker">분야별 풀이</p><h2>' + YEAR + '년 나의 네 가지 운</h2>' +
      AREAS.map(function (a, i) { return '<h3>' + a[0] + ' ' + U.pill(sig[i]) + '</h3><p>' + N[a[1]] + '</p>'; }).join('') + '</section>' +
      '<section class="panel"><p class="kicker">띠로 보는 ' + YEAR + '년</p><h2>' + s.animal + '띠와 양띠 해 · ' + tti.label + '</h2><p>' + T.TTI[tti.type][0] + '</p>' +
      (sj ? '<h3>삼재 ' + U.pill(sj === '날삼재' ? 1 : 2) + ' ' + sj + '</h3><p>' + T.SAMJAE[sj] + '</p>' : '<p>' + YEAR + '년에는 삼재가 없어요.</p>') + '</section>' +
      '<section class="panel"><p class="kicker">월별 운세</p><h2>' + YEAR + '년 한 달씩 미리 보기</h2>' +
      '<div class="tbl-wrap"><table class="months"><thead><tr><th>달</th><th>흐름</th><th>풀이</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="hint">달은 절기 기준이라 양력 4~8일 무렵에 바뀝니다.</p></section>';
    U.$('#out').innerHTML = h;
    U.saveCard(U.$('#saveImg'), function () {
      return { kicker: YEAR + '년 신년운세 · ' + s.animal + '띠', title: N.head,
        rows: AREAS.map(function (a, i) { return [a[0], sig[i]]; }), body: N.money };
    }, U.$('#saveToast'));
  }

  U.$('#f').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = U.readDate('n'); U.$('#err').textContent = b.error || ''; if (b.error) return;
    U.store('birth', b); render(b, false); U.$('#out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  render(saved || U.readDate('n'), !saved);
})();

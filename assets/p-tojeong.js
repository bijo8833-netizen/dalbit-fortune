/* 2027 토정비결 — 전통 작괘법: 상괘 (나이+태세수)%8, 중괘 (생월 날수+월건수)%6, 하괘 (생일+일진수)%3 */
(function () {
  var U = UI, D = window.TOJEONG, YEAR = 2027;
  var G = '甲乙丙丁戊己庚辛壬癸', Z = '子丑寅卯辰巳午未申酉戌亥';
  var GK = '갑을병정무기경신임계', ZK = '자축인묘진사오미신유술해';
  var STEM = [9, 8, 7, 6, 5, 9, 8, 7, 6, 5];            // 천간수
  var BR_T = [11, 13, 10, 10, 13, 9, 9, 13, 12, 12, 13, 11]; // 태세수용 지지수
  var BR_S = [9, 8, 7, 6, 5, 4, 9, 8, 7, 6, 5, 4];       // 선천수(월건수용)
  function gzName(g, z) { return GK[g] + ZK[z] + '(' + G[g] + Z[z] + ')'; }
  function taese(g, z) { return STEM[g] + BR_T[z]; }
  function wolgeon(g, z) { return STEM[g] + BR_S[z]; }
  function jdn(y, m, d) { var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; }
  var YG = (YEAR - 4) % 10, YZ = (YEAR - 4) % 12;      // 2027 → 정미

  function calc(b) {
    var k = new window.KoreanLunarCalendar(), ly, lm, ld, leap = false;
    if (b.cal && b.cal !== 's') { ly = b.iy; lm = b.im; ld = b.id; leap = b.cal === 'll'; }
    else { k.setSolarDate(b.y, b.m, b.d); var L = k.getLunarCalendar(); ly = L.year; lm = L.month; ld = L.day; leap = !!L.intercalation; }
    var age = YEAR - ly + 1;
    var days = k.getLunarMonthDays(YEAR, lm, false);       // 올해 그 달이 큰달(30)인지 작은달(29)인지
    var day = Math.min(ld, days), pulled = day !== ld;
    var mg = ((YG % 5) * 2 + 2 + lm - 1) % 10, mz = (2 + lm - 1) % 12; // 올해 생월의 월건
    k.setLunarDate(YEAR, lm, day, false); var s = k.getSolarCalendar();
    var di = (jdn(s.year, s.month, s.day) + 49) % 60, dg = di % 10, dz = di % 12; // 올해 생일의 일진
    var T = taese(YG, YZ), W = wolgeon(mg, mz), J = taese(dg, dz) - 2;
    var u = (age + T) % 8 || 8, m = (days + W) % 6 || 6, l = (day + J) % 3 || 3;
    return { ly: ly, lm: lm, ld: ld, leap: leap, age: age, days: days, day: day, pulled: pulled, T: T, W: W, J: J,
      mgz: gzName(mg, mz), dgz: gzName(dg, dz), solar: s, u: u, m: m, l: l, n: u * 100 + m * 10 + l };
  }

  function months(r, lv) {
    var th = [[6, 9], [4, 8], [3, 7], [2, 5]][lv], out = [];
    for (var i = 1; i <= 12; i++) {
      var h = (r.n * 31 + i * 17 + r.u * 7 + r.m * 5 + ((i * 13) ^ r.n)) % 10;
      var tone = h < th[0] ? 0 : (h < th[1] ? 1 : 2);
      if (i >= 11 && r.l === 1 && tone > 0) tone--;
      if (i >= 11 && r.l === 3 && tone < 2) tone++;
      out.push({ i: i, tone: tone, x: D.MONTH[tone][(r.n * 7 + i * 5) % 12] });
    }
    return out;
  }

  function render(b, example) {
    var r = calc(b), UP = D.U[r.u - 1], MI = D.M[r.m - 1], LO = D.L[r.l - 1];
    var score = UP.s + MI.s + LO.s, lv = score >= 4 ? 0 : score >= 2 ? 1 : score >= 0 ? 2 : 3, LV = D.LEVEL[lv];
    var ms = months(r, lv);
    var good = ms.filter(function (x) { return x.tone === 0; }).map(function (x) { return x.i + '월'; });
    var bad = ms.filter(function (x) { return x.tone === 2; }).map(function (x) { return x.i + '월'; });
    var note = example ? '<p class="kicker">예시 · ' + (b.cal && b.cal !== 's' ? '음력 ' + b.iy + '년 ' + b.im + '월 ' + b.id + '일생' : b.y + '년 ' + b.m + '월 ' + b.d + '일생') + ' (위에서 내 생일로 바꿔 보세요)</p>' : (b.note ? '<p class="hint" style="margin:0 0 6px">' + b.note + '</p>' : '');
    var h = '<section class="panel">' + note +
      '<span class="seal-big" aria-hidden="true">' + r.n + '</span>' +
      '<p class="kicker">' + YEAR + '년 정미년 토정비결 · ' + r.n + '괘 · 운세 ' + '<span class="pill ' + ['good', 'good', 'mid', 'bad'][lv] + '">' + LV[0] + '</span></p>' +
      '<h2>' + UP.img + ', ' + MI.t + '</h2>' +
      '<p style="margin-top:12px">' + UP.x + ' ' + MI.x + ' ' + LO.x + '</p>' +
      '<p><b>올해의 한마디</b> · ' + UP.a + '</p>' +
      '<div class="sig"><div><span>좋은 달</span><b>' + (good.join(' · ') || '고르게 무난') + '</b></div><div><span>조심할 달</span><b>' + (bad.join(' · ') || '크게 없음') + '</b></div><div><span>마무리</span><b>' + LO.t + '</b></div></div>' +
      '<div class="save-row"><button class="btn ghost" type="button" id="saveImg">결과 이미지로 저장·공유</button><span class="toast" id="saveToast" role="status"></span></div></section>' +
      '<section class="panel"><p class="kicker">월별 신수</p><h2>' + YEAR + '년 열두 달 미리 보기</h2>' +
      '<div class="tbl-wrap"><table class="months"><thead><tr><th>달</th><th>흐름</th><th>풀이</th></tr></thead><tbody>' +
      ms.map(function (x) { return '<tr><td>음력 ' + x.i + '월</td><td>' + U.pill(x.tone) + '</td><td>' + x.x + '</td></tr>'; }).join('') +
      '</tbody></table></div><p class="hint">토정비결은 음력 달로 봅니다. 음력 1월은 양력으로 2월 초·중순에 시작해요.</p></section>' +
      '<section class="panel"><p class="kicker">괘를 뽑은 방법</p><h2>내 괘는 이렇게 나왔어요</h2>' +
      '<div class="tbl-wrap"><table class="months"><thead><tr><th>자리</th><th>계산</th><th>괘</th></tr></thead><tbody>' +
      '<tr><td>상괘</td><td>나이 ' + r.age + '세 + 태세수 ' + r.T + ' (정미년) = ' + (r.age + r.T) + ' → 8로 나눈 나머지</td><td><b>' + r.u + '</b> ' + UP.h + '</td></tr>' +
      '<tr><td>중괘</td><td>올해 음력 ' + r.lm + '월 날수 ' + r.days + ' + 월건수 ' + r.W + ' (' + r.mgz + ') = ' + (r.days + r.W) + ' → 6으로 나눈 나머지</td><td><b>' + r.m + '</b></td></tr>' +
      '<tr><td>하괘</td><td>음력 생일 ' + r.day + '일 + 일진수 ' + r.J + ' (' + r.dgz + ') = ' + (r.day + r.J) + ' → 3으로 나눈 나머지</td><td><b>' + r.l + '</b></td></tr>' +
      '</tbody></table></div>' +
      '<p class="hint">음력 생일 ' + r.ly + '년 ' + r.lm + '월 ' + r.ld + '일' + (r.leap ? '(윤달 → 같은 달 평달로 계산)' : '') + ' 기준, 나이는 ' + YEAR + '년에서 음력 태어난 해를 빼고 1을 더한 나이예요.' +
      (r.pulled ? ' 올해 음력 ' + r.lm + '월은 29일까지라 생일을 29일로 당겨 계산했어요.' : '') + ' 나머지가 0이면 가장 큰 수(8·6·3)로 읽습니다.</p>' +
      '<p class="hint">괘를 뽑는 방법은 전통 토정비결 그대로이고, 풀이 문장은 상괘·중괘·하괘의 뜻을 바탕으로 달빛운세가 쉬운 말로 새로 쓴 참고용이에요.</p></section>';
    U.$('#out').innerHTML = h;
    U.saveCard(U.$('#saveImg'), function () {
      return { kicker: YEAR + '년 토정비결 · ' + r.n + '괘', title: UP.img + ', ' + MI.t,
        rows: [['올해 운세', [0, 0, 1, 2][lv]], ['마무리', r.l === 3 ? 2 : r.l === 2 ? 1 : 0]], body: UP.a };
    }, U.$('#saveToast'));
  }

  var saved = U.load('birth');
  U.fillDateSelects('t', saved || { y: 1965, m: 5, d: 15 });
  U.$('#f').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = U.readDate('t'); U.$('#err').textContent = b.error || ''; if (b.error) return;
    U.store('birth', b); render(b, false); U.$('#out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  render(saved || U.readDate('t'), !saved);
  window.__tojeongCalc = calc; // 점검용
})();

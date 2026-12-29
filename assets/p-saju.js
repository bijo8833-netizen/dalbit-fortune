/* 사주풀이 */
(function () {
  var S = Saju, T = Texts, U = UI;
  var saved = U.load('birth');
  U.fillDateSelects('s', saved || { y: 1965, m: 5, d: 15, h: 6 });
  var g = U.load('gender'); if (g) U.$('#sg').value = g;
  var EL_NAME = ['나무(목)', '불(화)', '흙(토)', '쇠(금)', '물(수)'], EL_VAR = ['wood', 'fire', 'earth', 'metal', 'water'];

  function col(lbl, p, me, dm) {
    if (!p) return '<div class="pillar"><div class="lbl">' + lbl + '</div><div class="ch" style="color:var(--line)">?<br>?</div><div class="kr">시간 모름</div><div class="ss"></div></div>';
    var se = S.ELEMENTS[S.STEM_EL[p.stem]], be = S.ELEMENTS[S.BRANCH_EL[p.branch]];
    var ss1 = me ? '나(일간)' : S.SIPSIN[S.sipsin(dm, p.stem)], ss2 = S.SIPSIN[S.sipsin(dm, S.BRANCH_MAIN_STEM[p.branch])];
    return '<div class="pillar' + (me ? ' me' : '') + '"><div class="lbl">' + lbl + '</div>' +
      '<div class="ch"><span class="el-' + se + '">' + S.STEMS_H[p.stem] + '</span><br><span class="el-' + be + '">' + S.BRANCHES_H[p.branch] + '</span></div>' +
      '<div class="kr">' + p.text + ' · ' + se + '/' + be + '</div><div class="ss">' + ss1 + '<br>' + ss2 + '</div></div>';
  }

  function render(b, male, example) {
    var s = S.computeSaju({ y: b.y, m: b.m, d: b.d, hourBranch: b.h }), dm = s.day.stem;
    var yp = S.currentYearPillar(), ny = S.pillar((yp.stem + 1) % 10, (yp.branch + 1) % 12);
    var ys = S.SIPSIN[S.sipsin(dm, yp.stem)], nys = S.SIPSIN[S.sipsin(dm, ny.stem)];
    var total = s.elements.reduce(function (a, c) { return a + c; }, 0), max = Math.max.apply(null, s.elements);
    var notes = [];
    s.elements.forEach(function (c, i) { if (c === 0) notes.push(T.ELEMENT_NOTE.none[i]); else if (c >= 3 && c === max) notes.push(T.ELEMENT_NOTE.many[i]); });
    if (!notes.length) notes.push('다섯 기운이 비교적 고르게 놓여 있어요. 어느 한쪽에 치우치지 않는 균형 감각이 장점입니다.');
    var d = T.DAY_MASTER[dm];

    // 대운
    var du = S.daeun(s, male), age = S.todayKST().y - b.y + 1, nowIdx = -1;
    du.list.forEach(function (x, i) { if (age >= x.age) nowIdx = i; });
    var duHtml = du.list.map(function (x, i) {
      return '<div' + (i === nowIdx ? ' class="now"' : '') + '><div class="age">' + x.age + '세~</div><div class="ch">' + x.pillar.hanja + '</div><div class="ss">' + S.SIPSIN[S.sipsin(dm, x.pillar.stem)] + '</div></div>';
    }).join('');
    var nowDu = nowIdx >= 0 ? du.list[nowIdx] : null;
    var nowDuSs = nowDu ? S.SIPSIN[S.sipsin(dm, nowDu.pillar.stem)] : '';

    // 신살
    var ss = S.sinsal(s);
    var sinHtml = ss.length ? ss.map(function (k) { return '<h3>' + T.SINSAL[k][0] + '</h3><p>' + T.SINSAL[k][1] + '</p>'; }).join('') : '<p>눈에 띄는 신살이 없어요. 특별한 굴곡 없이 고르게 흘러가는 사주로 봅니다.</p>';

    var TN = ['입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설', '소한'];
    var tp = new Date(s.termPrev), tpS = (tp.getUTCMonth() + 1) + '월 ' + tp.getUTCDate() + '일 ' + tp.getUTCHours() + '시 ' + tp.getUTCMinutes() + '분';
    var tyY = (b.note ? '<p class="hint">' + b.note + '로 바꿔 계산했어요.</p>' : '') +
      (s.pillarYear !== b.y ? '<p class="hint">입춘 전에 태어나 ' + s.pillarYear + '년(' + s.animal + '띠) 기운으로 봅니다.</p>' : '') +
      '<p class="hint">' + tp.getUTCFullYear() + '년 ' + TN[s.monthIdx] + '(' + tpS + ') 이후에 태어나 ' + S.BRANCHES[s.month.branch] + '월(' + S.BRANCHES_H[s.month.branch] + '月)로 봅니다. 절기 시각은 한국천문연구원 기준이에요.</p>';
    var h = '<section class="panel">' + (example ? '<p class="kicker">예시 · ' + b.y + '년 ' + b.m + '월 ' + b.d + '일생 (위에서 내 생일로 바꿔 보세요)</p>' : '<p class="kicker">' + b.y + '년 ' + b.m + '월 ' + b.d + '일생 · ' + s.animal + '띠 · ' + (male ? '남' : '여') + '</p>') +
      '<h2>사주 명식표</h2>' + tyY +
      '<div class="pillars">' + col('시주 時', s.hour, false, dm) + col('일주 日', s.day, true, dm) + col('월주 月', s.month, false, dm) + col('연주 年', s.year, false, dm) + '</div>' +
      '<p class="hint" style="margin-top:10px">기둥 아래 글자는 일간(나)을 기준으로 본 십신이에요.</p></section>' +
      '<section class="panel"><p class="kicker">타고난 기질</p><h2>' + d.name + ' · ' + d.image + '</h2><p>' + d.text + '</p></section>' +
      '<section class="panel"><p class="kicker">오행 균형 · ' + total + '글자</p><h2>다섯 기운의 분포</h2><div class="bars">' +
      s.elements.map(function (c, i) { return '<div class="bar"><span>' + EL_NAME[i] + '</span><span class="track"><span class="fill" style="display:block;width:' + (c / Math.max(total, 1) * 100) + '%;background:var(--' + EL_VAR[i] + ')"></span></span><span>' + c + '</span></div>'; }).join('') +
      '</div>' + notes.map(function (n) { return '<p>' + n + '</p>'; }).join('') + '</section>' +
      '<section class="panel"><p class="kicker">대운(大運) · ' + du.start + '세부터 10년마다 · ' + (du.forward ? '순행' : '역행') + '</p><h2>인생의 큰 흐름</h2>' +
      '<div class="daeun">' + duHtml + '</div>' +
      (nowDu ? '<h3>지금 대운: ' + nowDu.age + '~' + (nowDu.age + 9) + '세 · ' + nowDu.pillar.text + ' · ' + nowDuSs + '</h3><p>' + T.DAEUN[nowDuSs] + '</p>' : '') +
      (nowIdx + 1 < du.list.length ? '<h3>다음 대운: ' + du.list[nowIdx + 1].age + '세부터</h3><p>' + T.DAEUN[S.SIPSIN[S.sipsin(dm, du.list[nowIdx + 1].pillar.stem)]] + '</p>' : '') +
      '</section>' +
      '<section class="panel"><p class="kicker">신살(神煞)</p><h2>내 사주의 특별한 별</h2>' + sinHtml + '</section>' +
      '<section class="panel"><p class="kicker">세운(歲運)</p><h2>' + yp.text + '년 운세 · ' + ys + '의 해</h2><p>' + T.YEAR[ys] + '</p>' +
      '<h3>미리 보는 ' + ny.text + '년 · ' + nys + '의 해</h3><p>' + T.YEAR[nys] + '</p>' +
      '<p><a href="newyear.html">2027년 신년운세 자세히</a> · <a href="gunghap.html">궁합 보기</a></p></section>';
    U.$('#out').innerHTML = h;
  }

  U.$('#f').addEventListener('submit', function (e) {
    e.preventDefault(); var b = U.readDate('s'); U.$('#err').textContent = b.error || ''; if (b.error) return;
    U.store('birth', b); U.store('gender', U.$('#sg').value);
    render(b, U.readGender('#sg'), false); U.$('#out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  render(U.readDate('s'), U.readGender('#sg'), !saved);
})();

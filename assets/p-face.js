/* AI 관상 — 얼굴 468개 점(MediaPipe Face Mesh)을 내 기기 안에서 찾아 비율로 풀이 */
(function () {
  var T = Texts, U = UI;
  var cv = U.$('#cv'), ctx = cv.getContext('2d'), status = U.$('#status');
  var mesh = null, img = new Image();

  function setStatus(t) { status.textContent = t; }
  function getMesh() {
    if (mesh) return Promise.resolve(mesh);
    if (typeof FaceMesh === 'undefined') return Promise.reject(new Error('load'));
    mesh = new FaceMesh({ locateFile: function (f) { return 'assets/mp/face/' + f; } });
    mesh.setOptions({ maxNumFaces: 1, refineLandmarks: false, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
    return mesh.initialize().then(function () { return mesh; });
  }

  function band(v, cut) { return v < cut[0] ? 0 : (v > cut[1] ? 2 : 1); }

  function analyze(L, W, H) {
    function P(i) { return { x: L[i].x * W, y: L[i].y * H }; }
    function dist(a, b) { a = P(a); b = P(b); return Math.hypot(a.x - b.x, a.y - b.y); }
    var faceH = dist(10, 152), faceW = dist(234, 454);
    var brow = P(9), noseB = P(2), top = P(10), chin = P(152);
    var axis = { x: chin.x - top.x, y: chin.y - top.y }, len = Math.hypot(axis.x, axis.y);
    function along(p) { return ((p.x - top.x) * axis.x + (p.y - top.y) * axis.y) / len; }
    var upper = along(brow) / len, middle = (along(noseB) - along(brow)) / len;
    var eyeL = (dist(33, 133) + dist(362, 263)) / 2, eyeGap = dist(133, 362);
    var noseW = dist(64, 294), noseL = dist(168, 2), mouthW = dist(61, 291);
    var browEye = ((dist(105, 159) + dist(334, 386)) / 2) / faceH;
    return {
      shape: faceH / faceW, upper: upper, middle: middle, eyes: eyeGap / eyeL,
      nose: noseW / noseL, mouth: mouthW / noseW, brow: browEye
    };
  }

  function draw(L, W, H) {
    var s = Math.max(W, H) / 900;
    ctx.fillStyle = 'rgba(147,171,232,.85)';
    for (var i = 0; i < L.length; i++) ctx.fillRect(L[i].x * W - s, L[i].y * H - s, 2 * s, 2 * s);
    ctx.strokeStyle = '#e0705f'; ctx.lineWidth = 2.5 * s; ctx.setLineDash([8 * s, 6 * s]);
    [9, 2].forEach(function (k) {
      var y = L[k].y * H; ctx.beginPath(); ctx.moveTo(L[234].x * W, y); ctx.lineTo(L[454].x * W, y); ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.fillStyle = '#e0705f'; ctx.font = (22 * s) + 'px "IBM Plex Sans KR", sans-serif';
    var x0 = L[454].x * W + 10 * s;
    ctx.fillText('상정', x0, (L[10].y + L[9].y) / 2 * H);
    ctx.fillText('중정', x0, (L[9].y + L[2].y) / 2 * H);
    ctx.fillText('하정', x0, (L[2].y + L[152].y) / 2 * H);
  }

  var KEYS = ['shape', 'upper', 'middle', 'eyes', 'nose', 'mouth', 'brow'];


  /* 얼굴 전체 총평: 부위별 단계를 묶어 성격·재물·대인·일·조언을 한 덩어리로 */
  function overall(b, big) {
    var B = {}; KEYS.forEach(function (k, i) { B[k] = b[i]; });
    var shapeName = ['둥근 얼굴', '계란형 얼굴', '갸름하고 긴 얼굴'][B.shape];
    var shapeTone = ['사람을 편하게 하는 복스러운 인상', '어디서나 무난하게 어울리는 균형 잡힌 인상', '생각이 깊고 차분한 선비형 인상'][B.shape];
    // 네 가지 운 점수 (0~4)
    var money = B.nose + (B.middle === 2 ? 1 : 0) + (B.mouth === 2 ? 1 : 0);
    var people = (B.mouth === 2 ? 1 : 0) + (B.eyes === 2 ? 1 : 0) + (B.shape === 0 ? 1 : 0) + (B.brow === 2 ? 1 : 0) + 1;
    var lead = B.upper + (B.eyes === 2 ? 1 : 0) + (B.brow === 0 ? 1 : 0);
    var late = (big === 2 ? 2 : 0) + (B.shape === 0 ? 1 : 0) + (B.mouth === 2 ? 1 : 0) + (big < 0 ? 2 : 0);
    var sc = [money, people, lead, late].map(function (v) { return Math.min(4, v); });
    var lv = sc.map(function (v) { return v >= 2 ? 0 : 1; });
    var point = 72 + sc.reduce(function (a, c) { return a + c; }, 0) * 1.5 + (big < 0 ? 4 : 0);
    point = Math.min(97, Math.round(point));

    var strengths = [];
    if (B.upper === 2) strengths.push('넓은 이마에서 나오는 판단력과 윗사람 복');
    if (B.nose === 2) strengths.push('두툼한 콧방울이 말해 주는 큰 재물 그릇');
    if (B.middle === 2) strengths.push('반듯한 코에 담긴 책임감과 중년의 힘');
    if (B.eyes === 2) strengths.push('넓은 눈 사이에서 보이는 너그러운 마음');
    if (B.eyes === 0) strengths.push('가까운 눈 사이에서 나오는 집중력');
    if (B.mouth === 2) strengths.push('큰 입이 가진 말솜씨와 식복');
    if (B.mouth === 0) strengths.push('아담한 입이 말해 주는 신중함과 믿음');
    if (B.brow === 2) strengths.push('넓은 전택궁이 뜻하는 마음의 여유와 집 복');
    if (B.brow === 0) strengths.push('좁은 전택궁에서 나오는 빠른 결단력');
    if (B.nose === 0) strengths.push('단정한 콧방울이 말해 주는 알뜰한 돈 관리');
    if (!strengths.length) strengths.push('어느 한 곳 튀지 않는 고른 이목구비');

    var jobs = [];
    if (B.mouth === 2 || B.eyes === 2) jobs.push('영업·강의·상담처럼 사람을 상대하는 일');
    if (B.upper === 2 || B.shape === 2) jobs.push('기획·연구·교육처럼 머리를 쓰는 일');
    if (B.nose >= 1 && B.middle >= 1) jobs.push('재무·사업·관리처럼 돈과 조직을 다루는 일');
    if (B.eyes === 0 || B.brow === 0) jobs.push('기술·전문직처럼 한 분야를 깊게 파는 일');
    if (!jobs.length) jobs.push('사람과 일을 고르게 아우르는 관리·운영 일');

    var advice;
    if (B.brow === 0) advice = '판단이 빠른 만큼 성급해 보일 수 있어요. 중요한 말과 결정은 한 박자 쉬고 하면 운이 더 커집니다.';
    else if (B.nose === 2 && B.mouth === 2) advice = '버는 힘도 쓰는 배포도 커서 씀씀이가 커지기 쉬워요. 들어오는 돈의 일부를 먼저 떼어 두는 습관이 큰 재산을 만듭니다.';
    else if (B.mouth === 0) advice = '말을 아끼는 편이라 속마음이 잘 전해지지 않을 수 있어요. 고마운 마음은 말로 꼭 표현해 주세요.';
    else if (B.eyes === 0) advice = '한 가지에 깊이 빠지는 만큼 주변을 놓치기 쉬워요. 가끔 고개를 들어 가족과 동료의 이야기를 들어 주세요.';
    else if (B.upper === 0) advice = '행동이 빠른 실천가형이에요. 시작 전에 계획을 한 장만 적어 두면 같은 노력으로 더 큰 결과를 얻습니다.';
    else advice = '고른 얼굴은 큰 기복 없이 꾸준히 운이 오르는 상이에요. 지금처럼 성실함을 지키면 나이 들수록 더 좋아집니다.';

    var age = big < 0 ? '평생 운이 고르게 이어지는' : ['젊어서부터 일찍 자리를 잡는', '40~50대 한창때 가장 크게 피는', '나이 들수록 더 편안해지는'][big];

    var text = shapeName + '에 ' + shapeTone + '이에요. 가장 큰 장점은 ' + strengths.slice(0, 2).join(', 그리고 ') + '입니다. ' +
      '전체적으로 보면 ' + age + ' 얼굴이에요.';
    return { point: point, lv: lv, text: text, jobs: jobs.slice(0, 2), advice: advice };
  }

  /* 결과 그리기: bands = 각 항목 0·1·2, m = 측정값(사진일 때만) */
  function render(bands, m) {
    var lines = [];
    var html = KEYS.map(function (k, i) {
      var F = T.FACE[k], t = F.text[bands[i]];
      lines.push(t[0]);
      return '<div><b>' + F.label + ' · ' + t[0] + '</b><p>' + t[1] + '</p>' + (m ? '<small>' + F.unit + ' ' + m[k].toFixed(2) + '</small>' : '') + '</div>';
    }).join('');
    var kicker, age, big;
    if (m) {
      var lower = 1 - m.upper - m.middle;
      var bal = [m.upper / 0.196, m.middle / 0.446, lower / 0.358];
      big = bal.indexOf(Math.max.apply(null, bal));
      if (Math.max.apply(null, bal) - Math.min.apply(null, bal) < 0.06) big = -1; // 차이가 작으면 고른 얼굴
      var pct = bal.map(function (v) { return Math.round(v * 100); });
      kicker = '사진 분석 · 평균 대비 이마 ' + pct[0] + '% · 코 ' + pct[1] + '% · 턱 ' + pct[2] + '%';
    } else {
      big = bands[1] === 2 ? 0 : (bands[2] === 2 ? 1 : (bands[1] === 0 && bands[2] === 0 ? 2 : -1));
      kicker = '직접 고른 얼굴로 본 관상';
    }
    age = big < 0 ? '세 부분이 고른 얼굴' : ['초년운(이마)', '중년운(코)', '말년운(턱)'][big] + '이 가장 두드러진 얼굴';
    var ageText = [
      '이마가 넓고 시원하면 어린 시절부터 공부운과 윗사람 복이 좋다고 봐요. 일찍 기반을 다지는 상입니다.',
      '코 부분이 길고 반듯하면 40~50대에 재물과 지위가 크게 오르는 상으로 봐요. 한창때 가장 큰 열매를 거둡니다.',
      '턱과 입 주변이 넉넉하면 나이 들수록 사람과 재물이 모이고 노후가 편안한 상으로 봐요.',
      '이마·코·턱이 고르면 인생의 오르내림이 적고 평생 운이 안정적이라고 봐요. 관상에서 가장 좋게 치는 균형입니다.'
    ][big < 0 ? 3 : big];
    var o = overall(bands, big), AREAS = ['재물운', '대인·애정운', '일·리더십', '말년운'];
    U.$('#out').innerHTML = '<section class="panel"><p class="kicker">' + kicker + '</p>' +
      '<span class="seal-big" aria-hidden="true">觀<br>相</span>' +
      '<p class="kicker" style="margin-top:6px">관상 총평</p>' +
      '<div style="display:flex;align-items:baseline;gap:8px;margin:4px 0"><span class="bignum">' + o.point + '</span><span class="kicker">/ 100점</span></div>' +
      '<h2>' + age + '</h2>' +
      '<p>' + o.text + '</p>' +
      '<div class="sig">' + AREAS.map(function (a, i) { return '<div><span>' + a + '</span>' + U.pill(o.lv[i]) + '</div>'; }).join('') + '</div>' +
      '<h3>삼정으로 본 인생 흐름</h3><p>' + ageText + '</p>' +
      '<h3>어울리는 일</h3><p>' + o.jobs.join(', ') + '에서 특히 힘을 발휘해요.</p>' +
      '<h3>한마디 조언</h3><p>' + o.advice + '</p>' +
      '<p class="hint">관상에서는 얼굴을 이마(상정)·눈썹에서 코끝(중정)·코끝에서 턱(하정) 세 부분으로 나눠 각각 초년·중년·말년의 운으로 봐요.</p>' +
      '<h3>부위별 풀이</h3><div class="meas">' + html + '</div>' +
      '<div class="save-row" style="margin-top:14px"><button class="btn ghost" type="button" id="saveImg">결과 이미지로 저장·공유</button><span class="toast" id="saveToast" role="status"></span></div></section>';
    U.saveCard(U.$('#saveImg'), function () { return { kicker: '달빛운세 관상 총평 · ' + o.point + '점', title: age, rows: AREAS.map(function (a, i) { return [a, o.lv[i]]; }), body: o.advice }; }, U.$('#saveToast'));
    U.$('#out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* 사진 없이 직접 고르기 */
  U.$('#manualFields').innerHTML = KEYS.map(function (k) {
    var F = T.FACE[k];
    return '<fieldset><legend>' + F.label + '</legend><div class="opts">' + F.text.map(function (t, i) {
      return '<label for="mf-' + k + i + '"><input type="radio" name="mf-' + k + '" id="mf-' + k + i + '" value="' + i + '"' + (i === 1 ? ' checked' : '') + '><span>' + t[0] + '</span></label>';
    }).join('') + '</div></fieldset>';
  }).join('');
  U.$('#manual').addEventListener('submit', function (e) {
    e.preventDefault();
    render(KEYS.map(function (k) { return +document.querySelector('input[name="mf-' + k + '"]:checked').value; }), null);
  });
  function offerManual(msg) {
    setStatus(msg);
    U.$('#manualBox').open = true;
  }

  function run() {
    var W = img.naturalWidth, H = img.naturalHeight, max = 1100, k = max / Math.max(W, H);
    cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    setStatus('얼굴을 찾는 중이에요… 처음 한 번은 10~20초쯤 걸릴 수 있어요.');
    var done = false;
    var timer = setTimeout(function () {
      if (!done) offerManual('얼굴 인식이 오래 걸리고 있어요. 조금 더 기다리거나, 아래 ‘사진 없이 직접 고르기’로 바로 결과를 볼 수 있어요.');
    }, 40000);
    getMesh().then(function (fm) {
      return new Promise(function (res) { fm.onResults(res); fm.send({ image: cv }); });
    }).then(function (r) {
      done = true; clearTimeout(timer);
      var L = r.multiFaceLandmarks && r.multiFaceLandmarks[0];
      if (!L) { offerManual('얼굴을 찾지 못했어요. 정면을 보고 얼굴이 크게 나온 밝은 사진으로 다시 올리거나, 아래에서 직접 골라 주세요.'); return; }
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      draw(L, cv.width, cv.height);
      var m = analyze(L, cv.width, cv.height);
      window.__faceMeasure = m;
      setStatus('얼굴 468개 지점을 찾았어요. 아래에 관상 풀이가 나왔어요.');
      render(KEYS.map(function (k) { return band(m[k], T.FACE[k].cut); }), m);
    }).catch(function () {
      done = true; clearTimeout(timer);
      offerManual('이 화면에서는 얼굴 인식 도구를 불러오지 못했어요. 아래 ‘사진 없이 직접 고르기’로 관상 풀이를 바로 볼 수 있어요.');
    });
  }

  function onFile(e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    U.$('.stage').hidden = false;
    setStatus('사진을 불러오는 중이에요…');
    img.onerror = function () { offerManual('이 사진 형식은 열 수 없어요. JPG나 PNG 사진으로 다시 올리거나, 아래에서 직접 골라 주세요.'); };
    img.onload = run; img.src = URL.createObjectURL(f);
  }
  U.$('#pick').addEventListener('change', onFile);
  U.$('#cam').addEventListener('change', onFile);
  window.__faceRun = function (src) { U.$('.stage').hidden = false; img.onload = run; img.src = src; };
})();

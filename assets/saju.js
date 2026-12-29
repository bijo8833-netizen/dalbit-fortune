/* 달빛운세 — 만세력·운세 계산 (브라우저 안에서만 계산, 서버 전송 없음) */
(function (global) {
  'use strict';

  var STEMS = ['갑','을','병','정','무','기','경','신','임','계'];
  var STEMS_H = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
  var BRANCHES = ['자','축','인','묘','진','사','오','미','신','유','술','해'];
  var BRANCHES_H = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  var ANIMALS = ['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
  var ELEMENTS = ['목','화','토','금','수'];
  var ELEMENTS_H = ['木','火','土','金','水'];
  var STEM_EL = [0,0,1,1,2,2,3,3,4,4];
  var BRANCH_EL = [4,2,0,0,2,1,1,2,3,3,2,4];
  var BRANCH_MAIN_STEM = [9,5,0,1,4,2,3,5,6,7,4,8]; // 지지 본기
  var HOURS = ['23:30~01:29','01:30~03:29','03:30~05:29','05:30~07:29','07:30~09:29','09:30~11:29',
               '11:30~13:29','13:30~15:29','15:30~17:29','17:30~19:29','19:30~21:29','21:30~23:29'];

  /* ---------- 날짜 계산 ---------- */
  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
    return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  }
  var JDN_1900 = jdn(1900, 1, 1); // 갑술일(10)
  function mod(a, n) { return ((a % n) + n) % n; }
  function dayIndex(y, m, d) { return mod(jdn(y, m, d) - JDN_1900 + 10, 60); }

  // 태양 황경(도). 한국시간 기준 날짜·시각을 받음
  function sunLongitude(y, m, d, h, mi) {
    var jd = jdn(y, m, d) - 0.5 + ((h + mi / 60) - 9) / 24;
    var n = jd - 2451545.0;
    var L = 280.460 + 0.9856474 * n;
    var g = (357.528 + 0.9856003 * n) * Math.PI / 180;
    return mod(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g), 360);
  }

  function pillar(stem, branch) {
    return { stem: stem, branch: branch, text: STEMS[stem] + BRANCHES[branch], hanja: STEMS_H[stem] + BRANCHES_H[branch] };
  }

  /* 사주 계산
     opt: {y,m,d, hour(옵션), minute, correct(진태양시 -30분, 기본 true)} — 양력 */
  /* ---------- 절기 시각표 (jeolgi.js, 한국천문연구원 기준 1분 정확도) ---------- */
  var TERM_CACHE = {};
  function termsOf(y) { // [{t: 한국시간 벽시계 ms, mIdx, py}] — 소한(전년도 축월), 입춘(인월)…대설
    if (TERM_CACHE[y]) return TERM_CACHE[y];
    var J = global.JEOLGI, out = [];
    if (J && y >= J.base && y < J.base + J.data.length) {
      J.data[y - J.base].split(',').forEach(function (v, i) {
        out.push({ t: Date.UTC(y, 0, 1) + parseInt(v, 36) * 60000, mIdx: (i + 11) % 12, py: i === 0 ? y - 1 : y });
      });
    } else { // 표 밖이면 근사식
      var L = [285, 315, 345, 15, 45, 75, 105, 135, 165, 195, 225, 255];
      L.forEach(function (lon, i) {
        var t = Date.UTC(y, 0, 1) + (i * 30.44 + 5) * 86400000;
        for (var k = 0; k < 200; k++) { var d = new Date(t), cur = mod(sunLongitude(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()) - lon + 180, 360) - 180; if (Math.abs(cur) < 0.001) break; t -= cur / 0.9856 * 86400000; }
        out.push({ t: t, mIdx: (i + 11) % 12, py: i === 0 ? y - 1 : y });
      });
    }
    return (TERM_CACHE[y] = out);
  }
  function termAround(t) { // t(한국시간 ms) 직전 절기와 다음 절기
    var y = new Date(t).getUTCFullYear(), all = termsOf(y - 1).concat(termsOf(y), termsOf(y + 1)), prev = null, next = null;
    for (var i = 0; i < all.length; i++) { if (all[i].t <= t) prev = all[i]; else { next = all[i]; break; } }
    return { prev: prev, next: next };
  }

  /* 사주 계산 (양력 기준. 음력은 toSolar로 먼저 바꿔서 넣기)
     opt: {y,m,d, hour, minute} 또는 {y,m,d, hourBranch(0=자시…11=해시)}
     - 연·월주: 한국 표준시 출생 시각과 절기 시각을 비교 (입춘·12절)
     - 시주: 서울 실제 해 시각 기준(표준시 -30분)으로 12시진 */
  function computeSaju(opt) {
    var hb = (opt.hourBranch !== undefined && opt.hourBranch !== null && opt.hourBranch !== '') ? +opt.hourBranch : null;
    var exact = opt.hour !== undefined && opt.hour !== null && opt.hour !== '';
    var timeKnown = hb !== null || exact;
    var wall; // 한국 표준시 벽시계 ms
    if (hb !== null) wall = Date.UTC(opt.y, opt.m - 1, opt.d, 0, 30) + hb * 2 * 3600000; // 시진 가운데 시각
    else if (exact) wall = Date.UTC(opt.y, opt.m - 1, opt.d, +opt.hour, +(opt.minute || 0));
    else wall = Date.UTC(opt.y, opt.m - 1, opt.d, 12, 0);
    var ta = termAround(wall), mIdx = ta.prev.mIdx, py = ta.prev.py;
    var yStem = mod(py - 4, 10), yBr = mod(py - 4, 12);
    var mBr = (mIdx + 2) % 12, mStem = mod((yStem % 5) * 2 + 2 + mIdx, 10);
    // 일주·시주
    var dd = Date.UTC(opt.y, opt.m - 1, opt.d), hBr = null;
    if (exact) {
      var solar = wall - 30 * 60000, sd = new Date(solar);
      var sm = sd.getUTCHours() * 60 + sd.getUTCMinutes();
      hBr = Math.floor((sm + 60) / 120) % 12;
      dd = Date.UTC(sd.getUTCFullYear(), sd.getUTCMonth(), sd.getUTCDate());
      if (sd.getUTCHours() >= 23) dd += 86400000; // 밤 11시(해 시각) 이후는 다음 날 일주
    } else if (hb !== null) hBr = hb;
    var dx = new Date(dd), di = dayIndex(dx.getUTCFullYear(), dx.getUTCMonth() + 1, dx.getUTCDate());
    var dStem = di % 10, dBr = di % 12;
    var B = new Date(wall);
    var res = {
      year: pillar(yStem, yBr), month: pillar(mStem, mBr), day: pillar(dStem, dBr), hour: null,
      timeKnown: timeKnown, pillarYear: py, animal: ANIMALS[yBr], dayMaster: dStem,
      birth: { y: B.getUTCFullYear(), m: B.getUTCMonth() + 1, d: B.getUTCDate(), h: B.getUTCHours(), mi: B.getUTCMinutes() },
      wall: wall, monthIdx: mIdx, termPrev: ta.prev.t, termNext: ta.next.t
    };
    if (hBr !== null) res.hour = pillar(mod((dStem % 5) * 2 + hBr, 10), hBr);
    // 오행 개수
    var cnt = [0,0,0,0,0];
    ['year','month','day','hour'].forEach(function (k) {
      var p = res[k]; if (!p) return;
      cnt[STEM_EL[p.stem]]++; cnt[BRANCH_EL[p.branch]]++;
    });
    res.elements = cnt;
    return res;
  }

  /* 십신: 일간 기준으로 다른 천간이 무엇인지 */
  var SIPSIN = ['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
  var SIPSIN_H = ['比肩','劫財','食神','傷官','偏財','正財','偏官','正官','偏印','正印'];
  function sipsin(dayStem, otherStem) {
    var rel = mod(STEM_EL[otherStem] - STEM_EL[dayStem], 5);
    var samePol = (dayStem % 2) === (otherStem % 2);
    var base = [0, 2, 4, 6, 8][rel];
    return base + (samePol ? 0 : 1);
  }

  /* 지지 관계 */
  var WONJIN = [[0,7],[1,6],[2,9],[3,8],[4,11],[5,10]];
  function branchRelation(a, b) {
    if (a === b) return { type: 'same', label: '같은 띠', score: 1 };
    if ((a + b) % 12 === 1) return { type: 'yukhap', label: '육합(六合)', score: 3 };
    if (a % 4 === b % 4) return { type: 'samhap', label: '삼합(三合)', score: 3 };
    if (mod(a - b, 12) === 6) return { type: 'chung', label: '충(沖)', score: -3 };
    for (var i = 0; i < WONJIN.length; i++) {
      var w = WONJIN[i];
      if ((w[0] === a && w[1] === b) || (w[0] === b && w[1] === a)) return { type: 'wonjin', label: '원진(怨嗔)', score: -2 };
    }
    return { type: 'plain', label: '무난', score: 0 };
  }

  /* 오행 관계: a가 b를 */
  function elementRelation(a, b) {
    if (a === b) return 'same';
    if (mod(b - a, 5) === 1) return 'produce';   // a가 b를 생함
    if (mod(a - b, 5) === 1) return 'produced';  // b가 a를 생함
    if (mod(b - a, 5) === 2) return 'control';   // a가 b를 극함
    return 'controlled';
  }

  /* ---------- 오늘 날짜(한국시간) ---------- */
  function todayKST() {
    var now = new Date(Date.now() + 9 * 3600000);
    return { y: now.getUTCFullYear(), m: now.getUTCMonth() + 1, d: now.getUTCDate(), wd: now.getUTCDay() };
  }
  function todayPillar() {
    var t = todayKST(); var i = dayIndex(t.y, t.m, t.d);
    return pillar(i % 10, i % 12);
  }
  function currentYearPillar() {
    var t = todayKST(); var s = computeSaju({ y: t.y, m: t.m, d: t.d });
    return s.year;
  }

  /* ---------- 날짜 기반 고정 난수 (같은 날, 같은 사람 = 같은 결과) ---------- */
  function hash(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^= h >>> 16) >>> 0; };
  }
  function rng(seed) {
    var a = hash(seed)();
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }


  /* ---------- 대운: 성별과 연간 음양으로 순행·역행, 절기까지 날수 ÷ 3 ---------- */
  function lonAt(t) { var d = new Date(t); return sunLongitude(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()); }
  function daeun(s, male) {
    var t0 = s.wall, forward = ((s.year.stem % 2 === 0) === !!male);
    var t = forward ? s.termNext : s.termPrev;
    var days = Math.abs(t - t0) / 86400000;
    var start = Math.max(1, Math.round(days / 3)); // 3일 = 1년
    var list = [];
    for (var k = 1; k <= 9; k++) {
      var off = forward ? k : -k;
      list.push({ age: start + (k - 1) * 10, pillar: pillar(mod(s.month.stem + off, 10), mod(s.month.branch + off, 12)) });
    }
    return { forward: forward, start: start, list: list };
  }

  /* ---------- 신살 ---------- */
  var DOHWA = [9, 6, 3, 0], YEOKMA = [2, 11, 8, 5], HWAGAE = [4, 1, 10, 7];
  var GWIIN = [[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[1,7],[2,6],[5,3],[5,3]];
  var MUNCHANG = [5,6,8,9,8,9,11,0,2,3];
  function sinsal(s) {
    var brs = [s.year, s.month, s.day, s.hour].filter(Boolean).map(function (p) { return p.branch; });
    var bases = [s.year.branch, s.day.branch], out = [];
    function has(x) { return brs.indexOf(x) >= 0; }
    function chk(table, key) {
      for (var i = 0; i < bases.length; i++) if (has(table[bases[i] % 4]) && table[bases[i] % 4] !== bases[i]) { out.push(key); return; }
    }
    chk(DOHWA, 'dohwa'); chk(YEOKMA, 'yeokma'); chk(HWAGAE, 'hwagae');
    var g = GWIIN[s.day.stem]; if (has(g[0]) || has(g[1])) out.push('gwiin');
    if (has(MUNCHANG[s.day.stem])) out.push('munchang');
    return out;
  }

  /* ---------- 삼재: 띠 묶음별 삼재 드는 해 ---------- */
  // 신자진생→인묘진년, 사유축생→해자축년, 인오술생→신유술년, 해묘미생→사오미년
  var SAMJAE_START = [2, 11, 8, 5]; // 띠 %4 묶음별 첫 해의 지지
  function samjae(animalBranch, yearBranch) {
    var st = SAMJAE_START[animalBranch % 4], k = mod(yearBranch - st, 12);
    return k < 3 ? ['들삼재', '눌삼재', '날삼재'][k] : '';
  }

  /* ---------- 별자리 ---------- */
  var ZODIAC = [
    ['물병자리', 1, 20], ['물고기자리', 2, 19], ['양자리', 3, 21], ['황소자리', 4, 20], ['쌍둥이자리', 5, 21], ['게자리', 6, 22],
    ['사자자리', 7, 23], ['처녀자리', 8, 23], ['천칭자리', 9, 23], ['전갈자리', 10, 23], ['사수자리', 11, 23], ['염소자리', 12, 25]
  ];
  // 날짜 → 0(물병)~11(염소)
  function zodiacOf(m, d) {
    var bounds = [[1,20],[2,19],[3,21],[4,20],[5,21],[6,22],[7,23],[8,23],[9,23],[10,23],[11,23],[12,22]];
    var i = m - 1; return d >= bounds[i][1] ? i : mod(i - 1, 12);
  }

  /* 오늘 시간대별: 오늘 각 시진의 천간이 내 일간에게 무엇인지 */
  var GOOD_SS = { 2: 2, 5: 2, 7: 2, 9: 2, 4: 1, 0: 1, 3: 0, 8: 0, 6: -1, 1: -1 };
  function hourly(dayStem, todayStem) {
    var out = [];
    for (var b = 0; b < 12; b++) {
      var st = mod((todayStem % 5) * 2 + b, 10), ss = sipsin(dayStem, st);
      out.push({ branch: b, stem: st, ss: ss, score: GOOD_SS[ss] });
    }
    return out;
  }

  var LUCK = {
    color: ['초록색','빨간색','노란색','흰색','남색'],
    num: [[3,8],[2,7],[5,10],[4,9],[1,6]],
    dir: ['동쪽','남쪽','가운데(집·사무실 중심)','서쪽','북쪽'],
    item: ['화분이나 나무 소품','따뜻한 차 한 잔','도자기 머그컵','은색 시계나 반지','물 한 병']
  };

  global.Saju = {
    STEMS: STEMS, STEMS_H: STEMS_H, BRANCHES: BRANCHES, BRANCHES_H: BRANCHES_H, ANIMALS: ANIMALS,
    ELEMENTS: ELEMENTS, ELEMENTS_H: ELEMENTS_H, STEM_EL: STEM_EL, BRANCH_EL: BRANCH_EL,
    BRANCH_MAIN_STEM: BRANCH_MAIN_STEM, HOURS: HOURS, SIPSIN: SIPSIN, SIPSIN_H: SIPSIN_H, LUCK: LUCK,
    computeSaju: computeSaju, sipsin: sipsin, branchRelation: branchRelation, elementRelation: elementRelation,
    dayIndex: dayIndex, pillar: pillar, todayKST: todayKST, todayPillar: todayPillar,
    currentYearPillar: currentYearPillar, rng: rng, pick: pick, mod: mod,
    daeun: daeun, sinsal: sinsal, samjae: samjae, zodiacOf: zodiacOf, hourly: hourly, GOOD_SS: GOOD_SS
  };
})(window);

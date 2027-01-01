/* 달빛운세 — 직접 그린 금빛 상징 그림, 별이 흐르는 밤하늘, 도는 천문 원반 */
(function (global) {
  'use strict';
  var G = '#e3c27a', G2 = '#b8924a', INK = '#0b0d1c';
  var STEM_H = '甲乙丙丁戊己庚辛壬癸'.split(''), BR_H = '子丑寅卯辰巳午未申酉戌亥'.split('');

  function svg(body, vb) {
    return '<svg viewBox="' + (vb || '0 0 120 120') + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs><radialGradient id="gl" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f6dfa6" stop-opacity=".35"/><stop offset="1" stop-color="#f6dfa6" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e2a8"/><stop offset=".5" stop-color="' + G + '"/><stop offset="1" stop-color="' + G2 + '"/></linearGradient></defs>' +
      body + '</svg>';
  }
  function ring(r, w, op) { return '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="url(#gg)" stroke-width="' + (w || 1) + '" opacity="' + (op || 1) + '"/>'; }
  function star(x, y, r) {
    return '<path d="M' + x + ' ' + (y - r) + ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + ' Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + 'Z" fill="url(#gg)"/>';
  }
  function ticks(r1, r2, n, w) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
      s += '<line x1="' + (60 + c * r1).toFixed(2) + '" y1="' + (60 + d * r1).toFixed(2) + '" x2="' + (60 + c * r2).toFixed(2) + '" y2="' + (60 + d * r2).toFixed(2) + '" stroke="url(#gg)" stroke-width="' + (w || .6) + '"/>';
    }
    return s;
  }
  function glow() { return '<circle cx="60" cy="60" r="56" fill="url(#gl)"/>'; }

  /* 메뉴별 상징 그림 */
  var EMBLEM = {
    today: function () { // 해와 달이 겹친 하루
      return svg(glow() + ring(44, 1, .5) + ticks(44, 48, 24) +
        '<circle cx="60" cy="60" r="20" fill="none" stroke="url(#gg)" stroke-width="2"/>' +
        '<path d="M66 44a18 18 0 1 0 0 32a14 14 0 1 1 0-32z" fill="url(#gg)"/>' + star(84, 34, 6) + star(30, 82, 4));
    },
    tarot: function () { // 겹친 카드 세 장
      return svg(glow() +
        '<g transform="rotate(-14 60 62)"><rect x="38" y="30" width="34" height="56" rx="4" fill="' + INK + '" stroke="url(#gg)" stroke-width="1.4"/></g>' +
        '<g transform="rotate(12 60 62)"><rect x="48" y="30" width="34" height="56" rx="4" fill="' + INK + '" stroke="url(#gg)" stroke-width="1.4"/></g>' +
        '<rect x="43" y="28" width="34" height="58" rx="4" fill="' + INK + '" stroke="url(#gg)" stroke-width="2"/>' +
        '<circle cx="60" cy="52" r="9" fill="none" stroke="url(#gg)"/>' + star(60, 52, 6) +
        '<path d="M49 76h22" stroke="url(#gg)"/><path d="M53 80h14" stroke="url(#gg)"/>' + star(90, 30, 4));
    },
    newyear: function () { // 붉은 해가 떠오르는 지평선 (정미년)
      return svg(glow() + '<circle cx="60" cy="66" r="22" fill="none" stroke="url(#gg)" stroke-width="2"/>' +
        '<circle cx="60" cy="66" r="15" fill="#c4553f" opacity=".85"/>' +
        ticks(26, 34, 16, 1.2).replace(/<line/g, '<line clip-path="url(#up)"') +
        '<clipPath id="up"><rect x="0" y="0" width="120" height="66"/></clipPath>' +
        '<rect x="14" y="66" width="92" height="40" fill="' + INK + '"/>' +
        '<path d="M14 66h92M24 74h72M36 82h48" stroke="url(#gg)" stroke-width="1.2"/>' +
        '<text x="60" y="102" text-anchor="middle" font-family="Noto Serif KR,serif" font-size="13" fill="' + G + '">丁未</text>');
    },
    saju: function () { // 네 기둥과 태극
      var s = glow() + ring(46, 1, .4);
      for (var i = 0; i < 4; i++) {
        var x = 26 + i * 18;
        s += '<rect x="' + (x - 6) + '" y="30" width="12" height="60" rx="2" fill="' + INK + '" stroke="url(#gg)" stroke-width="1.2"/>' +
          '<text x="' + x + '" y="52" text-anchor="middle" font-family="Noto Serif KR,serif" font-size="10" fill="' + G + '">' + STEM_H[[0, 4, 2, 8][i]] + '</text>' +
          '<text x="' + x + '" y="76" text-anchor="middle" font-family="Noto Serif KR,serif" font-size="10" fill="' + G + '">' + BR_H[[2, 6, 0, 10][i]] + '</text>';
      }
      return svg(s + star(96, 24, 5));
    },
    gunghap: function () { // 맞물린 두 고리와 붉은 실
      return svg(glow() + '<circle cx="48" cy="60" r="22" fill="none" stroke="url(#gg)" stroke-width="2.2"/>' +
        '<circle cx="72" cy="60" r="22" fill="none" stroke="url(#gg)" stroke-width="2.2"/>' +
        '<path d="M20 92 C40 70, 80 110, 100 84" fill="none" stroke="#d2604a" stroke-width="1.6" stroke-linecap="round"/>' +
        star(60, 60, 7) + star(28, 28, 4) + star(94, 30, 3));
    },
    tti: function () { // 열두 지지 원반
      var s = glow() + ring(48, 1.2) + ring(34, .8, .6);
      for (var i = 0; i < 12; i++) {
        var a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        s += '<text x="' + (60 + Math.cos(a) * 41).toFixed(1) + '" y="' + (63.5 + Math.sin(a) * 41).toFixed(1) + '" text-anchor="middle" font-family="Noto Serif KR,serif" font-size="9" fill="' + G + '">' + BR_H[i] + '</text>';
      }
      return svg(s + ticks(28, 34, 12, .8) + star(60, 60, 9));
    },
    face: function () { // 얼굴 윤곽과 삼정 선
      return svg(glow() + '<ellipse cx="60" cy="60" rx="26" ry="34" fill="none" stroke="url(#gg)" stroke-width="2"/>' +
        '<path d="M30 46h60M30 70h60" stroke="url(#gg)" stroke-dasharray="3 3" opacity=".8"/>' +
        '<path d="M48 54q4-3 8 0M64 54q4-3 8 0" fill="none" stroke="url(#gg)" stroke-width="1.4"/>' +
        '<path d="M60 56v12l-4 3h8" fill="none" stroke="url(#gg)" stroke-width="1.2"/>' +
        '<path d="M52 80q8 5 16 0" fill="none" stroke="url(#gg)" stroke-width="1.4"/>' +
        '<circle cx="60" cy="38" r="2" fill="url(#gg)"/>' + star(94, 28, 4));
    },
    palm: function () { // 손바닥과 세 줄
      return svg(glow() +
        '<path d="M42 102 C36 82 34 70 36 60 L34 36 C34 30 42 30 42 36 L44 56 L45 26 C45 20 53 20 53 26 L54 54 L58 22 C58 16 66 16 66 22 L64 56 L71 30 C72 24 80 26 78 32 L72 62 L84 52 C89 48 94 54 90 58 L74 80 C70 90 70 96 72 102 Z" fill="' + INK + '" stroke="url(#gg)" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M44 66 C40 78 44 90 52 98" fill="none" stroke="#d2604a" stroke-width="1.6"/>' +
        '<path d="M44 67 C54 70 62 72 72 78" fill="none" stroke="url(#gg)" stroke-width="1.4"/>' +
        '<path d="M70 62 C60 60 52 60 42 58" fill="none" stroke="url(#gg)" stroke-width="1.4"/>' + star(96, 26, 4));
    },
    dream: function () { // 구름 위 초승달
      return svg(glow() + '<path d="M68 26a26 26 0 1 0 22 40a20 20 0 1 1-22-40z" fill="url(#gg)"/>' +
        '<path d="M22 86c0-8 8-12 14-9 2-8 14-10 18-2 6-4 14 0 13 8 6 0 9 8 3 11H26c-5 0-6-6-4-8z" fill="' + INK + '" stroke="url(#gg)" stroke-width="1.4"/>' +
        '<text x="34" y="46" font-family="Noto Serif KR,serif" font-size="11" fill="' + G + '" opacity=".8">z</text>' +
        '<text x="42" y="36" font-family="Noto Serif KR,serif" font-size="8" fill="' + G + '" opacity=".6">z</text>' + star(96, 92, 3));
    },
    zodiac: function () { // 이어진 별자리
      var pts = [[24, 80], [40, 58], [58, 66], [72, 40], [92, 30], [86, 70], [100, 88]];
      var s = glow() + ring(50, .8, .35) + '<polyline points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '" fill="none" stroke="url(#gg)" stroke-width=".9" opacity=".8"/>';
      pts.forEach(function (p, i) { s += star(p[0], p[1], i === 3 ? 7 : 4); });
      return svg(s);
    },
    iching: function () { // 여섯 줄 괘 (지천태)
      var s = glow() + ring(50, .8, .35), lines = [1, 1, 1, 0, 0, 0];
      lines.forEach(function (yang, i) { var y = 88 - i * 12;
        s += yang ? '<rect x="34" y="' + y + '" width="52" height="6" rx="2" fill="url(#gg)"/>' :
          '<rect x="34" y="' + y + '" width="22" height="6" rx="2" fill="url(#gg)"/><rect x="64" y="' + y + '" width="22" height="6" rx="2" fill="url(#gg)"/>'; });
      return svg(s + star(98, 24, 4) + star(22, 30, 3));
    },
    tojeong: function () { // 두루마리와 붉은 도장
      return svg(glow() + '<rect x="30" y="26" width="60" height="70" rx="4" fill="' + INK + '" stroke="url(#gg)" stroke-width="1.4"/>' +
        '<rect x="24" y="20" width="72" height="9" rx="4.5" fill="url(#gg)"/><rect x="24" y="93" width="72" height="9" rx="4.5" fill="url(#gg)"/>' +
        '<text x="60" y="58" text-anchor="middle" font-family="Noto Serif KR,serif" font-size="17" fill="' + G + '">土亭</text>' +
        '<rect x="64" y="66" width="18" height="18" rx="2" fill="#b6443a" opacity=".9"/><text x="73" y="79" text-anchor="middle" font-family="Noto Serif KR,serif" font-size="10" fill="#fff3d6">秘</text>' +
        '<path d="M40 70h18M40 78h18M40 86h12" stroke="url(#gg)" stroke-width="1" opacity=".6"/>' + star(102, 30, 3));
    },
    premium: function () { // 열쇠 구멍이 있는 봉인
      return svg(glow() + ring(36, 2) + ticks(36, 42, 36, .8) +
        '<circle cx="60" cy="54" r="7" fill="url(#gg)"/><path d="M56 58 L52 76 H68 L64 58Z" fill="url(#gg)"/>' + star(92, 24, 5) + star(26, 92, 4));
    }
  };

  /* 첫 화면의 도는 천문 원반: 바깥 12지지, 가운데 10천간, 안쪽 팔괘 */
  function wheel() {
    var s = '<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="wheel">' +
      '<defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e2a8"/><stop offset=".5" stop-color="' + G + '"/><stop offset="1" stop-color="' + G2 + '"/></linearGradient>' +
      '<radialGradient id="wc" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f6dfa6" stop-opacity=".28"/><stop offset=".6" stop-color="#7a5fd0" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>' +
      '<circle cx="200" cy="200" r="198" fill="url(#wc)"/>';
    function tk(r1, r2, n, w, op) {
      var o = '';
      for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; o += '<line x1="' + (200 + Math.cos(a) * r1).toFixed(1) + '" y1="' + (200 + Math.sin(a) * r1).toFixed(1) + '" x2="' + (200 + Math.cos(a) * r2).toFixed(1) + '" y2="' + (200 + Math.sin(a) * r2).toFixed(1) + '" stroke="url(#wg)" stroke-width="' + w + '" opacity="' + op + '"/>'; }
      return o;
    }
    function rg(r, w, op, dash) { return '<circle cx="200" cy="200" r="' + r + '" fill="none" stroke="url(#wg)" stroke-width="' + w + '" opacity="' + op + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
    // 바깥 고리 (천천히 시계 방향)
    s += '<g class="w-outer">' + rg(190, 1.2, .9) + rg(160, .8, .7) + tk(184, 190, 72, .6, .7) + tk(160, 190, 12, 1, .8);
    for (var i = 0; i < 12; i++) {
      var a = (i + .5) / 12 * Math.PI * 2 - Math.PI / 2;
      s += '<text x="' + (200 + Math.cos(a) * 172).toFixed(1) + '" y="' + (207 + Math.sin(a) * 172).toFixed(1) + '" text-anchor="middle" font-family="Noto Serif KR,serif" font-size="19" fill="url(#wg)">' + BR_H[i] + '</text>';
    }
    s += '</g>';
    // 가운데 고리 (반대로)
    s += '<g class="w-mid">' + rg(132, .8, .8, '2 5') + rg(112, 1, .8);
    for (var j = 0; j < 10; j++) {
      var b = j / 10 * Math.PI * 2 - Math.PI / 2;
      s += '<text x="' + (200 + Math.cos(b) * 122).toFixed(1) + '" y="' + (205 + Math.sin(b) * 122).toFixed(1) + '" text-anchor="middle" font-family="Noto Serif KR,serif" font-size="13" fill="url(#wg)" opacity=".9">' + STEM_H[j] + '</text>';
    }
    s += '</g>';
    // 안쪽 팔괘
    s += '<g class="w-inner">' + rg(96, .8, .6);
    var GUA = ['111', '011', '101', '001', '110', '010', '100', '000'];
    for (var k = 0; k < 8; k++) {
      var c = k / 8 * 360;
      s += '<g transform="rotate(' + c + ' 200 200)">';
      for (var l = 0; l < 3; l++) {
        var y = 200 - 84 + l * 6;
        s += GUA[k][l] === '1' ? '<rect x="190" y="' + y + '" width="20" height="3" fill="url(#wg)"/>' :
          '<rect x="190" y="' + y + '" width="8" height="3" fill="url(#wg)"/><rect x="202" y="' + y + '" width="8" height="3" fill="url(#wg)"/>';
      }
      s += '</g>';
    }
    s += '</g>';
    // 가운데 달
    s += '<circle cx="200" cy="200" r="52" fill="#0d1024" stroke="url(#wg)" stroke-width="1.4"/>' +
      '<path d="M214 166a36 36 0 1 0 0 68a28 28 0 1 1 0-68z" fill="url(#wg)"/>' +
      '<circle cx="232" cy="186" r="2" fill="#f7e2a8"/><circle cx="238" cy="212" r="1.4" fill="#f7e2a8"/>';
    return s + '</svg>';
  }

  /* 별이 흐르는 밤하늘 (배경 전체) */
  function sky(canvas) {
    var ctx = canvas.getContext('2d'), stars = [], W, H, dpr, shoot = null, last = 0;
    var reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size() {
      dpr = Math.min(2, global.devicePixelRatio || 1);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(W * H / 2600); stars = [];
      for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + .2, p: Math.random() * 6.28, s: Math.random() * .8 + .2, g: Math.random() < .12 });
    }
    function frame(t) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i], a = reduce ? .7 : .45 + .55 * Math.abs(Math.sin(st.p + t / 1000 * st.s));
        ctx.globalAlpha = a; ctx.fillStyle = st.g ? '#f3d891' : '#dfe4ff';
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.283); ctx.fill();
      }
      if (!reduce) {
        if (!shoot && t - last > 5000 && Math.random() < .01) { shoot = { x: Math.random() * W * .7 + W * .2, y: Math.random() * H * .3, l: 0 }; last = t; }
        if (shoot) {
          shoot.l += 1; var len = 90, k = shoot.l * 7;
          var gx = ctx.createLinearGradient(shoot.x - k, shoot.y + k * .45, shoot.x - k + len, shoot.y + k * .45 - len * .45);
          gx.addColorStop(0, 'rgba(255,240,200,0)'); gx.addColorStop(1, 'rgba(255,240,200,.9)');
          ctx.globalAlpha = 1 - shoot.l / 40; ctx.strokeStyle = gx; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(shoot.x - k, shoot.y + k * .45); ctx.lineTo(shoot.x - k + len, shoot.y + k * .45 - len * .45); ctx.stroke();
          if (shoot.l > 40) shoot = null;
        }
      }
      ctx.globalAlpha = 1;
      if (!reduce) global.requestAnimationFrame(frame);
    }
    size(); global.addEventListener('resize', size);
    global.requestAnimationFrame(frame);
  }

  function mount() {
    var c = document.getElementById('sky'); if (c) sky(c);
    document.querySelectorAll('[data-emblem]').forEach(function (el) { var f = EMBLEM[el.getAttribute('data-emblem')]; if (f) el.innerHTML = f(); });
    document.querySelectorAll('[data-wheel]').forEach(function (el) { el.innerHTML = wheel(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  global.DalbitArt = { EMBLEM: EMBLEM, wheel: wheel, sky: sky, mount: mount };
})(window);

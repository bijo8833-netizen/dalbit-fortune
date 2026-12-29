/* 달빛운세 — 화면 공통 */
(function (global) {
  'use strict';
  var S = global.Saju;
  var WD = ['일','월','화','수','목','금','토'];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]; }); }

  function fillToday() {
    var el = $('#today'); if (!el) return;
    var t = S.todayKST(), p = S.todayPillar(), yp = S.currentYearPillar();
    el.innerHTML = '<span>오늘 <strong>' + t.y + '. ' + t.m + '. ' + t.d + '. (' + WD[t.wd] + ')</strong></span>' +
      '<span>일진 <strong>' + p.hanja + '</strong> ' + p.text + '일</span>' +
      '<span>올해 <strong>' + yp.hanja + '</strong> ' + yp.text + '년 · ' + S.ANIMALS[yp.branch] + '띠 해</span>';
  }

  /* 생년월일 칸: 양력/음력/음력(윤달) 고르기를 자동으로 붙인다 */
  function fillDateSelects(prefix, def) {
    var y = $('#' + prefix + 'y'), m = $('#' + prefix + 'm'), d = $('#' + prefix + 'd'), h = $('#' + prefix + 'h');
    if (!y) return;
    var c = $('#' + prefix + 'c');
    if (!c && global.KoreanLunarCalendar) {
      var lab = document.createElement('label'); lab.setAttribute('for', prefix + 'c');
      lab.innerHTML = '달력<select id="' + prefix + 'c"><option value="s">양력</option><option value="l">음력</option><option value="ll">음력 (윤달)</option></select>';
      y.parentNode.parentNode.insertBefore(lab, y.parentNode);
      c = $('#' + prefix + 'c');
    }
    var now = S.todayKST().y, i, o;
    for (i = now; i >= 1930; i--) { o = new Option(i + '년', i); y.add(o); }
    for (i = 1; i <= 12; i++) m.add(new Option(i + '월', i));
    for (i = 1; i <= 31; i++) d.add(new Option(i + '일', i));
    if (h) {
      h.add(new Option('모름', ''));
      for (i = 0; i < 12; i++) h.add(new Option(S.BRANCHES[i] + '시 (' + S.HOURS[i] + ')', i));
    }
    def = def || {};
    var inp = def.cal && def.cal !== 's' && def.iy ? { y: def.iy, m: def.im, d: def.id } : def;
    y.value = inp.y || 1970; m.value = inp.m || 1; d.value = inp.d || 1;
    if (c && def.cal) c.value = def.cal;
    if (h && def.h !== undefined) h.value = def.h;
  }

  /* 고른 날짜를 읽어 양력으로 돌려준다 (음력이면 한국천문연구원 기준으로 변환) */
  function readDate(prefix) {
    var y = +$('#' + prefix + 'y').value, m = +$('#' + prefix + 'm').value, d = +$('#' + prefix + 'd').value;
    var cEl = $('#' + prefix + 'c'), cal = cEl ? cEl.value : 's', hEl = $('#' + prefix + 'h');
    var h = hEl ? hEl.value : '';
    if (cal === 's') {
      var last = new Date(Date.UTC(y, m, 0)).getUTCDate();
      if (d > last) return { error: m + '월은 ' + last + '일까지 있어요. 날짜를 다시 골라 주세요.' };
      return { y: y, m: m, d: d, h: h, cal: 's' };
    }
    var k = new global.KoreanLunarCalendar();
    if (!k.setLunarDate(y, m, d, cal === 'll')) {
      return { error: cal === 'll' ? y + '년에는 음력 ' + m + '월 윤달이 없어요. 평달(음력)로 골라 주세요.' : '음력 ' + y + '년 ' + m + '월에는 ' + d + '일이 없어요. 날짜를 다시 골라 주세요.' };
    }
    var sol = k.getSolarCalendar();
    return { y: sol.year, m: sol.month, d: sol.day, h: h, cal: cal, iy: y, im: m, id: d,
      note: '음력' + (cal === 'll' ? '(윤달)' : '') + ' ' + y + '년 ' + m + '월 ' + d + '일 = 양력 ' + sol.year + '년 ' + sol.month + '월 ' + sol.day + '일' };
  }

  function store(key, val) { try { localStorage.setItem('dalbit.' + key, JSON.stringify(val)); } catch (e) {} }
  function load(key) { try { return JSON.parse(localStorage.getItem('dalbit.' + key) || 'null'); } catch (e) { return null; } }

  function share(btn, toast) {
    btn.addEventListener('click', function () {
      var data = { title: document.title, url: location.href.split('#')[0] };
      if (navigator.share) {
        navigator.share(data).catch(function () {});
        return;
      }
      var done = function () { toast.textContent = '주소를 복사했어요. 카톡이나 문자에 붙여 넣으세요.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(data.url).then(done, function () { toast.textContent = data.url; });
      else toast.textContent = data.url;
    });
  }

  function stars(n) { var s = ''; for (var i = 0; i < 5; i++) s += i < n ? '★' : '☆'; return s; }

  document.addEventListener('DOMContentLoaded', function () {
    fillToday();
    var b = $('#shareBtn'); if (b) share(b, $('#shareToast'));
    var fy = $('#year'); if (fy) fy.textContent = S.todayKST().y;
  });

  function pill(level) { var x = global.Texts.SIGNAL[level]; return '<span class="pill ' + x[1] + '">' + x[0] + '</span>'; }

  /* 결과 이미지 카드 (1080×1350) — 사이트에서 저장·공유용 */
  function wrapText(ctx, text, x, y, maxW, lh) {
    var line = '', lines = 0;
    for (var i = 0; i < text.length; i++) {
      var test = line + text[i];
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y + lines * lh); lines++; line = text[i]; }
      else line = test;
    }
    if (line) { ctx.fillText(line, x, y + lines * lh); lines++; }
    return lines;
  }
  function cardImage(o) {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    var x = c.getContext('2d');
    x.fillStyle = '#1d2433'; x.fillRect(0, 0, 1080, 1350);
    var r = global.Saju.rng(o.title);
    x.fillStyle = 'rgba(220,226,240,.6)';
    for (var i = 0; i < 90; i++) x.fillRect(r() * 1080, r() * 1350, r() < .2 ? 3 : 2, r() < .2 ? 3 : 2);
    x.fillStyle = '#eee8d6'; x.beginPath(); x.arc(900, 180, 90, 0, 7); x.fill();
    x.fillStyle = '#1d2433'; x.beginPath(); x.arc(940, 160, 88, 0, 7); x.fill();
    x.fillStyle = '#93abe8'; x.font = '500 40px "IBM Plex Sans KR", sans-serif'; x.fillText(o.kicker, 90, 170);
    x.fillStyle = '#f2f3f7'; x.font = '84px "Song Myung", serif'; var n = wrapText(x, o.title, 90, 290, 900, 104);
    var y = 290 + n * 104 + 30;
    if (o.rows) {
      x.font = '500 42px "IBM Plex Sans KR", sans-serif';
      o.rows.forEach(function (row) {
        x.fillStyle = '#c4cad8'; x.fillText(row[0], 90, y);
        var col = ['#6fc08c', '#d9ad55', '#ec7b66'][row[1]];
        x.fillStyle = col; x.beginPath(); x.arc(760, y - 14, 14, 0, 7); x.fill();
        x.fillText(global.Texts.SIGNAL[row[1]][0], 790, y); y += 76;
      });
      y += 20;
    }
    x.fillStyle = '#dfe3ec'; x.font = '40px "IBM Plex Sans KR", sans-serif';
    wrapText(x, o.body, 90, y + 20, 900, 62);
    x.fillStyle = '#93abe8'; x.font = '600 40px "IBM Plex Sans KR", sans-serif'; x.fillText('달빛운세', 90, 1260);
    x.fillStyle = '#8a93a8'; x.font = '34px "IBM Plex Sans KR", sans-serif'; x.fillText(location.host || '', 290, 1260);
    return c;
  }
  function saveCard(btn, getOpts, toast) {
    btn.addEventListener('click', function () {
      var c = cardImage(getOpts());
      c.toBlob(function (blob) {
        var file = new File([blob], '달빛운세.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: '달빛운세' }).catch(function () {});
          return;
        }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '달빛운세.png';
        document.body.appendChild(a); a.click(); a.remove();
        if (toast) toast.textContent = '이미지를 저장했어요.';
      });
    });
  }
  function readGender(id) { var el = $(id); return el ? el.value === 'm' : true; }

  global.UI = { $: $, esc: esc, fillDateSelects: fillDateSelects, readDate: readDate, store: store, load: load, stars: stars,
    pill: pill, cardImage: cardImage, saveCard: saveCard, readGender: readGender };
})(window);

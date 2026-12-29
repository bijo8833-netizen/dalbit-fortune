/* 달빛운세 — 운세 결과를 소리 내어 읽어 주기 (브라우저 내장 음성, 무료) */
(function () {
  'use strict';
  /* ▼ 사람 목소리 서버 주소: 클라우드플레어 워커 주소를 따옴표 안에 넣으면 사람 목소리로 읽습니다. 비워 두면 브라우저 목소리. */
  var TTS_URL = '';
  var audio = null, audioUrls = [];
  var synth = window.speechSynthesis;
  var ok = !!(synth && window.SpeechSynthesisUtterance) || !!TTS_URL;
  var lastGesture = 0, voice = null, playing = null;
  function load(k, d) { try { var v = localStorage.getItem('dalbit.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem('dalbit.' + k, JSON.stringify(v)); } catch (e) {} }
  var auto = load('autoSpeak', true), slow = load('slowSpeak', false);

  ['pointerdown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { lastGesture = Date.now(); }, true); });

  /* 여성·자연스러운 목소리 우선: 엣지의 '자연스러운' 음성 > 아이폰 프리미엄/향상된 유나 > 기타 여성 > 구글 */
  var FEMALE = /SunHi|Sun-Hi|JiMin|SeoHyeon|SoonBok|YuJin|Yuna|유나|Heami|선희|지민|서현|순복|유진|Female|여성/i;
  var MALE = /InJoon|BongJin|GookMin|Hyunsu|인준|봉진|국민|현수|Male/i;
  function score(v) {
    var n = v.name, sc = 0;
    if (/Natural|Online/i.test(n)) sc += 50;          // 엣지 자연 음성 (가장 사람 같음)
    if (/Premium|Enhanced|프리미엄|향상/i.test(n)) sc += 40; // 아이폰·맥 고급 음성
    if (/SoonBok|순복|SunHi|선희/i.test(n)) sc += 15;   // 차분한 성인 여성
    if (FEMALE.test(n)) sc += 20;
    if (MALE.test(n)) sc -= 60;
    if (/Google/i.test(n)) sc += 5;
    if (v.localService === false) sc += 3;
    return sc;
  }
  var voices = [];
  function isNatural(v) { return !!v && /Natural|Online|Premium|Enhanced|프리미엄|향상/i.test(v.name); }
  function tip(el) { if (!el) return; el.hidden = !!TTS_URL || !ok || !voices.length || isNatural(voice); }
  function pickVoice() {
    if (!ok) return;
    voices = synth.getVoices().filter(function (v) { return /^ko/i.test(v.lang); })
      .sort(function (a, b) { return score(b) - score(a); });
    var savedName = load('voiceName', '');
    voice = voices.filter(function (v) { return v.name === savedName; })[0] || voices[0] || null;
    document.querySelectorAll('.sp-voice').forEach(fillSelect);
    document.querySelectorAll('.sp-tip').forEach(tip);
  }
  function label(v) {
    var n = v.name.replace(/Microsoft |Google |\(Natural\)|Online|- Korean \(Korea\)|Korean|\(Korea\)/g, '').trim();
    return (n || v.name) + (/Natural|Online|Premium|Enhanced|프리미엄|향상/i.test(v.name) ? ' · 자연스러운 목소리' : '');
  }
  function fillSelect(sel) {
    sel.innerHTML = voices.map(function (v, i) { return '<option value="' + i + '"' + (v === voice ? ' selected' : '') + '>' + label(v) + '</option>'; }).join('');
    sel.parentNode.hidden = !!TTS_URL || voices.length < 2;
  }
  if (synth && window.SpeechSynthesisUtterance) { pickVoice(); if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice); else synth.onvoiceschanged = pickVoice; }

  /* 읽을 글 만들기: 버튼·그림·한자 도장 등은 빼고 */
  function textOf(root) {
    var c = root.cloneNode(true);
    c.querySelectorAll('.upsell,.locked,.speak-bar,button,svg,canvas,.seal-big,.hours,.save-row,[aria-hidden="true"],small,script,style,.tflip').forEach(function (x) { x.remove(); });
    c.querySelectorAll('span,b').forEach(function (x) { x.insertAdjacentText('beforeend', ' '); });
    c.querySelectorAll('h2,h3,p,li,div,article,section').forEach(function (x) { x.insertAdjacentText('beforeend', '. '); });
    var t = (c.textContent || '')
      .replace(/[★☆✓✕→]/g, ' ')
      .replace(/(\d+)[.\s]*\/\s*100점/g, '$1점, 100점 만점')
      .replace(/\([\u4e00-\u9fff]+\)/g, '')
      .replace(/(\d+)\s*\/\s*100/g, '$1점')
      .replace(/\s*·\s*/g, ', ')
      .replace(/[‘’“”]/g, '')
      .replace(/\s+/g, ' ')
      .replace(/(\.\s*){2,}/g, '. ')
      .replace(/\s+\./g, '.')
      .trim();
    return t;
  }
  /* 긴 글은 문장 단위로 나눠 차례로 읽기 (일부 브라우저가 긴 문장을 중간에 끊는 문제 방지) */
  function chunks(t) {
    var parts = t.replace(/([.!?])\s+/g, '$1\n').split('\n'), out = [], cur = '';
    parts.forEach(function (p) { if ((cur + ' ' + p).length > 160) { if (cur) out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p; });
    if (cur) out.push(cur);
    return out;
  }
  function stop() { if (!ok) return; playing = null; if (synth) synth.cancel(); if (audio) { try { audio.pause(); } catch (e) {} } audioUrls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} }); audioUrls = []; document.querySelectorAll('.speak-btn').forEach(function (b) { setBtn(b, false); }); }
  function speak(root, btn) {
    if (!ok) return;
    stop();
    var list = chunks(textOf(root)), token = {};
    playing = token; setBtn(btn, true);
    if (TTS_URL) return human(list, 0, btn, token);
    browser(list, 0, btn, token);
  }
  /* 사람 목소리: 서버에서 문장별 MP3를 받아 차례로 재생 (다음 문장은 미리 받아 둠) */
  function fetchVoice(t) {
    return fetch(TTS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: t }) })
      .then(function (r) { if (!r.ok) throw new Error('tts ' + r.status); return r.blob(); })
      .then(function (b) { var u = URL.createObjectURL(b); audioUrls.push(u); return u; });
  }
  function human(list, start, btn, token) {
    if (!audio) audio = new Audio();
    var pending = {};
    function get(i) { if (i < list.length && !pending[i]) { pending[i] = fetchVoice(list[i]); pending[i].catch(function () {}); } return pending[i]; }
    (function next(i) {
      if (playing !== token) return;
      if (i >= list.length) { playing = null; setBtn(btn, false); return; }
      get(i).then(function (u) {
        if (playing !== token) return;
        get(i + 1);
        audio.src = u; audio.playbackRate = slow ? 0.85 : 1;
        audio.onended = function () { next(i + 1); };
        return audio.play();
      }).catch(function () {
        if (playing !== token) return;
        if (synth && window.SpeechSynthesisUtterance) browser(list, i, btn, token); /* 서버가 안 되면 브라우저 목소리로 이어 읽기 */
        else { playing = null; setBtn(btn, false); }
      });
    })(start);
  }
  function browser(list, start, btn, token) {
    (function next(i) {
      if (playing !== token) return;
      if (i >= list.length) { playing = null; setBtn(btn, false); return; }
      var u = new SpeechSynthesisUtterance(list[i]);
      u.lang = 'ko-KR'; try { if (voice) u.voice = voice; } catch (e) {}
      var nat = isNatural(voice); u.rate = slow ? 0.82 : (nat ? 0.95 : 0.9); u.pitch = 1; // 자연 음성은 원래 높낮이 그대로
      u.onend = function () { next(i + 1); };
      u.onerror = function () { if (playing === token) { playing = null; setBtn(btn, false); } };
      synth.speak(u);
    })(start);
  }
  function setBtn(b, on) { if (!b) return; b.setAttribute('aria-pressed', on); b.innerHTML = on ? '<span aria-hidden="true">■</span> 읽기 멈추기' : '<span aria-hidden="true">▶</span> 소리로 듣기'; }

  function bar(target) {
    var d = document.createElement('div');
    d.className = 'speak-bar';
    if (!ok) { d.innerHTML = '<span class="hint">이 브라우저는 소리 읽기를 지원하지 않아요. 크롬·사파리·삼성 인터넷에서 열어 보세요.</span>'; return d; }
    d.innerHTML = '<button type="button" class="speak-btn" aria-pressed="false"></button>' +
      '<label class="speak-opt"><input type="checkbox" class="sp-slow"' + (slow ? ' checked' : '') + '> 천천히</label>' +
      '<label class="speak-opt" hidden>목소리 <select class="sp-voice"></select></label>' +
      '<label class="speak-opt"><input type="checkbox" class="sp-auto"' + (auto ? ' checked' : '') + '> 결과 나오면 바로 읽기</label>' +
      '<p class="sp-tip" hidden>지금 쓰시는 브라우저에는 기계 목소리만 들어 있어요. <b>마이크로소프트 엣지(Edge)</b>로 이 페이지를 열면 사람처럼 자연스러운 <b>선희</b> 목소리로 읽어 드려요. 아이폰은 설정 → 손쉬운 사용 → 읽기 및 말하기 → 음성에서 한국어 \'유나(향상됨)\'를 받아 두시면 됩니다.</p>';
    var b = d.querySelector('.speak-btn'); setBtn(b, false); tip(d.querySelector('.sp-tip'));
    b.addEventListener('click', function () { if (b.getAttribute('aria-pressed') === 'true') stop(); else speak(target, b); });
    d.querySelector('.sp-slow').addEventListener('change', function (e) { slow = e.target.checked; save('slowSpeak', slow); document.querySelectorAll('.sp-slow').forEach(function (x) { x.checked = slow; }); });
    var vs = d.querySelector('.sp-voice'); fillSelect(vs);
    vs.addEventListener('change', function () { voice = voices[+vs.value] || voice; save('voiceName', voice ? voice.name : ''); document.querySelectorAll('.sp-voice').forEach(fillSelect); document.querySelectorAll('.sp-tip').forEach(tip); stop(); });
    d.querySelector('.sp-auto').addEventListener('change', function (e) { auto = e.target.checked; save('autoSpeak', auto); document.querySelectorAll('.sp-auto').forEach(function (x) { x.checked = auto; }); });
    return d;
  }

  /* 결과 칸(#out)에 결과가 그려질 때마다 듣기 막대를 붙이고, 방금 버튼을 눌렀다면 바로 읽기 */
  function watch(out) {
    var mo = new MutationObserver(function () {
      if (!out.querySelector('.panel') || out.querySelector('.speak-bar')) return;
      stop();
      var b = bar(out);
      out.insertBefore(b, out.firstChild);
      if (ok && auto && Date.now() - lastGesture < 4000) speak(out, b.querySelector('.speak-btn'));
    });
    mo.observe(out, { childList: true });
    if (out.querySelector('.panel')) { out.insertBefore(bar(out), out.firstChild); }
  }

  /* 결과 칸이 없는 페이지(띠별·별자리)는 카드마다 듣기 버튼 */
  function perPanel() {
    document.querySelectorAll('.tti-card, #zout .panel').forEach(function (p) {
      if (p.querySelector('.speak-bar')) return;
      var b = bar(p); p.insertBefore(b, p.firstChild);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var out = document.getElementById('out'); if (out) watch(out);
    setTimeout(perPanel, 0);
  });
  window.addEventListener('pagehide', stop);
  window.DalbitSpeak = { stop: stop };
})();

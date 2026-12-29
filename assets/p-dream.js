/* 꿈해몽 사전 — 검색(두 단어 함께), 분류별, 가나다순, 관심사별, 인기 꿈 */
(function () {
  var U = UI, D = window.DREAM2 || [];
  var GL = [['길몽', 'good'], ['보통', 'mid'], ['주의', 'bad']];
  var INT = { '재물': '재물·복권', '태몽': '태몽', '건강': '건강', '관계': '인간관계·연애', '일': '일·시험·취업', '다툼': '다툼·소송' };
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  var CHO_TAB = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  var POPULAR = ['돼지', '똥', '뱀', '이빨', '용', '불', '돈', '물고기', '죽음', '피', '임신', '호랑이'];
  var state = { q: '', cat: '', sub: '', cho: '', tag: '', good: false };
  function cho(s) { var c = s.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171) return ''; var x = CHO[Math.floor(c / 588)]; return { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' }[x] || x; }
  function $(s) { return document.querySelector(s); }
  var CATS = {}; D.forEach(function (d) { (CATS[d.c] = CATS[d.c] || {})[d.sub] = 1; });
  var KEYS = {}; D.forEach(function (d) { KEYS[d.k] = (KEYS[d.k] || 0) + 1; });

  // 화면 틀
  $('#popular').innerHTML = POPULAR.filter(function (k) { return KEYS[k]; }).map(function (k, i) { return '<button type="button" data-k="' + k + '"><b>' + (i + 1) + '</b> ' + k + ' 꿈</button>'; }).join('');
  $('#catGrid').innerHTML = Object.keys(CATS).map(function (c) { return '<button type="button" data-cat="' + c + '">' + c + '<small>' + Object.keys(CATS[c]).length + '개 분류</small></button>'; }).join('');
  $('#choRow').innerHTML = CHO_TAB.map(function (c) { return '<button type="button" data-cho="' + c + '">' + c + '</button>'; }).join('');
  $('#tagRow').innerHTML = Object.keys(INT).map(function (t) { return '<button type="button" data-tag="' + t + '">' + INT[t] + '</button>'; }).join('');

  function chips(el, list, attr, on) { el.innerHTML = list.map(function (v) { return '<button type="button" data-' + attr + '="' + v + '" aria-pressed="' + (v === on) + '">' + v + '</button>'; }).join(''); el.hidden = !list.length; }

  function match(d) {
    if (state.good && d.g !== 0) return false;
    if (state.cat && d.c !== state.cat) return false;
    if (state.sub && d.sub !== state.sub) return false;
    if (state.cho && cho(d.k) !== state.cho) return false;
    if (state.tag && d.t.indexOf(state.tag) < 0) return false;
    if (state.q) {
      var words = state.q.replace(/꿈|해몽|풀이/g, ' ').split(/\s+/).filter(Boolean);
      var hay = d.k + ' ' + d.s + ' ' + d.x;
      for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return false;
    }
    return true;
  }
  function show() {
    // 아래 단계 고르기
    chips($('#subRow'), state.cat ? Object.keys(CATS[state.cat]) : [], 'sub', state.sub);
    var keyList = state.cho ? Object.keys(KEYS).filter(function (k) { return cho(k) === state.cho; }).sort() : [];
    chips($('#keyRow'), keyList, 'k', state.q);
    document.querySelectorAll('[data-cat]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cat') === state.cat); });
    document.querySelectorAll('[data-cho]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cho') === state.cho); });
    document.querySelectorAll('[data-tag]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tag') === state.tag); });
    var list = D.filter(match);
    var what = [state.q && '‘' + state.q + '’', state.cat, state.sub, state.cho && state.cho + '으로 시작', state.tag && INT[state.tag], state.good && '길몽만'].filter(Boolean).join(' · ');
    $('#dcount').textContent = (what ? what + ' — ' : '전체 — ') + list.length + '개의 꿈풀이';
    $('#dlist').innerHTML = list.length ? list.slice(0, 120).map(function (d) {
      return '<article id="' + encodeURIComponent(d.s) + '"><h3>' + d.s + ' <span class="pill ' + GL[d.g][1] + '">' + GL[d.g][0] + '</span></h3>' +
        '<p>' + d.x + '</p><p class="dtags">' + d.t.map(function (t) { return '<span>' + INT[t] + '</span>'; }).join('') +
        '<button type="button" class="more-k" data-k="' + d.k + '">‘' + d.k + '’ 꿈 모두 보기</button></p></article>';
    }).join('') : '<article><p>찾는 꿈이 아직 없어요. 꿈에 나온 핵심 한 단어(예: 돼지, 이빨, 물)로 찾아보시거나, 위의 분류에서 골라 보세요.</p></article>';
  }
  function reset(keep) { var q = state.q; state = { q: '', cat: '', sub: '', cho: '', tag: '', good: state.good }; if (keep) state.q = q; }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !b.closest('#dreamApp')) return;
    if (b.hasAttribute('data-k')) { reset(); state.q = b.getAttribute('data-k'); $('#dq').value = state.q; show(); $('#dcount').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (b.hasAttribute('data-cat')) { var c = b.getAttribute('data-cat'); reset(); state.cat = state.cat === c ? '' : c; if (state.cat) state.cat = c; $('#dq').value = ''; show(); return; }
    if (b.hasAttribute('data-sub')) { var sb = b.getAttribute('data-sub'); state.sub = state.sub === sb ? '' : sb; show(); return; }
    if (b.hasAttribute('data-cho')) { var ch = b.getAttribute('data-cho'); var was = state.cho; reset(); state.cho = was === ch ? '' : ch; $('#dq').value = ''; show(); return; }
    if (b.hasAttribute('data-tag')) { var t = b.getAttribute('data-tag'); state.tag = state.tag === t ? '' : t; show(); return; }
    if (b.hasAttribute('data-tab')) {
      reset(); $('#dq').value = ''; show();
      document.querySelectorAll('[data-tab]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      document.querySelectorAll('.dtab').forEach(function (p) { p.hidden = p.id !== b.getAttribute('data-tab'); });
    }
  });
  $('#dgood').addEventListener('change', function (e) { state.good = e.target.checked; show(); });
  $('#ds').addEventListener('submit', function (e) { e.preventDefault(); reset(); state.q = $('#dq').value.trim(); show(); });
  $('#dq').addEventListener('input', function (e) { state.q = e.target.value.trim(); state.cat = state.sub = state.cho = ''; show(); });
  if (location.hash.length > 1) { try { var h = decodeURIComponent(location.hash.slice(1)); state.q = h.replace(/꿈$/, ''); $('#dq').value = state.q; } catch (er) {} }
  show();
})();

/* 프리미엄 상품 페이지: 상품마다 구성·예시(흐림)·주문서 */
(function () {
  var P = PRODUCTS, U = UI, el = document.getElementById('plist');
  el.innerHTML = P.list.map(function (p) {
    var needTwo = p.id === 'love', isTarot = p.id === 'tarot';
    return '<section class="panel" id="' + p.id + '" style="scroll-margin-top:80px">' +
      (p.best ? '<p class="kicker">가장 많이 찾는 리포트</p>' : '<p class="kicker">PREMIUM</p>') +
      '<div style="display:grid;grid-template-columns:110px 1fr;gap:18px;align-items:start"><span class="em" data-emblem="' + p.em + '" style="width:110px;height:110px;display:block"></span>' +
      '<div style="min-width:0"><h2>' + p.name + '</h2><p>' + p.hook + '</p>' +
      '<span class="price"><s>' + P.won(p.price) + '</s><b>' + P.won(p.sale) + '</b><span class="off">오픈 특가 ' + P.off(p) + '%</span></span></div></div>' +
      '<h3>리포트에 담기는 내용</h3><ul class="todo">' + p.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<h3>미리 보기</h3>' + P.locked(p).replace(/<a class="btn"[^>]*>[^<]*<\/a>/, '') +
      '<form class="form" data-order="' + p.id + '" novalidate style="margin-top:18px">' +
      (isTarot ? '<label for="q-' + p.id + '">고민을 한 문장으로 적어 주세요<input id="q-' + p.id + '" type="text" maxlength="60" placeholder="예: 지금 회사를 옮겨도 될까요?"></label>' :
        '<label for="n-' + p.id + '">이름 (리포트에 표시)<input id="n-' + p.id + '" type="text" maxlength="10" placeholder="예: 홍길동"></label>' +
        '<div class="row"><label for="' + p.id + 'y">태어난 해 (양력)<select id="' + p.id + 'y"></select></label><label for="' + p.id + 'm">월<select id="' + p.id + 'm"></select></label><label for="' + p.id + 'd">일<select id="' + p.id + 'd"></select></label></div>' +
        '<div class="row"><label for="' + p.id + 'h">태어난 시간<select id="' + p.id + 'h"></select></label><label for="g-' + p.id + '">성별<select id="g-' + p.id + '"><option value="m">남자</option><option value="f">여자</option></select></label></div>' +
        (needTwo ? '<p class="kicker" style="margin:6px 0 0">상대방</p><div class="row"><label for="' + p.id + '2y">태어난 해<select id="' + p.id + '2y"></select></label><label for="' + p.id + '2m">월<select id="' + p.id + '2m"></select></label><label for="' + p.id + '2d">일<select id="' + p.id + '2d"></select></label></div>' : '')) +
      '<label class="check" for="agree-' + p.id + '"><input type="checkbox" id="agree-' + p.id + '"> 리포트를 연 뒤에는 환불이 제한되는 것을 확인했어요 (만 14세 이상)</label>' +
      '<p class="hint" id="err-' + p.id + '" role="alert"></p>' +
      '<button class="btn" type="submit">' + P.won(p.sale) + ' 결제하고 리포트 받기</button></form></section>';
  }).join('');
  DalbitArt.mount();
  var saved = U.load('birth');
  P.list.forEach(function (p) {
    if (p.id === 'tarot') return;
    U.fillDateSelects(p.id, saved || { y: 1970, m: 1, d: 1 });
    if (p.id === 'love') U.fillDateSelects(p.id + '2', { y: 1972, m: 1, d: 1 });
  });
  el.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-order]'); if (!f) return;
    e.preventDefault();
    var id = f.getAttribute('data-order'), err = document.getElementById('err-' + id);
    if (!document.getElementById('agree-' + id).checked) { err.textContent = '환불 규정에 동의해 주세요.'; return; }
    if (id !== 'tarot') { var b = U.readDate(id); if (b.error) { err.textContent = b.error; return; } }
    err.textContent = '';
    var d = document.getElementById('payDlg');
    document.getElementById('payMsg').textContent = '‘' + P.byId(id).name + '’은 결제 준비를 마치는 대로 열려요. 지금은 결제가 진행되지 않습니다.';
    if (d.showModal) d.showModal(); else err.textContent = '결제 준비 중이에요. 곧 열립니다.';
  });
  if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView(); }, 50); }
})();

/* 달빛운세 — 프리미엄 상품 목록과 결과 아래 권유 상자 */
(function (global) {
  'use strict';
  /* ▼ 유료 판매 스위치: 결제를 연결한 뒤 true 로 바꾸면 프리미엄 메뉴·가격·사업자 정보가 다시 보입니다. */
  var SALES_OPEN = false;
  if (SALES_OPEN) document.documentElement.classList.add('sales-open');
  else if (document.body && document.body.getAttribute('data-page') === 'premium') location.replace('./');
  var P = [
    { id: 'newyear', em: 'newyear', name: '2027 신년운세 프리미엄', hook: '2027년, 내 돈과 인연은 몇 월에 움직일까?', price: 9900, sale: 6900, best: true,
      items: ['한 해를 꿰뚫는 핵심 키워드 3개', '1월~12월 달별 운세와 움직일 때·멈출 때', '재물·직장·애정·건강 깊이 풀이', '대운과 올해가 겹칠 때 생기는 흐름', '나만의 개운 습관과 행운 달력'],
      teaser: ['2027년 정미년의 붉은 불기운은 당신의 일간과 만나 상반기에 한 번, 하반기에 한 번 큰 문을 엽니다.', '특히 음력 4월 전후로 들어오는 제안은 그냥 흘려보내지 마세요. 이 시기의 선택이 연말의 결과를 바꿉니다.', '재물운은 3월과 9월에 가장 크게 출렁이며, 이때 지켜야 할 한 가지 원칙이 있습니다.', '애정운에서는 오래 알고 지낸 사람과의 관계가 새로운 국면을 맞이할 수 있어요.'],
      pages: ['newyear', 'today', 'tti', 'zodiac'] },
    { id: 'life', em: 'saju', name: '평생 사주 종합 리포트', hook: '나는 왜 늘 같은 자리에서 넘어질까? 타고난 설계도를 열어 보세요.', price: 19900, sale: 14900,
      items: ['타고난 성격과 숨은 재능', '돈이 들어오는 길과 새는 길', '나에게 맞는 일과 직업', '10년마다 바뀌는 대운 전체 흐름', '인생의 전성기와 조심할 시기'],
      teaser: ['당신의 사주에는 겉으로 보이는 모습과 전혀 다른 기운이 하나 숨어 있습니다.', '재물은 젊은 시절보다 중년 이후 쌓이는 구조이며, 그 계기는 사람에게서 옵니다.', '다음 대운이 바뀌는 해에는 직업이나 사는 곳에 변화가 생기기 쉽습니다.', '평생을 통틀어 가장 크게 운이 열리는 시기는 …'],
      pages: ['saju', 'face', 'palm', 'today'] },
    { id: 'love', em: 'gunghap', name: '궁합 상세 리포트', hook: '그 사람과 나, 끝까지 갈 수 있을까?', price: 9900, sale: 6900,
      items: ['두 사람의 끌림과 부딪힘의 이유', '연애·결혼·동업 궁합 따로 보기', '싸웠을 때 화해하는 법', '함께하면 좋은 해와 조심할 해', '서로에게 꼭 해 줘야 할 말'],
      teaser: ['두 사람은 처음 만났을 때보다 함께 시간을 보낼수록 더 깊이 맞물리는 궁합입니다.', '다만 한 사람이 서운함을 말로 하지 않고 쌓아 두는 패턴이 반복될 수 있어요.', '두 사람에게 특히 좋은 해는 …', '결혼을 생각한다면 꼭 맞춰야 할 생활 습관이 하나 있습니다.'],
      pages: ['gunghap'] },
    { id: 'tarot', em: 'tarot', name: '타로 심층 풀이', hook: '카드가 아직 하지 않은 말이 있어요.', price: 2900, sale: 1900,
      items: ['뽑은 카드의 숨은 의미 깊이 읽기', '내 질문에 맞춘 구체적인 답', '앞으로 2주 안에 일어날 흐름', '지금 당장 해야 할 행동 한 가지'],
      teaser: ['세 장의 카드가 한 방향을 가리키고 있습니다. 특히 가운데 카드는 …', '당신이 아직 말하지 않은 진짜 고민을 카드는 이미 알고 있어요.', '2주 안에 작은 신호가 하나 올 거예요. 그 신호를 알아보는 방법은 …'],
      pages: ['tarot', 'dream'] }
  ];
  function won(n) { return n.toLocaleString('ko-KR') + '원'; }
  function off(p) { return Math.round((1 - p.sale / p.price) * 100); }
  function byId(id) { return P.filter(function (p) { return p.id === id; })[0]; }
  function card(p) {
    return '<a class="prod" href="premium.html#' + p.id + '">' + (p.best ? '<span class="best">가장 많이 찾는</span>' : '') +
      '<span class="em" data-emblem="' + p.em + '"></span><span style="min-width:0"><h3>' + p.name + '</h3><p>' + p.hook + '</p>' +
      '<span class="price"><s>' + won(p.price) + '</s><b>' + won(p.sale) + '</b><span class="off">오픈 특가 ' + off(p) + '%</span></span></span></a>';
  }
  var LOCK = '<svg class="lock-ic" viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="21" width="28" height="21" rx="4" fill="none" stroke="#e3c27a" stroke-width="2.4"/><path d="M16 21v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#e3c27a" stroke-width="2.4"/><circle cx="24" cy="31" r="3" fill="#e3c27a"/><path d="M24 33v4" stroke="#e3c27a" stroke-width="2.4"/></svg>';
  function locked(p) {
    return '<div class="locked"><div class="blur">' + p.teaser.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '</div>' +
      '<div class="veil">' + LOCK + '<b>여기서부터는 프리미엄 리포트에서 열려요</b><small style="color:var(--soft);font-size:12.5px">흐린 글은 리포트 예시예요. 내 리포트는 내 사주로 새로 쓰여요.</small><a class="btn" href="premium.html#' + p.id + '">' + won(p.sale) + '에 전체 보기</a></div></div>';
  }

  /* 무료 결과가 나오면 그 아래에 어울리는 프리미엄 상품을 붙인다 */
  function upsell() {
    var out = document.getElementById('out'), page = document.body.getAttribute('data-page');
    if (!out || !SALES_OPEN) return;
    var p = P.filter(function (x) { return x.pages.indexOf(page) >= 0; })[0];
    if (!p) return;
    function add() {
      if (!out.querySelector('.panel:not(.upsell)') || out.querySelector('.upsell')) return;
      var s = document.createElement('section');
      s.className = 'panel upsell';
      s.innerHTML = '<p class="kicker">여기까지는 무료 풀이예요</p><h2>' + p.hook + '</h2>' +
        '<p>무료 풀이는 큰 흐름만 보여 드려요. <b>' + p.name + '</b>에서는 생년월일시로 계산한 사주를 바탕으로 AI가 오직 당신만을 위한 리포트를 새로 써 드립니다.</p>' +
        locked(p) +
        '<div class="row2"><span class="price"><s>' + won(p.price) + '</s><b>' + won(p.sale) + '</b><span class="off">오픈 특가 ' + off(p) + '%</span></span>' +
        '<a class="btn" href="premium.html#' + p.id + '">리포트 자세히 보기</a></div>';
      out.appendChild(s);
    }
    new MutationObserver(add).observe(out, { childList: true });
    add();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', upsell); else upsell();

  /* 고객 문의: 1:1 오픈채팅, 무료 운영 중에도 표시 */
  function addCustomerContact() {
    var footer = document.querySelector('footer .wrap') || document.querySelector('footer');
    if (!footer || footer.querySelector('.customer-contact')) return;
    var box = document.createElement('div');
    box.className = 'customer-contact';
    box.style.cssText = 'margin:16px 0;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px';
    var link = document.createElement('a');
    link.href = 'https://open.kakao.com/o/sKDhrD3i';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = '카카오톡 1:1 고객 문의';
    link.style.cssText = 'display:inline-block;padding:12px 20px;border-radius:9px;background:#FEE500;color:#191919;font-weight:700;font-size:15px;text-decoration:none;line-height:1.5';
    var note = document.createElement('span');
    note.textContent = '결제·환불·서비스 이용 문의 (개인 사주 상담 제외)';
    note.style.cssText = 'font-size:13px;line-height:1.6';
    box.appendChild(link);
    box.appendChild(note);
    var nav = footer.querySelector('nav');
    if (nav) nav.insertAdjacentElement('afterend', box); else footer.appendChild(box);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addCustomerContact);
  else addCustomerContact();

  global.PRODUCTS = { open: SALES_OPEN, list: P, byId: byId, card: card, locked: locked, won: won, off: off, LOCK: LOCK };
})(window);

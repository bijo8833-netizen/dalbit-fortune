/* 첫 화면: 프리미엄 상품 카드 */
(function () {
  var el = document.getElementById('prods'); if (!el || !window.PRODUCTS) return;
  el.innerHTML = PRODUCTS.list.map(PRODUCTS.card).join('');
  if (window.DalbitArt) DalbitArt.mount();
})();

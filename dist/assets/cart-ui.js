(function () {
  const cartCount = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('haatly-cart') || '{}');
      return Object.values(cart).reduce((total, quantity) => total + (Number(quantity) || 0), 0);
    } catch {
      return 0;
    }
  };

  function update() {
    const badge = document.querySelector('#cartcount');
    if (!badge) return;
    const count = cartCount();
    badge.textContent = count;
    badge.setAttribute('aria-label', `${count} ${count === 1 ? 'item' : 'items'} in bag`);
  }

  function flashAdd(source) {
    [source, document.querySelector('#cartnav'), document.querySelector('#cartcount')].forEach((element, index) => {
      if (!element) return;
      const className = index === 1 ? 'bag-bump' : index === 2 ? 'count-pop' : 'add-confirm';
      element.classList.remove(className);
      void element.offsetWidth;
      element.classList.add(className);
      window.setTimeout(() => element.classList.remove(className), 650);
    });
  }

  window.haatlyCartUI = { update, flashAdd };
  window.addEventListener('storage', event => {
    if (event.key === 'haatly-cart') update();
  });
  document.addEventListener('DOMContentLoaded', update);
})();

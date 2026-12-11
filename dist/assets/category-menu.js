(() => {
  const button = document.querySelector('#catmenu');
  const menu = document.querySelector('#category-dropdown');
  if (!button || !menu) return;

  const categories = [
    { key: 'electronics', name: 'Tech & electronics', sub: [['phones', 'Phones & smartphones'], ['audio', 'Audio'], ['wearables', 'Wearables'], ['power', 'Charging & power'], ['accessories', 'Accessories']] },
    { key: 'fashion', name: 'Style & beauty', sub: [['traditional', 'Traditional wear'], ['bags', 'Bags'], ['footwear', 'Footwear'], ['beauty', 'Beauty & accessories'], ['watches', 'Watches']] },
    { key: 'home', name: 'Home & living', sub: [['lighting', 'Lighting & decor'], ['kitchen', 'Kitchen'], ['storage', 'Storage'], ['bedding', 'Bedding'], ['textiles', 'Textiles & rugs']] },
    { key: 'grocery', name: 'Everyday essentials', sub: [['pantry', 'Spices & pantry'], ['tea', 'Tea & beverages'], ['sweets', 'Honey & sweets'], ['snacks', 'Snacks & treats'], ['bundles', 'Gift boxes & bundles']] },
    { key: 'sports', name: 'Sports & outdoors', sub: [['team', 'Team sports'], ['training', 'Fitness training'], ['yoga', 'Yoga & mobility'], ['running', 'Running'], ['outdoors', 'Outdoor gear']] },
    { key: 'kids', name: 'Kids & play', sub: [['toys', 'Toys & games'], ['books', 'Books & creativity'], ['school', 'School & lunch'], ['baby', 'Baby & nursery'], ['active', 'Ride-on & active play']] }
  ];

  const href = (cat, sub) => `browse.html?cat=${encodeURIComponent(cat)}${sub ? `&sub=${encodeURIComponent(sub)}` : ''}`;
  menu.setAttribute('aria-label', 'All product categories');
  menu.innerHTML = '<a class="category-all" href="browse.html?view=products">All products</a>' + categories.map(category =>
    `<section class="category-group"><a class="category-group-title" href="${href(category.key)}">${category.name}</a><div class="category-group-items">${category.sub.map(([key, name]) => `<a href="${href(category.key, key)}">${name}</a>`).join('')}</div></section>`
  ).join('');

  if (typeof button.onclick !== 'function') {
    button.addEventListener('click', event => {
      event.stopPropagation();
      const opening = menu.hidden;
      menu.hidden = !opening;
      button.setAttribute('aria-expanded', String(opening));
    });
  }

  document.addEventListener('click', event => {
    if (!event.target.closest('.nav-categories')) {
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      button.focus();
    }
  });
})();

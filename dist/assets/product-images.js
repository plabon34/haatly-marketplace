window.haatlyAssignProductPhotos = function (products) {
  for (const product of products) {
    product.img = 'assets/photos/' + product.id + '.jpg?v=2';
  }
  window.haatlyProducts = products;
};

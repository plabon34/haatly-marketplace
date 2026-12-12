(() => {
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const categoryKeys = {
    'Tech & electronics': 'electronics',
    'Style & beauty': 'fashion',
    'Home & living': 'home',
    'Everyday essentials': 'grocery',
    'Sports & outdoors': 'sports',
    'Kids & play': 'kids'
  };

  window.haatlySellerProductsReady = (async () => {
    const client = window.haatlySupabase;
    if (!client) return [];
    const { data: rows, error } = await client.from('seller_products')
      .select('id,seller_id,title,category,description,price,stock_quantity,image_url')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });
    if (error) {
      console.info('Haatly seller catalog is not available yet.', error.message);
      return [];
    }
    if (!rows?.length) return [];

    const sellerIds = [...new Set(rows.map(row => row.seller_id))];
    const { data: stores } = await client.from('haatly_public_seller_stores')
      .select('id,store_name,district,category')
      .in('id', sellerIds);
    const storeNames = new Map((stores || []).map(store => [store.id, store.store_name]));
    const imageRoot = new URL(client.supabaseUrl).origin + '/storage/v1/object/public/haatly-seller-product-images/';
    const products = rows.filter(row => String(row.image_url || '').startsWith(imageRoot)).map(row => ({
      id: 'seller-' + row.id,
      sellerProductId: row.id,
      name: escapeHtml(row.title),
      cat: categoryKeys[row.category] || 'home',
      seller: escapeHtml(storeNames.get(row.seller_id) || 'Haatly seller'),
      price: Number(row.price),
      old: Number(row.price),
      rating: 0,
      reviews: 0,
      tag: 'New seller find',
      stock: Number(row.stock_quantity),
      img: row.image_url,
      desc: escapeHtml(row.description || 'A new find from a Haatly seller.')
    }));
    window.haatlySellerProducts = products;
    if (window.haatlyMergeSellerProducts) window.haatlyMergeSellerProducts(products);
    else {
      const catalog = window.haatlyProducts || [];
      const existing = new Set(catalog.map(product => product.id));
      for (const product of products) if (!existing.has(product.id)) catalog.push(product);
      window.haatlyProducts = catalog;
    }
    return products;
  })().catch(error => {
    console.warn('Could not load the Haatly seller catalog.', error.message || error);
    return [];
  });
})();

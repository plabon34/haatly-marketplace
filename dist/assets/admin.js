(() => {
  const client = window.haatlySupabase;
  const $ = selector => document.querySelector(selector);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = value => '৳' + Number(value || 0).toLocaleString('en-BD');
  const date = value => value ? new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium' }).format(new Date(value)) : '—';
  const gate = $('#adminGate'), app = $('#adminApp'), gateMessage = $('#adminGateMessage');
  let user = null, sellers = [], products = [], sales = null, salesError = null, activeView = 'overview', toastTimer;

  function toast(text, error = false) {
    const node = $('#toast'); node.textContent = text; node.classList.toggle('error', error); node.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove('show'), 2800);
  }
  function showGate(text, accessDenied = false) {
    gate.hidden = false; app.hidden = true; gateMessage.textContent = text;
    $('#adminGoogle').hidden = accessDenied; $('#adminRetry').hidden = !accessDenied;
  }
  function setAdminView(view) {
    activeView = view;
    document.querySelectorAll('[data-admin-view]').forEach(button => button.classList.toggle('active', button.dataset.adminView === view));
    const headings = {
      overview: ['Marketplace overview', 'Live seller and product activity from Supabase.'],
      sales: ['Sales dashboard', 'Order volume, gross merchandise value, and payment collection.'],
      'seller-review': ['Seller applications', 'Review store details and approve or decline applications.'],
      'product-review': ['Product review', 'Approve listings to publish them on the customer marketplace.'],
      sellers: ['Seller directory', 'Manage seller status and view each seller’s product counts.']
    };
    $('#adminViewTitle').textContent = headings[view][0]; $('#adminViewSubtitle').textContent = headings[view][1];
    render();
  }
  const sellerById = id => sellers.find(seller => seller.id === id);
  function statusPill(status) {
    const tone = ['approved'].includes(status) ? 'approved' : ['pending', 'pending_review'].includes(status) ? 'pending' : ['rejected', 'suspended'].includes(status) ? 'blocked' : 'draft';
    return '<span class="admin-status ' + tone + '">' + escape(String(status || '').replaceAll('_', ' ')) + '</span>';
  }
  function empty(message) { return '<div class="admin-empty"><span>✓</span><h3>' + escape(message) + '</h3></div>'; }
  function sellersTable(rows, actions = true) {
    if (!rows.length) return empty('No seller applications in this queue.');
    return '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>STORE / OWNER</th><th>CONTACT</th><th>CATEGORY</th><th>AREA</th><th>STATUS</th><th>APPLIED</th>' + (actions ? '<th>ACTION</th>' : '') + '</tr></thead><tbody>' + rows.map(seller => '<tr><td><b>' + escape(seller.store_name) + '</b><small>' + escape(seller.owner_name) + '</small></td><td>' + escape(seller.phone) + '</td><td>' + escape(seller.category) + '</td><td>' + escape(seller.district) + '</td><td>' + statusPill(seller.status) + '</td><td>' + date(seller.created_at) + '</td>' + (actions ? '<td class="admin-actions">' + (seller.status === 'pending' ? '<button class="admin-row-button approve" data-admin-action="seller:approved:' + escape(seller.id) + '">Approve</button><button class="admin-row-button reject" data-admin-action="seller:rejected:' + escape(seller.id) + '">Decline</button>' : seller.status === 'approved' ? '<button class="admin-row-button reject" data-admin-action="seller:suspended:' + escape(seller.id) + '">Suspend</button>' : '<button class="admin-row-button approve" data-admin-action="seller:approved:' + escape(seller.id) + '">Reinstate</button>') + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>';
  }
  function productsTable(rows) {
    if (!rows.length) return empty('No products are waiting for review.');
    return '<div class="admin-table-wrap"><table class="admin-table admin-products"><thead><tr><th>PRODUCT</th><th>SELLER</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th>SUBMITTED</th><th>ACTION</th></tr></thead><tbody>' + rows.map(product => {
      const seller = sellerById(product.seller_id);
      return '<tr><td><div class="admin-product"><img src="' + escape(product.image_url || '') + '" alt=""><span><b>' + escape(product.title) + '</b><small>' + escape(product.category) + '</small></span></div></td><td>' + escape(seller?.store_name || 'Unknown store') + '</td><td>' + money(product.price) + '</td><td>' + Number(product.stock_quantity || 0) + '</td><td>' + statusPill(product.status) + '</td><td>' + date(product.created_at) + '</td><td class="admin-actions">' + (product.status === 'pending_review' ? '<button class="admin-row-button approve" data-admin-action="product:approved:' + escape(product.id) + '">Approve</button><button class="admin-row-button reject" data-admin-action="product:rejected:' + escape(product.id) + '">Decline</button>' : product.status === 'approved' ? '<button class="admin-row-button reject" data-admin-action="product:paused:' + escape(product.id) + '">Unpublish</button>' : '<button class="admin-row-button approve" data-admin-action="product:pending_review:' + escape(product.id) + '">Reopen</button>') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function stat(label, value, note) { return '<article class="admin-stat"><small>' + label + '</small><b>' + value + '</b><span>' + note + '</span></article>'; }
  function renderSales() {
    if (salesError) return '<div class="admin-notice error"><b>Sales data is not ready.</b> ' + escape(salesError) + ' <a href="sales-dashboard-setup.sql" target="_blank" rel="noreferrer">Open sales dashboard SQL setup</a>.</div>';
    if (!sales) return '<div class="admin-notice">Loading sales summary…</div>';
    const daily = sales.daily || [];
    const maxGmv = Math.max(1, ...daily.map(day => Number(day.gmv || 0)));
    const bars = daily.map(day => '<div class="sales-day"><div class="sales-bar" title="' + escape(date(day.day)) + ' · ' + money(day.gmv) + ' · ' + Number(day.orders) + ' orders"><i style="height:' + (Number(day.gmv) ? Math.max(5, Number(day.gmv) / maxGmv * 100) : 3) + '%"></i></div><small>' + new Intl.DateTimeFormat('en-BD', { weekday: 'short' }).format(new Date(day.day + 'T12:00:00')) + '</small></div>').join('');
    const recent = sales.recent_orders || [];
    return '<div class="admin-stats">' +
      stat('ORDERS THIS MONTH', Number(sales.orders_month || 0).toLocaleString('en-BD'), Number(sales.orders_today || 0) + ' placed today') +
      stat('GMV THIS MONTH', money(sales.gmv_month), 'Excludes cancelled orders') +
      stat('PAYMENTS COLLECTED', money(sales.paid_total), 'Marked paid in the order ledger') +
      stat('AVERAGE ORDER VALUE', money(sales.average_order), Number(sales.orders_open || 0) + ' open orders') +
      '</div><div class="sales-panels"><section class="admin-panel sales-chart-panel"><div class="admin-panel-head"><div><h2>GMV · last 7 days</h2><p>' + money(sales.gmv_total) + ' all time · ' + Number(sales.orders_total || 0) + ' orders</p></div><span class="admin-count">BDT</span></div><div class="sales-chart">' + (bars || '<p class="admin-empty">No daily sales to chart yet.</p>') + '</div></section>' +
      '<section class="admin-panel sales-summary-panel"><div class="admin-panel-head"><div><h2>Order snapshot</h2><p>Current order and payment status.</p></div></div><div class="sales-summary-row"><span>Open orders</span><b>' + Number(sales.orders_open || 0).toLocaleString('en-BD') + '</b></div><div class="sales-summary-row"><span>Payments collected</span><b>' + money(sales.paid_total) + '</b></div><div class="sales-summary-row"><span>Cancelled orders</span><b>' + Number(sales.orders_cancelled || 0).toLocaleString('en-BD') + '</b></div><p class="sales-footnote">GMV is order value; it does not mean funds were collected.</p></section></div>' +
      '<section class="admin-panel"><div class="admin-panel-head"><div><h2>Recent orders</h2><p>Order references only; customer details stay private.</p></div></div>' + (recent.length ? '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>ORDER</th><th>DATE</th><th>ORDER STATUS</th><th>PAYMENT</th><th>PAYMENT STATUS</th><th>TOTAL</th></tr></thead><tbody>' + recent.map(order => '<tr><td><b>#' + escape(order.reference) + '</b></td><td>' + date(order.created_at) + '</td><td>' + statusPill(order.order_status) + '</td><td>' + escape(String(order.payment_method || '').toUpperCase()) + '</td><td>' + statusPill(order.payment_status) + '</td><td><b>' + money(order.total) + '</b></td></tr>').join('') + '</tbody></table></div>' : empty('No orders have been recorded yet.')) + '</section>' +
      '<div class="admin-connection-note limited"><b>Checkout is still a demo flow.</b><span>Sales figures stay at zero until order placement is connected to the secure order ledger. The dashboard updates automatically when order records are added.</span></div>';
  }
  function renderOverview() {
    const pendingSellers = sellers.filter(s => s.status === 'pending');
    const pendingProducts = products.filter(p => p.status === 'pending_review');
    const liveProducts = products.filter(p => p.status === 'approved' && sellerById(p.seller_id)?.status === 'approved');
    return '<div class="admin-stats">' + stat('SELLERS TO REVIEW', pendingSellers.length, 'Applications awaiting a decision') + stat('LISTINGS TO REVIEW', pendingProducts.length, 'Products awaiting moderation') + stat('APPROVED SELLERS', sellers.filter(s => s.status === 'approved').length, 'Stores cleared to sell') + stat('LIVE LISTINGS', liveProducts.length, 'Visible to marketplace shoppers') + '</div>' +
      '<section class="admin-panel"><div class="admin-panel-head"><div><h2>Seller applications</h2><p>New stores waiting for review.</p></div><button class="admin-text-button" data-jump="seller-review">View queue ↗</button></div>' + sellersTable(pendingSellers.slice(0, 5)) + '</section>' +
      '<section class="admin-panel"><div class="admin-panel-head"><div><h2>Product listings</h2><p>Seller Centre submissions awaiting moderation.</p></div><button class="admin-text-button" data-jump="product-review">Review listings ↗</button></div>' + productsTable(pendingProducts.slice(0, 5)) + '</section>' +
      '<div class="admin-connection-note"><b>Customer marketplace connection is live.</b><span>Only approved listings from approved sellers are published. Changes here are reflected on the customer product pages after refresh.</span></div>' +
      '<div class="admin-connection-note limited"><b>Sales reporting is connected; checkout still needs order capture.</b><span>The dashboard shows only records in the Supabase order ledger. Customer accounts, payment processing, fulfillment and returns are not live yet.</span></div>';
  }
  function render() {
    const queueSellers = sellers.filter(seller => seller.status === 'pending');
    const queueProducts = products.filter(product => product.status === 'pending_review');
    $('#sellerQueueCount').textContent = queueSellers.length; $('#productQueueCount').textContent = queueProducts.length;
    let html = '';
    if (activeView === 'overview') html = renderOverview();
    else if (activeView === 'sales') html = renderSales();
    else if (activeView === 'seller-review') html = '<section class="admin-panel"><div class="admin-panel-head"><div><h2>Seller verification queue</h2><p>Seller contact details are visible only to authorized marketplace admins.</p></div><span class="admin-count">' + queueSellers.length + ' waiting</span></div>' + sellersTable(queueSellers) + '</section>';
    else if (activeView === 'product-review') html = '<section class="admin-panel"><div class="admin-panel-head"><div><h2>Listing moderation queue</h2><p>Approving a listing makes it eligible to appear in the customer catalog.</p></div><span class="admin-count">' + queueProducts.length + ' waiting</span></div>' + productsTable(queueProducts) + '</section><section class="admin-panel"><div class="admin-panel-head"><div><h2>Published listings</h2><p>Listings currently approved for the customer marketplace.</p></div></div>' + productsTable(products.filter(product => product.status === 'approved')) + '</section>';
    else if (activeView === 'sellers') html = '<section class="admin-panel"><div class="admin-panel-head"><div><h2>Seller accounts</h2><p>Manage store access and review seller profiles.</p></div><span class="admin-count">' + sellers.length + ' sellers</span></div>' + sellersTable(sellers) + '</section>';
    $('#adminContent').innerHTML = html || empty('This section is not connected yet.');
  }
  async function loadData() {
    const banner = $('#adminInlineMessage'); banner.hidden = false; banner.textContent = 'Loading live marketplace records…'; banner.classList.remove('error');
    const [sellerResult, productResult, salesResult] = await Promise.all([
      client.from('seller_profiles').select('id,store_name,owner_name,phone,district,category,description,status,created_at,updated_at').order('created_at', { ascending: false }),
      client.from('seller_products').select('id,seller_id,title,category,description,price,stock_quantity,image_url,status,created_at,updated_at').order('created_at', { ascending: false }),
      client.rpc('haatly_admin_sales_dashboard')
    ]);
    const error = sellerResult.error || productResult.error;
    if (error) throw error;
    sellers = sellerResult.data || []; products = productResult.data || [];
    salesError = salesResult.error ? salesResult.error.message : null;
    sales = salesResult.data || null;
    banner.hidden = true; render();
  }
  async function refreshAuth() {
    if (!client) { showGate('Supabase did not load. Refresh this page and try again.'); return; }
    const { data, error } = await client.auth.getSession();
    if (error) { showGate('Could not check your sign-in session. ' + error.message); return; }
    user = data.session?.user || null;
    if (!user) { showGate('Sign in with the Google account that has been granted the Haatly marketplace admin role.'); return; }
    $('#portalProfile').hidden = false; $('#portalProfile').textContent = user.email || 'Admin account'; $('#adminSignout').hidden = false;
    if (user.app_metadata?.marketplace_role !== 'admin') {
      showGate('You are signed in as ' + (user.email || 'an account') + ', but this account has not been granted the marketplace admin role. Ask an existing project owner to grant the role in Supabase, then sign out and back in.', true);
      return;
    }
    gate.hidden = true; app.hidden = false;
    try { await loadData(); }
    catch (error) {
      const banner = $('#adminInlineMessage'); banner.hidden = false; banner.classList.add('error');
      banner.textContent = 'Could not load marketplace data: ' + (error.message || 'Check the Supabase connection and seller setup SQL.');
      $('#adminContent').innerHTML = '';
    }
  }
  async function updateRecord(kind, status, id, button) {
    const table = kind === 'seller' ? 'seller_profiles' : 'seller_products';
    const noun = kind === 'seller' ? 'seller' : 'product';
    button.disabled = true;
    try {
      const { error } = await client.from(table).update({ status }).eq('id', id);
      if (error) throw error;
      toast(kind === 'product' && status === 'approved' ? 'Listing approved and published to customer pages.' : noun[0].toUpperCase() + noun.slice(1) + ' status updated.');
      await loadData();
    } catch (error) { button.disabled = false; toast(error.message || 'Could not update this record.', true); }
  }

  $('#adminGoogle').addEventListener('click', async () => {
    $('#adminGoogle').disabled = true;
    const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0] } });
    if (error) { $('#adminAuthMessage').textContent = error.message; $('#adminGoogle').disabled = false; }
  });
  $('#adminRetry').addEventListener('click', refreshAuth);
  $('#adminRefresh').addEventListener('click', async () => { try { await loadData(); toast('Marketplace data refreshed.'); } catch (error) { toast(error.message || 'Refresh failed.', true); } });
  $('#adminSignout').addEventListener('click', async () => { await client.auth.signOut(); location.reload(); });
  $('#portalProfile').addEventListener('click', () => toast('Signed in as ' + (user?.email || 'admin account')));
  document.querySelectorAll('[data-admin-view]').forEach(button => button.addEventListener('click', () => setAdminView(button.dataset.adminView)));
  $('#adminContent').addEventListener('click', event => {
    const jump = event.target.closest('[data-jump]');
    if (jump) { setAdminView(jump.dataset.jump); return; }
    const button = event.target.closest('[data-admin-action]');
    if (!button) return;
    const [kind, status, id] = button.dataset.adminAction.split(':');
    updateRecord(kind, status, id, button);
  });
  client?.auth.onAuthStateChange((_event, session) => { user = session?.user || null; setTimeout(refreshAuth, 0); });
  refreshAuth();
})();

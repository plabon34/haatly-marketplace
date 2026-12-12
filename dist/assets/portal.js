(() => {
  const client = window.haatlySupabase;
  const $ = selector => document.querySelector(selector);
  const gate = $('#sellerGate');
  const application = $('#sellerApplication');
  const pending = $('#sellerPending');
  const workspace = $('#sellerWorkspace');
  const setupMessage = $('#sellerSetupMessage');
  const authMessage = $('#sellerAuthMessage');
  const signout = $('#sellerSignout');
  let user = null;
  let profile = null;
  let products = [];
  let activeAuthMode = 'signup';
  let saveMode = 'submitted';

  const show = (element, visible) => { if (element) element.hidden = !visible; };
  const message = (element, value, isError = false) => {
    if (!element) return;
    element.textContent = value;
    element.classList.toggle('error', isError);
  };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const dateText = value => new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium' }).format(new Date(value));
  const money = value => '৳' + Number(value || 0).toLocaleString('en-BD');

  function showSetupError(error) {
    show(gate, !user);
    show(application, false);
    show(pending, false);
    show(workspace, false);
    show(signout, Boolean(user));
    show($('#portalProfile'), Boolean(user));
    if (user) $('#portalProfile').textContent = user.email || 'Seller account';
    show(setupMessage, true);
    setupMessage.innerHTML = (user ? '<b>Google sign-in succeeded, but seller data is not set up yet.</b> ' : '<b>Seller database setup is required.</b> ') + 'Apply <a href="seller-centre-setup.sql" target="_blank" rel="noreferrer">the Seller Centre SQL setup</a> in the Supabase SQL Editor, then reload this page.';
    if (error) console.error('Seller Centre setup:', error.message || error);
  }

  function setAuthMode(mode) {
    activeAuthMode = mode;
    document.querySelectorAll('[data-auth-mode]').forEach(button => button.classList.toggle('selected', button.dataset.authMode === mode));
    const isSignup = mode === 'signup';
    $('#authNameField').hidden = !isSignup;
    $('#sellerAuthForm [name="name"]').required = isSignup;
    $('#sellerAuthForm [name="password"]').autocomplete = isSignup ? 'new-password' : 'current-password';
    $('#sellerAuthSubmit').textContent = isSignup ? 'Create seller account' : 'Sign in';
    message(authMessage, '');
  }

  async function fetchSellerData() {
    const { data, error } = await client.from('seller_profiles').select('*').eq('id', user.id).maybeSingle();
    if (error) throw error;
    profile = data;
    if (!profile) {
      show(gate, false); show(application, true); show(pending, false); show(workspace, false);
      $('#sellerApplicationForm [name="owner_name"]').value = user.user_metadata?.full_name || '';
      show(signout, true); show($('#portalProfile'), true);
      $('#portalProfile').textContent = user.email || 'Seller account';
      return;
    }

    const { data: rows, error: productError } = await client.from('seller_products').select('id,title,category,price,stock_quantity,status,created_at,image_url,description').eq('seller_id', user.id).order('created_at', { ascending: false });
    if (productError) throw productError;
    products = rows || [];
    show(gate, false); show(application, false); show(signout, true); show($('#portalProfile'), true);
    $('#portalProfile').textContent = profile.store_name;

    if (profile.status === 'approved') {
      show(pending, false); show(workspace, true);
      $('#storeWelcome').textContent = 'Welcome, ' + (profile.owner_name || profile.store_name) + '.';
      $('#storeSubline').textContent = profile.store_name + ' · ' + profile.district;
      $('#storeStatus').textContent = 'Approved seller';
      $('#storeStatus').className = 'seller-status approved';
      $('#productCount').textContent = String(products.length);
      paintProducts(); fillProfileForm();
    } else {
      show(workspace, false); show(pending, true);
      const label = profile.status === 'rejected' ? 'Application needs an update' : profile.status === 'suspended' ? 'Store access is paused' : 'Application under review';
      $('#sellerPending h1').textContent = label;
      $('#sellerPending p').textContent = profile.status === 'rejected'
        ? 'Haatly needs more information before approving your store. Please contact seller support for the review notes.'
        : profile.status === 'suspended'
          ? 'Please contact Haatly seller support for information about your store status.'
          : 'Thanks for applying to sell on Haatly. You can prepare product drafts while we review your store.';
      $('#pendingSummary').innerHTML = '<b>' + escape(profile.store_name) + '</b><span>' + escape(profile.category) + ' · ' + escape(profile.district) + '</span><span>' + products.length + ' product draft' + (products.length === 1 ? '' : 's') + '</span>';
      paintProducts();
    }
  }

  async function refreshSession() {
    if (!client) { showSetupError(new Error('Supabase client unavailable')); return; }
    const { data, error } = await client.auth.getSession();
    if (error) { message(authMessage, error.message, true); return; }
    user = data.session?.user || null;
    if (!user) {
      profile = null; products = [];
      show(gate, true); show(application, false); show(pending, false); show(workspace, false);
      show(signout, false); show($('#portalProfile'), false); show(setupMessage, false);
      return;
    }
    try { show(setupMessage, false); await fetchSellerData(); }
    catch (error) { showSetupError(error); }
  }

  function paintProducts() {
    const markup = products.length ? products.map(product => '<article class="seller-product"><div class="seller-product-image">' + (product.image_url ? '<img src="' + escape(product.image_url) + '" alt="">' : '<span>▣</span>') + '</div><div class="seller-product-copy"><b>' + escape(product.title) + '</b><small>' + escape(product.category) + ' · ' + money(product.price) + ' · ' + Number(product.stock_quantity) + ' in stock</small><time>' + dateText(product.created_at) + '</time></div><div class="seller-product-actions"><span class="product-status status-' + escape(product.status) + '">' + escape(product.status.replaceAll('_', ' ')) + '</span>' + (profile?.status === 'approved' && ['draft', 'rejected'].includes(product.status) ? '<button class="submit-listing" type="button" data-submit-product="' + escape(product.id) + '">Submit for review</button>' : '') + '</div></article>').join('') : '<p class="empty-state">No products yet. Add your first product to start a draft listing.</p>';
    $('#sellerProductList').innerHTML = markup;
    $('#recentProducts').innerHTML = products.slice(0, 4).map(product => '<article class="seller-product"><div class="seller-product-image">' + (product.image_url ? '<img src="' + escape(product.image_url) + '" alt="">' : '<span>▣</span>') + '</div><div class="seller-product-copy"><b>' + escape(product.title) + '</b><small>' + money(product.price) + ' · ' + Number(product.stock_quantity) + ' in stock</small></div><span class="product-status status-' + escape(product.status) + '">' + escape(product.status.replaceAll('_', ' ')) + '</span></article>').join('') || '<p class="empty-state">Your product listings will appear here.</p>';
    $('#productCount').textContent = String(products.length);
  }

  function fillProfileForm() {
    const form = $('#sellerProfileForm');
    if (!form || !profile) return;
    for (const field of ['store_name', 'owner_name', 'phone', 'district', 'category', 'description']) {
      if (form.elements[field]) form.elements[field].value = profile[field] || '';
    }
  }

  function selectView(view) {
    ['overview', 'products', 'profile'].forEach(name => show($('#seller' + name[0].toUpperCase() + name.slice(1)), name === view));
    document.querySelectorAll('.seller-tabs [data-view]').forEach(button => button.classList.toggle('selected', button.dataset.view === view));
    document.querySelector('#sellerWorkspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openProductModal() {
    const modal = $('#sellerProductModal');
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    $('#sellerProductForm').reset();
    $('#sellerProductForm [name="stock_quantity"]').value = '1';
    message($('#productFormMessage'), '');
    $('#sellerProductModal [name="title"]').focus();
  }

  function previewSelectedImage() {
    const file = $('#sellerProductForm [name="image"]').files[0];
    const preview = $('#productImagePreview');
    if (!file) { show(preview, false); return; }
    const image = preview.querySelector('img');
    image.src = URL.createObjectURL(file);
    show(preview, true);
  }

  function closeProductModal() {
    $('#sellerProductModal').classList.remove('open');
    $('#sellerProductModal').setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-auth-mode]').forEach(button => button.addEventListener('click', () => setAuthMode(button.dataset.authMode)));
  $('#sellerAuthForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim().toLowerCase();
    const password = String(form.get('password'));
    const button = $('#sellerAuthSubmit');
    button.disabled = true; message(authMessage, 'Connecting securely…');
    try {
      if (activeAuthMode === 'signup') {
        const { data, error } = await client.auth.signUp({ email, password, options: { data: { full_name: String(form.get('name')).trim() }, emailRedirectTo: new URL('seller.html', location.href).href } });
        if (error) throw error;
        if (!data.session) message(authMessage, 'Account created. Confirm the email before password sign-in. If no email arrives, use Google/Facebook or configure custom SMTP in Supabase.');
        else await refreshSession();
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await refreshSession();
      }
    } catch (error) { message(authMessage, error.message || 'Could not complete sign in.', true); }
    finally { button.disabled = false; }
  });

  document.querySelectorAll('[data-provider]').forEach(button => button.addEventListener('click', async () => {
    try {
      const { error } = await client.auth.signInWithOAuth({ provider: button.dataset.provider, options: { redirectTo: new URL('seller.html', location.href).href } });
      if (error) throw error;
    } catch (error) { message(authMessage, error.message || 'Social sign in could not start.', true); }
  }));

  $('#sellerApplicationForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(['store_name', 'owner_name', 'phone', 'district', 'category', 'description'].map(key => [key, String(form.get(key) || '').trim()]));
    const submit = event.currentTarget.querySelector('[type="submit"]');
    submit.disabled = true; message($('#applicationMessage'), 'Submitting your application…');
    try {
      const { error } = await client.from('seller_profiles').insert({ id: user.id, ...payload });
      if (error) throw error;
      await refreshSession();
    } catch (error) { message($('#applicationMessage'), error.message || 'Could not save the application.', true); }
    finally { submit.disabled = false; }
  });

  $('#sellerProfileForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(['store_name', 'owner_name', 'phone', 'district', 'category', 'description'].map(key => [key, String(form.get(key) || '').trim()]));
    const submit = event.currentTarget.querySelector('[type="submit"]');
    submit.disabled = true; message($('#profileMessage'), 'Saving store profile…');
    try {
      const { error } = await client.from('seller_profiles').update(payload).eq('id', user.id);
      if (error) throw error;
      message($('#profileMessage'), 'Store profile saved.');
      await refreshSession();
    } catch (error) { message($('#profileMessage'), error.message || 'Could not save profile.', true); }
    finally { submit.disabled = false; }
  });

  $('#newSellerProduct').addEventListener('click', () => { saveMode = 'submitted'; openProductModal(); });
  $('#pendingProducts').addEventListener('click', openProductModal);
  $('#productModalClose').addEventListener('click', closeProductModal);
  $('#sellerProductModal').addEventListener('click', event => { if (event.target.id === 'sellerProductModal') closeProductModal(); });
  $('#sellerProductForm [name="image"]').addEventListener('change', previewSelectedImage);
  $('#removeProductImage').addEventListener('click', () => { $('#sellerProductForm [name="image"]').value = ''; show($('#productImagePreview'), false); });
  document.querySelectorAll('[data-save-mode="draft"]').forEach(button => button.addEventListener('click', () => { saveMode = 'draft'; $('#sellerProductForm').requestSubmit(); }));
  $('#sellerProductForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get('image');
    if (!(file instanceof File)) {
      message($('#productFormMessage'), 'Add a product photo before saving this listing.', true);
      return;
    }
    if (file instanceof File && file.size > 5 * 1024 * 1024) {
      message($('#productFormMessage'), 'The photo must be 5 MB or smaller.', true);
      return;
    }
    if (file instanceof File && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      message($('#productFormMessage'), 'Choose a JPG, PNG, or WebP photo.', true);
      return;
    }
    const submit = event.currentTarget.querySelector('[type="submit"]');
    submit.disabled = true; message($('#productFormMessage'), 'Uploading photo and saving listing…');
    try {
      let imageUrl = null;
      if (file instanceof File) {
        const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[file.type];
        const path = user.id + '/' + crypto.randomUUID() + '.' + extension;
        const { error: uploadError } = await client.storage.from('haatly-seller-product-images').upload(path, file, { cacheControl: '3600', contentType: file.type, upsert: false });
        if (uploadError) throw uploadError;
        imageUrl = client.storage.from('haatly-seller-product-images').getPublicUrl(path).data.publicUrl;
      }
    const payload = {
      seller_id: user.id,
      title: String(form.get('title')).trim(),
      category: String(form.get('category')),
      price: Number(form.get('price')),
      stock_quantity: Number(form.get('stock_quantity')),
      description: String(form.get('description') || '').trim(),
      image_url: imageUrl,
      status: saveMode === 'draft' || profile.status !== 'approved' ? 'draft' : 'pending_review'
    };
      const { error } = await client.from('seller_products').insert(payload);
      if (error) throw error;
      closeProductModal();
      const { data, error: listError } = await client.from('seller_products').select('id,title,category,price,stock_quantity,status,created_at,image_url,description').eq('seller_id', user.id).order('created_at', { ascending: false });
      if (listError) throw listError;
      products = data || []; paintProducts();
      if (profile.status === 'approved') selectView('products');
    } catch (error) { message($('#productFormMessage'), error.message || 'Could not save this listing.', true); }
    finally { submit.disabled = false; }
  });

  $('#sellerProductList').addEventListener('click', async event => {
    const button = event.target.closest('[data-submit-product]');
    if (!button) return;
    button.disabled = true; button.textContent = 'Sending…';
    try {
      const { error } = await client.from('seller_products').update({ status: 'pending_review' }).eq('id', button.dataset.submitProduct).eq('seller_id', user.id);
      if (error) throw error;
      await fetchSellerData();
    } catch (error) { button.disabled = false; button.textContent = 'Submit for review'; message($('#sellerSetupMessage'), error.message || 'Could not send this listing for review.', true); show($('#sellerSetupMessage'), true); }
  });

  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => selectView(button.dataset.view)));
  $('#sellerSignout').addEventListener('click', async () => { await client.auth.signOut(); user = null; profile = null; await refreshSession(); });
  $('#portalProfile').addEventListener('click', () => selectView('profile'));
  client?.auth.onAuthStateChange((_event, session) => { user = session?.user || null; setTimeout(refreshSession, 0); });
  setAuthMode('signup');
  refreshSession();
})();

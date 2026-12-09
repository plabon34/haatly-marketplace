(() => {
  const usersKey = 'haatly-users';
  const sessionKey = 'haatly-session';
  const readUsers = () => {
    try { return JSON.parse(localStorage.getItem(usersKey) || '[]'); }
    catch { return []; }
  };
  const currentUser = () => readUsers().find(user => user.id === localStorage.getItem(sessionKey)) || null;
  const encode = bytes => btoa(String.fromCharCode(...bytes));
  const decode = value => Uint8Array.from(atob(value), character => character.charCodeAt(0));

  async function hashPassword(password, salt) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, key, 256);
    return encode(new Uint8Array(bits));
  }

  async function getOAuthUser() {
    const client = window.haatlySupabase;
    if (!client) return null;
    const { data } = await client.auth.getSession();
    const user = data?.session?.user;
    if (!user) return null;
    return {
      id: user.id,
      name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'Haatly shopper',
      contact: user.email || 'Social account',
      district: user.user_metadata?.district || '',
      provider: user.app_metadata?.provider === 'facebook' ? 'Facebook' : 'Google'
    };
  }

  async function refreshAccountButtons() {
    let user = currentUser();
    try { user ||= await getOAuthUser(); } catch (error) { console.warn('Could not restore social sign-in session.', error); }
    document.querySelectorAll('[data-modal="login"]').forEach(button => {
      if (button.classList.contains('account')) button.innerHTML = '<svg class="account-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="4"></circle><path d="M4.5 21a7.5 7.5 0 0 1 15 0"></path></svg><small>' + (user ? user.name.split(' ')[0] : 'My account') + '</small>';
      else if (user) button.textContent = 'My account';
    });
    document.querySelectorAll('[data-modal="register"]').forEach(button => {
      if (user) button.textContent = 'My account';
    });
  }

  function showProfile(user) {
    const district = user.district ? '<p>Delivery district · ' + user.district + '</p>' : '';
    document.querySelector('#modalbody').innerHTML = '<label class="eyebrow">YOUR HAATLY ACCOUNT</label><h2>Welcome, ' + user.name + '</h2><p>' + user.contact + '</p>' + district + (user.provider ? '<p>Signed in with ' + user.provider + '</p>' : '') + '<button class="btn orange" id="auth-signout">Sign out</button>';
    document.querySelector('#overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
    document.querySelector('#auth-signout').onclick = async () => {
      if (window.haatlySupabase) await window.haatlySupabase.auth.signOut();
      localStorage.removeItem(sessionKey);
      document.querySelector('#overlay').classList.remove('open');
      document.body.style.overflow = '';
      refreshAccountButtons();
      document.querySelector('#toast').textContent = 'You have signed out';
      document.querySelector('#toast').classList.add('show');
    };
  }

  window.authForm = async mode => {
    const user = currentUser() || await getOAuthUser();
    if (user && mode === 'login') return showProfile(user);
    const signup = mode === 'register';
    const district = '<label>Delivery district<select name="district"><option>Dhaka</option><option>Chattogram</option><option>Sylhet</option><option>Rajshahi</option><option>Other</option></select></label>';
    document.querySelector('#modalbody').innerHTML = '<label class="eyebrow">' + (signup ? 'JOIN HAATLY' : 'WELCOME BACK') + '</label><h2>' + (signup ? 'Create your account' : 'Sign in') + '</h2><p>' + (signup ? 'Save your picks and check out faster.' : 'Sign in to continue shopping.') + '</p><form id="account-form">' + (signup ? '<label>Your name<input name="name" required autocomplete="name" placeholder="Full name"></label>' : '') + '<label>Email or mobile number<input name="contact" required autocomplete="username" placeholder="name@email.com or 01XXXXXXXXX"></label><label>Password<input name="password" type="password" minlength="8" required autocomplete="' + (signup ? 'new-password' : 'current-password') + '" placeholder="At least 8 characters"></label>' + (signup ? district : '') + '<button class="btn orange">' + (signup ? 'Create account' : 'Sign in') + '</button><p id="auth-error" role="status"></p></form><div class="auth-divider"><span>OR CONTINUE WITH</span></div><div class="social-auth-row"><button class="social-auth google-auth" data-provider="google" type="button"><img class="social-logo google-mark" src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Google_Favicon_2025.svg" alt="" aria-hidden="true">Google</button><button class="social-auth facebook-auth" data-provider="facebook" type="button"><img class="social-logo facebook-mark" src="https://upload.wikimedia.org/wikipedia/commons/b/b9/2023_Facebook_icon.svg" alt="" aria-hidden="true">Facebook</button></div><div class="switch">' + (signup ? 'Already registered?' : 'New to Haatly?') + ' <button id="auth-switch">' + (signup ? 'Sign in' : 'Create account') + '</button></div>';
    document.querySelector('#overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
    document.querySelector('#auth-switch').onclick = () => window.authForm(signup ? 'login' : 'register');
    document.querySelectorAll('.social-auth').forEach(button => button.onclick = async () => {
      const error = document.querySelector('#auth-error');
      const client = window.haatlySupabase;
      const provider = button.dataset.provider;
      const providerName = provider === 'facebook' ? 'Facebook' : 'Google';
      if (!client) { error.textContent = providerName + ' sign-in is unavailable right now. Please try again shortly.'; return; }
      try {
        const { error: authError } = await client.auth.signInWithOAuth({
          provider,
          options: { redirectTo: new URL('index.html', window.location.href).href }
        });
        if (authError) error.textContent = authError.message;
      } catch (authError) {
        error.textContent = authError.message || providerName + ' sign-in could not start. Please try again.';
      }
    });
    document.querySelector('#account-form').onsubmit = async event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const contact = String(form.get('contact')).trim().toLowerCase();
      const password = String(form.get('password'));
      const users = readUsers();
      const error = document.querySelector('#auth-error');
      if (signup) {
        if (users.some(account => account.contact === contact)) { error.textContent = 'An account with this email or number already exists.'; return; }
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const account = { id: crypto.randomUUID(), name: String(form.get('name')).trim(), contact, district: String(form.get('district')), salt: encode(salt), passwordHash: await hashPassword(password, salt) };
        users.push(account);
        localStorage.setItem(usersKey, JSON.stringify(users));
        localStorage.setItem(sessionKey, account.id);
      } else {
        const account = users.find(item => item.contact === contact);
        if (!account || await hashPassword(password, decode(account.salt)) !== account.passwordHash) { error.textContent = 'Email, number, or password is incorrect.'; return; }
        localStorage.setItem(sessionKey, account.id);
      }
      document.querySelector('#overlay').classList.remove('open');
      document.body.style.overflow = '';
      refreshAccountButtons();
      document.querySelector('#toast').textContent = signup ? 'Your account is ready' : 'You are signed in';
      document.querySelector('#toast').classList.add('show');
    };
  };

  const authClient = window.haatlySupabase;
  if (authClient) {
    authClient.auth.onAuthStateChange((event, session) => {
      setTimeout(refreshAccountButtons, 0);
      if (event === 'SIGNED_IN' && session?.user) {
        const toast = document.querySelector('#toast');
        if (toast) { toast.textContent = 'You are signed in with ' + (session.user.app_metadata?.provider === 'facebook' ? 'Facebook' : 'Google'); toast.classList.add('show'); }
      }
    });
  }
  refreshAccountButtons();
  if (new URLSearchParams(location.search).get('account') === 'login') window.authForm('login');
})();

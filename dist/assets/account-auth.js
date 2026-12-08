(() => {
  const usersKey = 'haatly-users';
  const sessionKey = 'haatly-session';
  const readUsers = () => JSON.parse(localStorage.getItem(usersKey) || '[]');
  const currentUser = () => readUsers().find(user => user.id === localStorage.getItem(sessionKey)) || null;
  const encode = bytes => btoa(String.fromCharCode(...bytes));
  const decode = value => Uint8Array.from(atob(value), character => character.charCodeAt(0));

  async function hashPassword(password, salt) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, key, 256);
    return encode(new Uint8Array(bits));
  }

  function refreshAccountButtons() {
    const user = currentUser();
    document.querySelectorAll('[data-modal="login"]').forEach(button => {
      if (button.classList.contains('account')) button.innerHTML = '◉ <small>' + (user ? user.name.split(' ')[0] : 'My account') + '</small>';
      else if (user) button.textContent = 'My account';
    });
  }

  function showProfile(user) {
    document.querySelector('#modalbody').innerHTML = '<label class="eyebrow">YOUR HAATLY ACCOUNT</label><h2>Welcome, ' + user.name + '</h2><p>' + user.contact + '</p><p>Delivery district · ' + user.district + '</p><button class="btn orange" id="auth-signout">Sign out</button>';
    document.querySelector('#overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
    document.querySelector('#auth-signout').onclick = () => {
      localStorage.removeItem(sessionKey);
      document.querySelector('#overlay').classList.remove('open');
      document.body.style.overflow = '';
      refreshAccountButtons();
      document.querySelector('#toast').textContent = 'You have signed out';
      document.querySelector('#toast').classList.add('show');
    };
  }

  window.authForm = mode => {
    const user = currentUser();
    if (user && mode === 'login') return showProfile(user);
    const signup = mode === 'register';
    const district = '<label>Delivery district<select name="district"><option>Dhaka</option><option>Chattogram</option><option>Sylhet</option><option>Rajshahi</option><option>Other</option></select></label>';
    document.querySelector('#modalbody').innerHTML = '<label class="eyebrow">' + (signup ? 'JOIN HAATLY' : 'WELCOME BACK') + '</label><h2>' + (signup ? 'Create your account' : 'Sign in') + '</h2><p>' + (signup ? 'Save your picks and check out faster.' : 'Sign in to continue shopping.') + '</p><form id="account-form">' + (signup ? '<label>Your name<input name="name" required autocomplete="name" placeholder="Full name"></label>' : '') + '<label>Email or mobile number<input name="contact" required autocomplete="username" placeholder="name@email.com or 01XXXXXXXXX"></label><label>Password<input name="password" type="password" minlength="8" required autocomplete="' + (signup ? 'new-password' : 'current-password') + '" placeholder="At least 8 characters"></label>' + (signup ? district : '') + '<button class="btn orange">' + (signup ? 'Create account' : 'Sign in') + '</button><p id="auth-error" role="status"></p></form><div class="switch">' + (signup ? 'Already registered?' : 'New to Haatly?') + ' <button id="auth-switch">' + (signup ? 'Sign in' : 'Create account') + '</button></div>';
    document.querySelector('#overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
    document.querySelector('#auth-switch').onclick = () => window.authForm(signup ? 'login' : 'register');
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

  refreshAccountButtons();
})();

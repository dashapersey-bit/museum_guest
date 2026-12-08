document.addEventListener('DOMContentLoaded', () => {
  const Store = window.MuseumSync;
  const ADMIN_EMAIL = 'admin@museum.ru';
  const ADMIN_PASS = 'museum1781';

  const isAuth = Store ? Store.get('museum_admin_auth') === 'true' : localStorage.getItem('museum_admin_auth') === 'true';
  if (isAuth) {
    if (Store) Store.goTo('admin-panel.html');
    else window.location.href = 'admin-panel.html';
    return;
  }

  const form = document.getElementById('staffLoginForm');
  const emailInput = document.getElementById('staffEmail');
  const passwordInput = document.getElementById('staffPassword');
  const emailError = document.getElementById('emailError');
  const passwordError = document.getElementById('passwordError');

  if (!form) return;

  emailInput.addEventListener('input', () => {
    emailInput.classList.remove('input-error');
    if (emailError) emailError.hidden = true;
  });

  passwordInput.addEventListener('input', () => {
    passwordInput.classList.remove('input-error');
    if (passwordError) passwordError.hidden = true;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const isEmailValid = emailInput.value.trim().toLowerCase() === ADMIN_EMAIL;
    const isPasswordValid = passwordInput.value === ADMIN_PASS;

    emailInput.classList.toggle('input-error', !isEmailValid);
    if (emailError) emailError.hidden = isEmailValid;

    passwordInput.classList.toggle('input-error', !isPasswordValid);
    if (passwordError) passwordError.hidden = isPasswordValid;

    if (isEmailValid && isPasswordValid) {
      if (Store) {
        Store.set('museum_admin_auth', 'true');
        Store.goTo('admin-panel.html');
      } else {
        localStorage.setItem('museum_admin_auth', 'true');
        window.location.href = 'admin-panel.html';
      }
    }
  });
});


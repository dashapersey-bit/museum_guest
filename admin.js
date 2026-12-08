document.addEventListener('DOMContentLoaded', () => {
  const Store = window.MuseumSync;

  const STAFF_EMAIL = 'admin@museum.ru';
  const STAFF_PASS = 'museum1781';

  const form = document.getElementById('adminLoginForm');
  const emailInput = document.getElementById('adminEmail');
  const passInput = document.getElementById('adminPassword');
  const emailError = document.getElementById('adminEmailError');
  const passError = document.getElementById('adminPasswordError');

  if (!form) return;

  emailInput.addEventListener('input', () => {
    emailInput.classList.remove('input-error');
    if (emailError) emailError.hidden = true;
  });

  passInput.addEventListener('input', () => {
    passInput.classList.remove('input-error');
    if (passError) passError.hidden = true;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const emailVal = emailInput.value.trim().toLowerCase();
    const passVal = passInput.value.trim();

    let isValid = true;

    if (emailVal !== STAFF_EMAIL) {
      emailInput.classList.add('input-error');
      if (emailError) emailError.hidden = false;
      isValid = false;
    }

    if (passVal !== STAFF_PASS) {
      passInput.classList.add('input-error');
      if (passError) passError.hidden = false;
      isValid = false;
    }

    if (!isValid) return;

    if (Store) {
      Store.set('museum_admin_auth', true);
      Store.goTo('admin-panel.html');
    } else {
      localStorage.setItem('museum_admin_auth', 'true');
      window.location.href = 'admin-panel.html';
    }
  });
});

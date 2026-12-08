document.addEventListener('DOMContentLoaded', () => {
  const Store = window.MuseumSync;
  if (!Store) return;

  const tabs = document.querySelectorAll('.auth-tab');
  const forms = document.querySelectorAll('.auth-form');

  // Переключение вкладок Вход / Регистрация
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      forms.forEach((f, fIdx) => {
        f.hidden = fIdx !== index;
      });
    });
  });

  function registerGuestSession(name, email) {
    const cleanName = (name || '').trim() || email.split('@')[0] || 'Гость музея';
    const cleanEmail = (email || '').trim().toLowerCase();

    Store.set('museum_current_guest', {
      name: cleanName,
      email: cleanEmail,
      loggedInAt: Date.now()
    });

    if (Store.touchGuestActivity) {
      Store.touchGuestActivity();
    }

    const overlay = document.querySelector('.success-overlay');
    if (overlay) {
      overlay.hidden = false;
      const modalBtn = overlay.querySelector('a, button');
      if (modalBtn) {
        modalBtn.addEventListener('click', (e) => {
          e.preventDefault();
          Store.goTo('profile.html');
        });
      }
    } else {
      Store.goTo('profile.html');
    }
  }

  // Обработка отправки обеих форм (Вход и Регистрация)
  forms.forEach((form, idx) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputs = form.querySelectorAll('input');

      if (idx === 0) {
        // Форма входа
        const email = inputs[0]?.value || '';
        const pass = inputs[1]?.value || '';
        if (!email.includes('@') || pass.length < 4) return;
        registerGuestSession('', email);
      } else {
        // Форма регистрации
        const firstName = inputs[0]?.value || '';
        const lastName = inputs[1]?.value || '';
        const email = inputs[3]?.value || '';
        const pass = inputs[4]?.value || '';
        const passRepeat = inputs[5]?.value || '';

        if (!firstName.trim() || !email.includes('@') || pass.length < 4 || pass !== passRepeat) return;
        registerGuestSession(`${firstName.trim()} ${lastName.trim()}`.trim(), email);
      }
    });
  });
});

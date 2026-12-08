document.addEventListener('DOMContentLoaded', () => {
  const Store = window.MuseumSync;
  if (!Store) return;

  const auth = Store.get('museum_admin_auth', null);
  if (auth !== 'true' && auth !== true) {
    Store.goTo('admin.html');
    return;
  }

  const logoutBtn = document.getElementById('adminLogoutBtn') || document.querySelector('.btn-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      Store.remove('museum_admin_auth');
      Store.goTo('admin.html');
    });
  }

  const TOTAL_TICKETS = 200;

  let guestsListEl = document.getElementById('guestsList') || document.querySelector('.guests-list');
  if (!guestsListEl) {
    const mainEl = document.querySelector('main');
    if (mainEl) {
      guestsListEl = document.createElement('section');
      guestsListEl.id = 'guestsList';
      guestsListEl.className = 'guests-list';
      mainEl.prepend(guestsListEl);
    }
  }

  function renderPanel() {
    const questsList = Store.get('museum_quests_list', []);
    const activeQuest = Store.getActiveQuestMeta
      ? Store.getActiveQuestMeta()
      : { title: 'Дом-коммуна на Ленина, 52', tasks: Store.get('museum_custom_tasks', []) };

    const customTasks = Array.isArray(activeQuest.tasks) && activeQuest.tasks.length > 0
      ? activeQuest.tasks
      : Store.get('museum_custom_tasks', []);

    const savedProgress = Store.get('museum_quest_progress', null);
    const totalStages = (Array.isArray(customTasks) && customTasks.length > 0)
      ? customTasks.length
      : (savedProgress?.total || 10);

    const questsCount = Array.isArray(questsList) && questsList.length > 0 ? questsList.length : 1;

    const guestsLog = Store.get('museum_guests_log', []);
    const currentGuest = Store.get('museum_current_guest', null);
    const completedIds = Store.get('museum_completed_tasks', []);

    if (currentGuest?.email || currentGuest?.name) {
      const key = currentGuest.email || currentGuest.name;
      const idx = guestsLog.findIndex(g => (g.email || g.name) === key);
      const record = {
        name: currentGuest.name,
        email: currentGuest.email || '',
        questTitle: activeQuest.title || 'Дом-коммуна на Ленина, 52',
        completed: Math.min(completedIds.length, totalStages),
        total: totalStages,
        online: true,
        updatedAt: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      };
      if (idx !== -1) guestsLog[idx] = record;
      else guestsLog.unshift(record);
      Store.set('museum_guests_log', guestsLog);
    }
    if (guestsListEl) {
      if (guestsLog.length === 0) {
        guestsListEl.innerHTML = `
          <article class="guest-progress-card">
            <h2 class="guest-name" style="font-size: 16px;">Сейчас никого нет на маршруте</h2>
            <p class="guest-status" style="margin-bottom: 12px;">
              Войдите как гость на странице входа и перейдите сюда — или нажмите кнопку ниже для проверки.
            </p>
            <button type="button" id="demoGuestBtn" class="btn btn-outline" style="padding: 10px 14px; font-size: 13px;">
              + Добавить тестового гостя
            </button>
          </article>
        `;

        const demoBtn = document.getElementById('demoGuestBtn');
        if (demoBtn) {
          demoBtn.addEventListener('click', () => {
            const log = Store.get('museum_guests_log', []);
            log.unshift({
              name: 'Анна Смирнова',
              email: 'anna@example.ru',
              questTitle: activeQuest.title || 'Дом-коммуна на Ленина, 52',
              completed: Math.min(3, totalStages),
              total: totalStages,
              online: true,
              updatedAt: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
            });
            Store.set('museum_guests_log', log);
            renderPanel();
          });
        }
      } else {
        guestsListEl.innerHTML = guestsLog.map(guest => {
          const done = Math.min(guest.completed || 0, totalStages);
          const isFinished = done >= totalStages;

          return `
            <article class="guest-progress-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                <h2 class="guest-name" style="margin:0;">${guest.name}</h2>
                <span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;color:#16A34A;background:rgba(22,163,74,0.12);padding:3px 9px;border-radius:999px;">
                  <span style="width:7px;height:7px;border-radius:50%;background:#16A34A;display:inline-block;"></span>
                  Онлайн на сайте
                </span>
              </div>
              <p class="guest-status">${isFinished ? 'Квест завершён ✓' : `Маршрут: ${guest.questTitle || activeQuest.title}`}</p>
              <p class="guest-progress-text">Прогресс: <strong>${done} из ${totalStages}</strong> этапов</p>
            </article>
          `;
        }).join('');
      }
    }

    const boughtCount = guestsLog.length;
    const completedCount = guestsLog.filter(g => (g.completed || 0) >= totalStages).length;
    const activeCount = guestsLog.filter(g => (g.completed || 0) < totalStages).length;
    const remainingCount = Math.max(0, TOTAL_TICKETS - boughtCount);

    const statBought = document.getElementById('statBought');
    const statActive = document.getElementById('statActive');
    const statCompleted = document.getElementById('statCompleted');
    const statRemaining = document.getElementById('statRemaining');

    if (statBought) statBought.textContent = boughtCount;
    if (statActive) statActive.textContent = activeCount;
    if (statCompleted) statCompleted.textContent = completedCount;
    if (statRemaining) statRemaining.textContent = remainingCount;

    const allStatNums = document.querySelectorAll('.admin-stat-num');
    if (!statBought && allStatNums.length >= 4) {
      allStatNums[0].textContent = boughtCount;
      allStatNums[1].textContent = activeCount;
      allStatNums[2].textContent = completedCount;
      allStatNums[3].textContent = remainingCount;
    }

    const editTaskCard = document.querySelector('.edit-tasks-card');
    if (editTaskCard) {
      editTaskCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <span>Конструктор<br>квестов и заданий</span>
            <div style="font-size:12px;font-weight:500;color:var(--text-muted);margin-top:6px;">
              Активен: ${activeQuest.title || 'Дом-коммуна на Ленина, 52'}
            </div>
          </div>
          <span style="font-size:12px;font-weight:700;color:var(--text-muted);background:var(--bg-page);padding:6px 12px;border-radius:999px;border:1px solid var(--border-color);white-space:nowrap;">
            ${questsCount} квест. / ${totalStages} эт. →
          </span>
        </div>
      `;
    }

    Store.attachDataToLinks();
  }

  renderPanel();
  window.addEventListener('storage', renderPanel);
  setInterval(renderPanel, 1500);
});









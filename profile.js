document.addEventListener('DOMContentLoaded', () => {
  const FULL_L52_DESCRIPTION = [
    'Приветствую тебя, юный исследователь.',
    'Ты оказался в самом необычном доме Свердловска — конструктивистском доме-коммуне. Его строили, как гигантский корабль с воздушными переходами, медпунктом, кафе-столовой и другими необходимыми для жизни советского человека вещами. Сегодня ты сможешь изучить один из корпусов этого дома!',
    'Конструктивизм – это направление в искусстве, архитектуре и дизайне, в первой половине XX века, для которого характерны простота, отсутствие украшений и практичность.',
    'В 1930-х здесь жили ученые и инженеры, потом десятилетиями работала городская поликлиника, а сегодня здесь живут музей и искусство. Отправляемся в путешествие во времени.'
  ].join('\n\n');

  function readAllData() {
    if (window.MuseumSync && typeof window.MuseumSync.get === 'function') {
      const quests = window.MuseumSync.get('museum_quests_list', null);
      const activeId = window.MuseumSync.get('museum_active_quest_id', null);
      const customTasks = window.MuseumSync.get('museum_custom_tasks', []);
      const guest = window.MuseumSync.get('museum_current_guest', null);
      const completedTasks = window.MuseumSync.get('museum_completed_tasks', []);
      const questProgress = window.MuseumSync.get('museum_quest_progress', {});

      const state = {
        museum_quests_list: quests,
        museum_active_quest_id: activeId,
        museum_custom_tasks: customTasks,
        museum_current_guest: guest,
        museum_completed_tasks: completedTasks,
        museum_quest_progress: questProgress
      };

      if (Array.isArray(quests)) {
        quests.forEach(q => {
          const pKey = `museum_progress_${q.id}`;
          const pVal = window.MuseumSync.get(pKey, null);
          if (pVal) state[pKey] = pVal;
        });
      }
      return state;
    }

    let state = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('museum_')) {
          try {
            const val = JSON.parse(localStorage.getItem(k));
            if (val !== null && val !== undefined) state[k] = val;
          } catch {
            state[k] = localStorage.getItem(k);
          }
        }
      }
    } catch (e) {}

    return state;
  }
  function resolveActiveQuest(state) {
    const quests = Array.isArray(state.museum_quests_list) ? state.museum_quests_list : [];
    const activeId = state.museum_active_quest_id || null;

       if (quests.length > 0) {
      let found = quests.find(q => String(q.id) === String(activeId)) || quests[0];
      if (found.id === 'quest-lenina-52' && Array.isArray(found.tasks) && found.tasks.length < 10) {
        try {
          localStorage.removeItem('museum_quests_list');
          localStorage.removeItem('museum_custom_tasks');
          localStorage.removeItem('museum_tasks_schema_v3');
        } catch (e) {}
        found = { ...found, tasks: new Array(10).fill({}) };
      }
      return {
        quests,
        activeQuest: {
          ...found,
          description: (found.description && found.description.trim()) ? found.description : FULL_L52_DESCRIPTION
        },
        tasks: Array.isArray(found.tasks) ? found.tasks : []
      };
    }


    const fallbackTasks = Array.isArray(state.museum_custom_tasks) ? state.museum_custom_tasks : [];
    return {
      quests: [],
      activeQuest: {
        id: 'quest-lenina-52',
        title: 'Дом-коммуна на Ленина, 52',
        description: FULL_L52_DESCRIPTION,
        tasks: fallbackTasks
      },
      tasks: fallbackTasks
    };
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
  function updateCabinetUI() {
    const state = readAllData();
    const guest = state.museum_current_guest || null;
    const greetingEl = document.querySelector('.cabinet-greeting') || document.querySelector('main h1');

    if (greetingEl) {
      let guestName = '';
      if (guest && typeof guest === 'object') {
        guestName = (guest.firstName || guest.name || '').trim();
      } else if (typeof guest === 'string') {
        guestName = guest.trim();
      }
      const displayName = guestName ? guestName.split(/\s+/)[0] : 'друг';
      greetingEl.innerHTML = `Привет, <span class="greeting-name">${escapeHtml(displayName)}!</span> <span class="greeting-sub">Рады видеть тебя в нашем музее</span>`;
    }

    const { quests, activeQuest, tasks } = resolveActiveQuest(state);

    const questTitleEl = document.querySelector('.quest-card-title');
    if (questTitleEl && activeQuest.title) {
      questTitleEl.textContent = activeQuest.title;
    }

    const questTextEl = document.querySelector('.quest-card-text');
    if (questTextEl && activeQuest.description) {
      const paragraphs = String(activeQuest.description)
        .split(/\n+/)
        .map(p => p.trim())
        .filter(Boolean);
      questTextEl.innerHTML = paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('');
    }

    const overviewCard = document.querySelector('.quest-overview-card');
    if (overviewCard) {
      let switcherWrap = overviewCard.querySelector('.guest-quest-switcher');
      if (quests.length > 1) {
        if (!switcherWrap) {
          switcherWrap = document.createElement('div');
          switcherWrap.className = 'guest-quest-switcher';
          const titleNode = overviewCard.querySelector('.quest-card-title');
          if (titleNode) {
            titleNode.insertAdjacentElement('beforebegin', switcherWrap);
          } else {
            overviewCard.prepend(switcherWrap);
          }
        }
        switcherWrap.innerHTML = `
          <label class="guest-switcher-label" for="guestQuestSelect">Доступные квесты музея:</label>
          <select id="guestQuestSelect" class="editor-pill-input guest-quest-select">
            ${quests.map(q => `<option value="${q.id}" ${String(q.id) === String(activeQuest.id) ? 'selected' : ''}>${escapeHtml(q.title)} (${(q.tasks || []).length} эт.)</option>`).join('')}
          </select>
        `;
        const sel = switcherWrap.querySelector('#guestQuestSelect');
        sel?.addEventListener('change', (e) => {
          const nextId = e.target.value;
          const chosen = quests.find(q => String(q.id) === String(nextId));
          if (!chosen) return;

          if (window.MuseumSync) {
            window.MuseumSync.set('museum_active_quest_id', chosen.id);
            window.MuseumSync.set('museum_custom_tasks', chosen.tasks || []);
          }
          try {
            localStorage.setItem('museum_active_quest_id', JSON.stringify(chosen.id));
            localStorage.setItem('museum_custom_tasks', JSON.stringify(chosen.tasks || []));
          } catch (err) {}

          updateCabinetUI();
        });
      } else if (switcherWrap) {
        switcherWrap.remove();
      }
    }

    const perQuestKey = `museum_progress_${activeQuest.id}`;
    const savedProgress = state[perQuestKey] || state.museum_quest_progress || {};
    const rawCompleted = Array.isArray(savedProgress.completedIds)
      ? savedProgress.completedIds
      : (Array.isArray(state.museum_completed_tasks) ? state.museum_completed_tasks : []);

    const validIdsSet = new Set(tasks.map(t => String(t.id)));
    const uniqueCompletedIds = [...new Set(rawCompleted.map(id => String(id)))].filter(id => validIdsSet.size === 0 || validIdsSet.has(id));

        let total = tasks.length > 0 ? tasks.length : (Number(savedProgress.total) || 10);
    if (activeQuest.id === 'quest-lenina-52' && total < 10) {
      total = 10;
    }
    const completedCount = Math.min(uniqueCompletedIds.length, total);
    const percent = total > 0 ? Math.min(100, Math.round((completedCount / total) * 100)) : 0;

    const statValues = document.querySelectorAll('.quest-stats-grid .stat-value');
    if (statValues.length >= 3) {
      statValues[0].textContent = total;
      statValues[1].textContent = completedCount;
      statValues[2].textContent = `${percent}%`;
    }

    const progressFill = document.querySelector('.progress-fill');
    if (progressFill) {
      progressFill.style.width = `${percent}%`;
    }

    const startQuestBtn = document.querySelector('.quest-card-actions .btn-primary') || document.querySelector('a[href*="quest.html"]');
    if (startQuestBtn) {
      startQuestBtn.setAttribute('href', 'quest.html');
      if (completedCount > 0 && completedCount < total) {
        const nextStageNum = Math.min((typeof savedProgress.currentIndex === 'number' ? savedProgress.currentIndex + 1 : completedCount + 1), total);
        startQuestBtn.textContent = `Продолжить квест (этап ${nextStageNum} из ${total}) →`;
      } else if (completedCount >= total && total > 0) {
        startQuestBtn.textContent = 'Квест пройден — открыть маршрут →';
      } else {
        startQuestBtn.textContent = 'Начать квест →';
      }
    }

    const completedCard = document.querySelector('.completed-card');
    if (completedCard) {
      const emptyMsg = completedCard.querySelector('.completed-empty');
      let listEl = completedCard.querySelector('.completed-list');

      if (completedCount > 0) {
        if (emptyMsg) emptyMsg.hidden = true;
        if (!listEl) {
          listEl = document.createElement('div');
          listEl.className = 'completed-list';
          completedCard.appendChild(listEl);
        }

        const savedTitles = Array.isArray(savedProgress.completedTitles) ? savedProgress.completedTitles : [];
        const titlesToRender = uniqueCompletedIds.map((idStr, index) => {
          const taskObj = tasks.find(t => String(t.id) === idStr);
          if (taskObj && taskObj.title) return taskObj.title;
          if (savedTitles[index]) return savedTitles[index];
          return `Точка маршрута №${idStr}`;
        });

        listEl.innerHTML = titlesToRender
          .map(title => `
            <div class="completed-item">
              <span class="completed-check">✓</span>
              <span>${escapeHtml(title)}</span>
            </div>
          `)
          .join('');
      } else {
        if (emptyMsg) emptyMsg.hidden = false;
        if (listEl) listEl.innerHTML = '';
      }
    }

    if (window.MuseumSync && typeof window.MuseumSync.attachDataToLinks === 'function') {
      window.MuseumSync.attachDataToLinks();
    }
  }
  updateCabinetUI();
  window.addEventListener('storage', updateCabinetUI);
  if (window.MuseumSync && typeof window.MuseumSync.onSync === 'function') {
    window.MuseumSync.onSync(updateCabinetUI);
  }

  const resetBtn = document.querySelector('.btn-reset-quest');
  if (resetBtn) {
    resetBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const state = readAllData();
      const { activeQuest } = resolveActiveQuest(state);
      const perQuestKey = `museum_progress_${activeQuest.id}`;

      if (window.MuseumSync) {
        window.MuseumSync.set('museum_completed_tasks', []);
        window.MuseumSync.remove(perQuestKey);
        window.MuseumSync.remove('museum_quest_progress');

        const guest = window.MuseumSync.get('museum_current_guest', null);
        const log = window.MuseumSync.get('museum_guests_log', []);
        if (guest && Array.isArray(log)) {
          const key = guest.email || guest.name;
          const idx = log.findIndex(g => (g.email || g.name) === key);
          if (idx !== -1) {
            log[idx].completed = 0;
            log[idx].currentStage = 1;
            window.MuseumSync.set('museum_guests_log', log);
          }
        }
      }

      try {
        localStorage.setItem('museum_completed_tasks', '[]');
        localStorage.removeItem(perQuestKey);
        localStorage.removeItem('museum_quest_progress');
        if (window.name && window.name.startsWith('MDB:')) {
          const winData = JSON.parse(window.name.slice(4));
          winData.museum_completed_tasks = [];
          delete winData[perQuestKey];
          delete winData.museum_quest_progress;
          window.name = 'MDB:' + JSON.stringify(winData);
        }
      } catch (err) {}

      if (window.MuseumSync && typeof window.MuseumSync.goTo === 'function') {
        window.MuseumSync.goTo('quest.html?reset=1');
      } else {
        window.location.href = 'quest.html?reset=1';
      }
    });
  }

    document.addEventListener('click', (e) => {
    const logoutTrigger = e.target.closest('.btn-logout, .logout-btn, #logoutBtn, [data-logout], a[href*="logout=1"]');
    const isLogoutText = e.target.closest('a, button')?.textContent?.trim().toLowerCase() === 'выйти';
    const targetEl = logoutTrigger || (isLogoutText ? e.target.closest('a, button') : null);

    if (!targetEl) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    try {
      localStorage.setItem('museum_guest_logged_out', '1');
      localStorage.removeItem('museum_current_guest');
      localStorage.removeItem('museum_completed_tasks');
      localStorage.removeItem('museum_quest_progress');
    } catch (err) {}

    if (window.MuseumSync && typeof window.MuseumSync.remove === 'function') {
      window.MuseumSync.remove('museum_current_guest');
    }

    try {
      if (window.name && window.name.startsWith('MDB:')) {
        const winData = JSON.parse(window.name.slice(4));
        delete winData.museum_current_guest;
        delete winData.museum_completed_tasks;
        delete winData.museum_quest_progress;
        window.name = 'MDB:' + JSON.stringify(winData);
      }
    } catch (err) {}

    window.location.href = 'index.html?logout=1';
  }, true);
});











window.MuseumSync = (function () {
  const PREFIX = 'museum_';
  const CHANNEL = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('museum_sync_live') : null;

  (function handleLogoutFlag() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('logout') === '1') {
        localStorage.removeItem('museum_current_guest');
        localStorage.removeItem('museum_completed_tasks');
        localStorage.removeItem('museum_quest_progress');
        if (window.name && window.name.startsWith('MDB:')) {
          const winData = JSON.parse(window.name.slice(4));
          delete winData.museum_current_guest;
          delete winData.museum_completed_tasks;
          delete winData.museum_quest_progress;
          window.name = 'MDB:' + JSON.stringify(winData);
        }
        params.delete('logout');
        params.delete('mdata');
        const cleanQs = params.toString();
        window.history.replaceState({}, '', `${window.location.pathname}${cleanQs ? '?' + cleanQs : ''}`);
      }
    } catch (e) {}
  })();

  function loadState() {
    let urlData = null;
    let winData = null;
    let localData = {};

    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('mdata');
      if (raw) {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
        if (parsed && typeof parsed === 'object') urlData = parsed;
      }
    } catch (e) {}

    try {
      if (window.name && window.name.startsWith('MDB:')) {
        const parsed = JSON.parse(window.name.slice(4));
        if (parsed && typeof parsed === 'object') winData = parsed;
      }
    } catch (e) {}

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(PREFIX)) {
          try {
            const val = JSON.parse(localStorage.getItem(k));
            if (val !== null && val !== undefined) localData[k] = val;
          } catch {
            localData[k] = localStorage.getItem(k);
          }
        }
      }
      const rawTheme = localStorage.getItem('museum_theme') || localStorage.getItem('theme');
      if (rawTheme) {
        const cleanTheme = rawTheme.replace(/"/g, '');
        if (cleanTheme === 'dark' || cleanTheme === 'light') {
          localData.museum_theme = cleanTheme;
        }
      }
    } catch (e) {}

    const localTs = Number(localData.museum_updated_at || 0);
    const winTs = Number(winData?.museum_updated_at || 0);
    const urlTs = Number(urlData?.museum_updated_at || 0);

    let state = { ...localData };
    if (winData && winTs >= localTs) {
      state = { ...state, ...winData };
    }
    if (urlData && urlTs >= Math.max(localTs, winTs)) {
      state = { ...state, ...urlData };
    }

    try {
      if (localStorage.getItem('museum_guest_logged_out') === '1') {
        delete state.museum_current_guest;
        delete state.museum_completed_tasks;
        delete state.museum_quest_progress;
      }
    } catch (e) {}

    return state;
  }

  function applySavedTheme(stateObj) {
    const state = stateObj || loadState();
    const theme = state.museum_theme || 'light';
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }
  function saveAll(state, broadcast = true) {
    try {
      Object.keys(state).forEach(k => {
        if (k.startsWith(PREFIX)) {
          localStorage.setItem(k, JSON.stringify(state[k]));
        }
      });
      if (state.museum_theme) {
        localStorage.setItem('museum_theme', JSON.stringify(state.museum_theme));
        localStorage.setItem('theme', state.museum_theme);
      }
    } catch (e) {}

    try {
      window.name = 'MDB:' + JSON.stringify(state);
    } catch (e) {}

    if (broadcast && CHANNEL) {
      try { CHANNEL.postMessage({ type: 'SYNC_UPDATE', state }); } catch (e) {}
    }
  }

  function get(key, fallback = null) {
    const s = loadState();
    return s[key] !== undefined && s[key] !== null ? s[key] : fallback;
  }

  function set(key, val) {
    if (key === 'museum_current_guest' && val) {
      try { localStorage.removeItem('museum_guest_logged_out'); } catch (e) {}
    }
    const s = loadState();
    s[key] = val;
    s.museum_updated_at = Date.now();
    saveAll(s, true);
    if (key === 'museum_theme') applySavedTheme(s);
    attachDataToLinks();
    updateHeaderAuthUI();
  }

  function remove(key) {
    try { localStorage.removeItem(key); } catch (e) {}
    const s = loadState();
    delete s[key];
    s.museum_updated_at = Date.now();

    if (key === 'museum_current_guest') {
      try {
        localStorage.setItem('museum_guest_logged_out', '1');
        localStorage.removeItem('museum_completed_tasks');
        localStorage.removeItem('museum_quest_progress');
      } catch (e) {}
      delete s.museum_completed_tasks;
      delete s.museum_quest_progress;
    }

    saveAll(s, true);
    attachDataToLinks();
    updateHeaderAuthUI();
  }

  function getActiveQuestMeta() {
    const quests = get('museum_quests_list', []);
    const activeId = get('museum_active_quest_id', null);
    if (Array.isArray(quests) && quests.length > 0) {
      const found = quests.find(q => String(q.id) === String(activeId)) || quests[0];
      if (found) return found;
    }
    const tasks = get('museum_custom_tasks', []);
    return {
      id: 'quest-lenina-52',
      title: 'Дом-коммуна на Ленина, 52',
      subtitle: 'КВЕСТ',
      description: 'Приветствую тебя, юный исследователь.\n\nТы оказался в самом необычном доме Свердловска — конструктивистском доме-коммуне. Его строили, как гигантский корабль с воздушными переходами, медпунктом, кафе-столовой и другими необходимыми для жизни советского человека вещами. Сегодня ты сможешь изучить один из корпусов этого дома!\n\nКонструктивизм – это направление в искусстве, архитектуре и дизайне, в первой половине XX века, для которого характерны простота, отсутствие украшений и практичность.\n\nВ 1930-х здесь жили ученые и инженеры, потом десятилетиями работала городская поликлиника, а сегодня здесь живут музей и искусство. Отправляемся в путешествие во времени.',
      tasks: Array.isArray(tasks) ? tasks : []
    };
  }

  function touchGuestActivity() {
    const guest = get('museum_current_guest', null);
    if (!guest || (!guest.name && !guest.email)) return;

    const activeQuest = getActiveQuestMeta();
    const tasks = Array.isArray(activeQuest.tasks) && activeQuest.tasks.length > 0
      ? activeQuest.tasks
      : get('museum_custom_tasks', []);
    const totalStages = Array.isArray(tasks) && tasks.length > 0 ? tasks.length : 10;
    const completedIds = get('museum_completed_tasks', []);
    const log = get('museum_guests_log', []);
    const key = guest.email || guest.name;
    const idx = log.findIndex(g => (g.email || g.name) === key);

    const record = {
      name: guest.name || 'Гость музея',
      email: guest.email || '',
      questTitle: activeQuest.title || 'Дом-коммуна на Ленина, 52',
      completed: Math.min(Array.isArray(completedIds) ? completedIds.length : 0, totalStages),
      total: totalStages,
      online: true,
      lastSeen: Date.now(),
      updatedAt: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    };

    if (idx !== -1) log[idx] = { ...log[idx], ...record };
    else log.unshift(record);

    set('museum_guests_log', log);
  }
  function trimImageForUrl(img) {
    if (!img) return '';
    if (img.startsWith('data:') && img.length > 3500) return '';
    return img;
  }

  function encodeCompactState() {
    const s = loadState();
    const compact = {};
    if (s.museum_updated_at) compact.museum_updated_at = s.museum_updated_at;
    if (s.museum_theme) compact.museum_theme = s.museum_theme;
    if (s.museum_current_guest) compact.museum_current_guest = s.museum_current_guest;
    if (s.museum_admin_auth) compact.museum_admin_auth = s.museum_admin_auth;
    if (s.museum_active_quest_id) compact.museum_active_quest_id = s.museum_active_quest_id;
    if (s.museum_tasks_schema_v3) compact.museum_tasks_schema_v3 = s.museum_tasks_schema_v3;
    if (s.museum_tasks_schema_v4) compact.museum_tasks_schema_v4 = s.museum_tasks_schema_v4;

    if (Array.isArray(s.museum_quests_list) && s.museum_quests_list.length > 0) {
      compact.museum_quests_list = s.museum_quests_list.map(q => ({
        id: q.id,
        title: q.title,
        subtitle: q.subtitle || 'КВЕСТ',
        description: q.description || '',
        tasks: Array.isArray(q.tasks) ? q.tasks.map(t => ({
          id: t.id,
          badge: t.badge,
          title: t.title,
          location: t.location,
          story: t.story,
          image: trimImageForUrl(t.image),
          type: t.type,
          question: t.question,
          options: t.options,
          correctIndex: t.correctIndex,
          correctText: t.correctText,
          popupTitle: t.popupTitle,
          popupText: t.popupText,
          popupImage: trimImageForUrl(t.popupImage)
        })) : []
      }));
    }

    if (Object.keys(compact).length === 0) return '';
    try {
      return btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
    } catch (e) {
      return '';
    }
  }

  function updateHeaderAuthUI() {
    if (window.location.pathname.endsWith('login.html')) return;

    const guest = get('museum_current_guest', null);
    if (!guest || (!guest.name && !guest.email)) return;

    document.querySelectorAll('a.btn-login').forEach(btn => {
      btn.textContent = 'Кабинет';
      btn.setAttribute('href', 'profile.html');
    });

    document.querySelectorAll('a[href^="login.html"]').forEach(link => {
      if (!link.closest('.guest-auth-card')) {
        link.setAttribute('href', 'profile.html');
      }
    });
  }

    function buildFreshUrl(rawHref) {
    if (!rawHref || rawHref.includes('logout=1') || rawHref.startsWith('http') || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
      return rawHref;
    }

    const [base, hash] = rawHref.split('#');
    const [cleanPath, existingQuery] = base.split('?');
    if (!cleanPath.endsWith('.html')) return rawHref;

    const params = new URLSearchParams(existingQuery || '');
    const encoded = encodeCompactState();
    if (encoded) params.set('mdata', encoded);
    else params.delete('mdata');

    const qs = params.toString();
    return `${cleanPath}${qs ? '?' + qs : ''}${hash ? '#' + hash : ''}`;
  }

  function attachDataToLinks() {
    updateHeaderAuthUI();
    document.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute('href');
      const fresh = buildFreshUrl(href);
      if (fresh && fresh !== href) {
        link.setAttribute('href', fresh);
      }
    });
  }

    document.addEventListener('click', (e) => {
    const logoutEl = e.target.closest('.btn-logout, .logout-btn, #logoutBtn, [data-logout], a[href*="logout"]');
    const isLogoutWord = e.target.closest('a, button')?.textContent?.trim().toLowerCase() === 'выйти';
    if (logoutEl || isLogoutWord) {
      e.preventDefault();
      e.stopImmediatePropagation();
      try {
        localStorage.setItem('museum_guest_logged_out', '1');
        localStorage.removeItem('museum_current_guest');
        localStorage.removeItem('museum_completed_tasks');
        localStorage.removeItem('museum_quest_progress');
        window.name = '';
      } catch (err) {}
      window.location.href = 'index.html?logout=1';
      return;
    }


    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const cleanPath = href.split('?')[0].split('#')[0];
    if (!cleanPath.endsWith('.html')) return;

    link.setAttribute('href', buildFreshUrl(href));
  }, true);

  function goTo(url) {
    window.location.href = buildFreshUrl(url);
  }

  function onSync(callback) {
    window.addEventListener('storage', () => {
      applySavedTheme();
      callback();
    });
    if (CHANNEL) {
      CHANNEL.addEventListener('message', (e) => {
        if (e.data?.state) saveAll(e.data.state, false);
        applySavedTheme();
        callback();
      });
    }
  }

  const initialState = loadState();
  applySavedTheme(initialState);

  document.addEventListener('DOMContentLoaded', () => {
    const current = loadState();
    saveAll(current, false);
    applySavedTheme(current);
    touchGuestActivity();
    updateHeaderAuthUI();
    attachDataToLinks();
  });

  return {
    get,
    set,
    remove,
    goTo,
    attachDataToLinks,
    onSync,
    updateHeaderAuthUI,
    touchGuestActivity,
    applySavedTheme,
    getActiveQuestMeta
  };
})();













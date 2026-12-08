document.addEventListener('DOMContentLoaded', () => {
  const Store = window.MuseumSync || {
    get: (k, fb = null) => {
      try { const v = localStorage.getItem(k); return v !== null ? JSON.parse(v) : fb; } catch { return fb; }
    },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    remove: (k) => { try { localStorage.removeItem(k); } catch {} },
    goTo: (url) => { window.location.href = url; },
    onSync: (cb) => window.addEventListener('storage', cb)
  };

  const questMain = document.querySelector('.quest-main') || document.querySelector('main');
  if (!questMain) return;

  const FULL_L52_DESCRIPTION = [
    'Приветствую тебя, юный исследователь.',
    'Ты оказался в самом необычном доме Свердловска — конструктивистском доме-коммуне. Его строили, как гигантский корабль с воздушными переходами, медпунктом, кафе-столовой и другими необходимыми для жизни советского человека вещами. Сегодня ты сможешь изучить один из корпусов этого дома!',
    'Конструктивизм – это направление в искусстве, архитектуре и дизайне, в первой половине XX века, для которого характерны простота, отсутствие украшений и практичность.',
    'В 1930-х здесь жили ученые и инженеры, потом десятилетиями работала городская поликлиника, а сегодня здесь живут музей и искусство. Отправляемся в путешествие во времени.'
  ].join('\n\n');

  const DEFAULT_L52_TASKS = [
    {
      id: 1,
      badge: 'ТОЧКА 01',
      title: 'На улице: фасад на проспекте Ленина',
      location: 'Улица, фасад трёхэтажного корпуса, пр. Ленина, 52',
      story: 'Ты оказался перед трёхэтажным зданием на проспекте Ленина. За твоей спиной — главный двор дома-коммуны с фонтаном. Найди историческую табличку «Больница» (1936 год) на фасаде здания и сделай её фотографию.',
      image: 'task1.jpg',
      type: 'photo',
      question: 'Сфотографируй табличку «Больница» на фасаде здания и прикрепи фото:',
      popupTitle: 'Отлично! Табличка найдена',
      popupText: 'На фасаде сохранилась историческая табличка «Больница». В 1936 году в этом корпусе дома-коммуны открылось медицинское учреждение, которое десятилетиями принимало жителей Свердловска.',
      popupImage: ''
    },
    {
      id: 2,
      badge: 'ТОЧКА 02',
      title: 'Фойе дома-коммуны',
      location: 'Главный холл, 1 этаж',
      story: 'Здорово! Теперь ты оказался в главном холле дома-коммуны. В этом корпусе долгие годы работала поликлиника, а ещё должны были работать прачечная, кафе-столовая и банный цех. Сравни внешний вид холла сейчас и на старом снимке.',
      image: 'task2.jpg',
      type: 'choice',
      question: 'Что раньше находилось в холле там, где сейчас сцена?',
      options: ['Регистратура поликлиники', 'Банный цех', 'Читальный зал', 'Книжный киоск'],
      correctIndex: 0,
      popupTitle: 'Правильно — регистратура!',
      popupText: 'На месте нынешней сцены в главном холле располагалась регистратура поликлиники, куда приходили пациенты со всего района.',
      popupImage: ''
    },
    {
      id: 3,
      badge: 'ТОЧКА 03',
      title: '«Кладовая авангарда»',
      location: 'Выставка «Кладовая авангарда»',
      story: 'А теперь отправимся в «Кладовую авангарда». Это небольшая выставка, которая посвящена нашему зданию. Разглядите экспонаты.',
      image: 'task3.jpg',
      type: 'choice',
      question: 'Какие материалы использовали строители в 1930-е годы и чем украсили дом?',
      options: [
        'Только мрамор и гранитные плиты',
        'Бетон, кирпич и дерево, а для украшения — метлахскую плитку и паркет',
        'Листовую сталь и цветные витражи',
        'Шлакоблоки и керамическую мозаику'
      ],
      correctIndex: 1,
      popupTitle: 'Верно! Кирпич, дерево, метлахская плитка и паркет',
      popupText: 'Здание строилось в 30-е годы прошлого века. Строители использовали бетон, кирпич и древесину. Материалов было мало, поэтому многие старые здания города разбирались на кирпичи. А вот дерево использовали обильно, в том числе и в строительстве перекрытий. В 30-е годы здание постарались украсить, используя метлахскую плитку и паркет.',
      popupImage: ''
    }
  ];
  DEFAULT_L52_TASKS.push(
    {
      id: 4,
      badge: 'ТОЧКА 04',
      title: 'Украшения в фойе',
      location: 'Фойе, 1 этаж',
      story: 'Возвращаемся в фойе. Конструктивисты — люди серьёзные. Они строили дома без декора, строго геометрически. Но всё-таки красивые элементы в здании появились.',
      image: 'task4.jpg',
      type: 'choice',
      question: 'Какими тремя элементами архитекторы всё-таки украсили здание в фойе?',
      options: [
        'Лепниной, позолотой и хрустальными люстрами',
        'Уральскими камнями, метлахской плиткой и росписью на потолке',
        'Резными наличниками, изразцами и гобеленами',
        'Бронзовыми барельефами, мраморными статуями и витражами'
      ],
      correctIndex: 1,
      popupTitle: 'Отлично! Уральские камни, метлахская плитка и роспись на потолке',
      popupText: 'Даже в строгом конструктивистском здании архитекторы добавили выразительные акценты: отделку уральскими камнями, износостойкую метлахскую плитку на полу и художественную роспись на потолке.',
      popupImage: ''
    },
    {
      id: 5,
      badge: 'ТОЧКА 05',
      title: 'Симметричная лестница',
      location: 'Главная лестница корпуса',
      story: 'А теперь пойдём наверх. Это одна из главных лестниц здания. Посмотри на окно рядом со ступеньками — архитекторы сделали его таким высоким, чтобы экономить электричество и впускать максимум солнца. А теперь взгляни наверх.',
      image: 'task5.jpg',
      type: 'choice',
      question: 'Сколько этажей на этой лестнице?',
      options: ['3 этажа', '4 этажа', '6 этажей', '9 этажей'],
      correctIndex: 2,
      popupTitle: 'Верно — 6 этажей!',
      popupText: 'Эта лестница раньше была в жилом шестиэтажном корпусе, поэтому на ней в два раза больше этажей, чем в нашем здании. А напротив есть точно такая же лестница, только она осталась в жилом корпусе. Эти лестницы — симметричная пара, чтобы потоки людей никогда не сталкивались.',
      popupImage: ''
    },
    {
      id: 6,
      badge: 'ТОЧКА 06',
      title: 'Коридор второго этажа',
      location: 'Коридор, 2 этаж',
      story: 'Раньше по этому длинному коридору бегали ребята на прививки и осмотры. А в кабинетах вели приём врачи. Сейчас за каждой дверью скрывается мастерская ремесленников.',
      image: 'task6.jpg',
      type: 'text',
      question: 'Пройдись по коридору и запиши, какие врачи раньше «жили» в этих кабинетах (подсказка на табличках):',
      correctText: 'терапевты, терапевт',
      answer: 'терапевты',
      popupTitle: 'Да, на этом этаже вели приём терапевты!',
      popupText: 'Да, на этом этаже вели приём терапевты. А теперь выгляни из окна: ты видишь корпус № 1. В нём — двухэтажные квартиры со своими внутренними лестницами.',
      popupImage: ''
    }
  );
DEFAULT_L52_TASKS.push(
    {
      id: 7,
      badge: 'ТОЧКА 07',
      title: 'Оранжерея в воздушном переходе',
      location: 'Воздушный переход-оранжерея',
      story: 'А теперь иди вперёд по коридору, чтобы найти переход. Мы оказались в переходе — это один из воздушных коридоров, который связывал здания между собой, чтобы жители могли ходить из корпуса в корпус и не выходить на улицу. Конструктивисты планировали, что переходы будут оранжереями — зелёными зонами внутри здания. Мы воплотили идею архитекторов и поселили в нашу оранжерею животных, которые были неотъемлемой частью квартир и дворов Ленина, 52.',
      image: 'task7.jpg',
      type: 'choice',
      question: 'Какие животные поселились в нашей оранжерее?',
      options: [
        'Попугаи, черепахи и хомяки',
        'Собаки, кошки, канарейки и голуби',
        'Кролики, белки и ежи',
        'Рыбки, лягушки и ящерицы'
      ],
      correctIndex: 1,
      popupTitle: 'Верно! Собаки, кошки, канарейки и голуби',
      popupText: 'Заметил пуделя? Это реальный местный пёсик по имени Топа. Он жил на Ленина, 54. Его хозяйка научила его ходить в магазин за хлебом. Продуктовый располагался в подвале первого корпуса (называли его «Подвальчик»), и Топа почти каждый день бегал за покупками с авоськой.',
      popupImage: ''
    },
    {
      id: 8,
      badge: 'ТОЧКА 08',
      title: 'Двусветный зал (Физиотерапия)',
      location: 'Длинный коридор, дверь с табличкой «Физиотерапия»',
      story: 'А теперь иди по коридору, пока не найдёшь дверь с табличкой «Физиотерапия». По пути можешь изучить архивные снимки этого здания, которые стоят на подоконнике — зал физиотерапии 80-х и зал до реставрации. Вот это пространство тебе нужно найти!',
      image: 'task8.jpg',
      type: 'choice',
      question: 'Почему этот просторный зал с бывшей кафе-столовой называют двусветным?',
      options: [
        'Потому что здесь висели две огромные люстры',
        'Из-за высоких окон на двух этажах',
        'Потому что стены выкрашены в два светлых оттенка',
        'Из-за зеркал напротив друг друга'
      ],
      correctIndex: 1,
      popupTitle: 'Отлично! Вы нашли двусветный зал',
      popupText: 'Это бывшая кафе-столовая и бывший кабинет физиотерапии. Ещё это место называют двусветный зал — из-за высоких окон на двух этажах, которые наполняют пространство дневным светом.',
      popupImage: ''
    },
    {
      id: 9,
      badge: 'ТОЧКА 09',
      title: 'Роспись конца 1930-х годов',
      location: 'Зал с настенной росписью',
      story: 'Найди рисунок, часть которого запечатлена на снимке. На стенах изображены мухоморы, заяц в тюбетейке, мрачная избушка, а на соседней стене — снова «косые» и гражданин в штатском: в белом, с саквояжем. Не Айболит ли?',
      image: 'task9.jpg',
      type: 'choice',
      question: 'Кто создал эту роспись в конце тридцатых годов?',
      options: [
        'Уральские художники Виктор Елисеев и Константин Трофимов',
        'Архитекторы Георгий Валёнков и Евгений Коротков',
        'Художники Виктор Васнецов и Михаил Врубель',
        'Свердловские скульпторы Степан Эрьзя и Иван Шадр'
      ],
      correctIndex: 0,
      popupTitle: 'Верно! Виктор Елисеев и Константин Трофимов',
      popupText: 'Это роспись уральских художников Виктора Елисеева и Константина Трофимова, сделанная в конце тридцатых годов специально для юных посетителей детской поликлиники.',
      popupImage: ''
    },
    {
      id: 10,
      badge: 'ТОЧКА 10',
      title: 'Создатели дома-коммуны',
      location: 'Панно с архитекторами',
      story: 'А теперь давай познакомимся с теми, кто создал это здание! Посмотри на панно и найди имена архитекторов на этикетке.',
      image: 'lenina52.jpg',
      type: 'choice',
      question: 'Кто были архитекторами, создавшими этот дом-коммуну на Ленина, 52?',
      options: [
        'Алексей Щусев и Константин Мельников',
        'Георгий Валёнков и Евгений Коротков',
        'Моисей Гинзбург и Игнатий Милинис',
        'Борис Иофан и Владимир Татлин'
      ],
      correctIndex: 1,
      popupTitle: 'Поздравляем! Георгий Валёнков и Евгений Коротков',
      popupText: 'Именно архитекторы Георгий Валёнков и Евгений Коротков в 1930 году спроектировали этот уникальный жилой комбинат Госпромурала на проспекте Ленина, 52.',
      popupImage: ''
    }
  );  function ensureDefaultQuestInitialized() {
    let quests = Store.get('museum_quests_list', null);
    const schemaUpdated = Store.get('museum_tasks_schema_v5', false);
    const hasOldNine = Array.isArray(quests) && quests.some(q => q.id === 'quest-lenina-52' && (q.tasks || []).length < 10);

    if (!Array.isArray(quests) || quests.length === 0 || !schemaUpdated || hasOldNine) {
      const initialTasks = JSON.parse(JSON.stringify(DEFAULT_L52_TASKS));

      quests = [
        {
          id: 'quest-lenina-52',
          title: 'Дом-коммуна на Ленина, 52',
          subtitle: 'КВЕСТ',
          description: FULL_L52_DESCRIPTION,
          tasks: initialTasks
        }
      ];

      try { window.name = ''; } catch (e) {}
      Store.set('museum_quests_list', quests);
      Store.set('museum_active_quest_id', 'quest-lenina-52');
      Store.set('museum_custom_tasks', initialTasks);
      Store.set('museum_tasks_schema_v5', true);
    }

    const activeId = Store.get('museum_active_quest_id', quests[0].id);
    const activeQuest = quests.find(q => String(q.id) === String(activeId)) || quests[0];
    return activeQuest;
  }

  function getActiveQuestAndTasks() {
    const activeQuest = ensureDefaultQuestInitialized();
    const tasks = Array.isArray(activeQuest.tasks) && activeQuest.tasks.length > 0
      ? activeQuest.tasks
      : DEFAULT_L52_TASKS;
    return { activeQuest, tasks };
  }

  let { activeQuest, tasks } = getActiveQuestAndTasks();

  const progressStorageKey = `museum_progress_${activeQuest.id}`;
  const urlParams = new URLSearchParams(window.location.search);

  if (urlParams.get('reset') === '1') {
    Store.set('museum_completed_tasks', []);
    Store.remove(progressStorageKey);
    if (Store.remove) Store.remove('museum_quest_progress');
    try {
      localStorage.setItem('museum_completed_tasks', '[]');
      localStorage.removeItem(progressStorageKey);
      localStorage.removeItem('museum_quest_progress');
    } catch (e) {}
    urlParams.delete('reset');
  }
  if (urlParams.has('mdata') && window.location.protocol !== 'file:') {
    urlParams.delete('mdata');
  }
  const cleanQuery = urlParams.toString();
  window.history.replaceState({}, '', `${window.location.pathname}${cleanQuery ? '?' + cleanQuery : ''}`);

  const savedQuestState = Store.get(progressStorageKey, null);
  let completedIds = Array.isArray(savedQuestState?.completedIds)
    ? savedQuestState.completedIds
    : Store.get('museum_completed_tasks', []);
  if (!Array.isArray(completedIds)) completedIds = [];

  const validTaskIds = new Set(tasks.map(t => String(t.id)));
  completedIds = [...new Set(completedIds)].filter(id => validTaskIds.has(String(id)));

  let currentIndex = typeof savedQuestState?.currentIndex === 'number'
    ? Math.min(Math.max(0, savedQuestState.currentIndex), Math.max(0, tasks.length - 1))
    : Math.min(completedIds.length, Math.max(0, tasks.length - 1));

  let selectedOptionIndex = null;
  let uploadedPhoto = false;
  let penaltyTimer = null;

  function saveEverywhere(stageIdx) {
    const safeIdx = Math.min(Math.max(0, stageIdx), Math.max(0, tasks.length - 1));
    const activeTask = tasks[safeIdx] || tasks[tasks.length - 1];
    const isFinished = completedIds.length >= tasks.length;

    const completedTitles = completedIds.map(
      id => tasks.find(t => String(t.id) === String(id))?.title || `Точка №${id}`
    );

    const progressObj = {
      questId: activeQuest.id,
      questTitle: activeQuest.title,
      total: tasks.length,
      completedCount: Math.min(completedIds.length, tasks.length),
      currentIndex: safeIdx,
      currentStage: safeIdx + 1,
      currentStageTitle: isFinished ? 'Квест завершён' : activeTask.title,
      completedIds,
      completedTitles
    };

    Store.set(progressStorageKey, progressObj);
    Store.set('museum_completed_tasks', completedIds);
    Store.set('museum_quest_progress', progressObj);

    const currentGuest = Store.get('museum_current_guest', null);
    if (currentGuest && (currentGuest.email || currentGuest.name)) {
      const log = Store.get('museum_guests_log', []);
      const key = currentGuest.email || currentGuest.name;
      const idx = log.findIndex(g => (g.email || g.name) === key);

      const record = {
        name: currentGuest.name,
        email: currentGuest.email || '',
        questTitle: activeQuest.title,
        completed: Math.min(completedIds.length, tasks.length),
        total: tasks.length,
        currentStage: safeIdx + 1,
        currentStageTitle: isFinished ? 'Квест завершён' : activeTask.title,
        online: true,
        updatedAt: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      };

      if (idx !== -1) log[idx] = { ...log[idx], ...record };
      else log.unshift(record);
      Store.set('museum_guests_log', log);
    }

    if (typeof Store.attachDataToLinks === 'function') {
      Store.attachDataToLinks();
    }
  }
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showStageSuccessModal(task, isLastStage, onContinue) {
    const oldModal = document.getElementById('stageSuccessOverlay');
    if (oldModal) oldModal.remove();

    const popupHeading = (task.popupTitle || '').trim() || 'Верно!';
    const popupMessage = (task.popupText || task.successText || '').trim() || 'Отличная работа! Этап успешно пройден, двигаемся дальше по маршруту.';
    const popupImg = (task.popupImage || '').trim();

    const overlay = document.createElement('div');
    overlay.id = 'stageSuccessOverlay';
    overlay.className = 'success-overlay';
    overlay.innerHTML = `
      <div class="success-modal stage-success-modal">
        <div class="success-icon" style="background-color: #16A34A; color: #FFFFFF;">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <span class="badge badge-orange-dashed" style="margin-bottom: 10px;">${escapeHtml(task.badge || 'ЭТАП ПРОЙДЕН')}</span>
        <h2 class="success-title">${escapeHtml(popupHeading)}</h2>
        ${popupImg ? `
          <div class="modal-popup-image-wrap">
            <img src="${popupImg}" alt="${escapeHtml(popupHeading)}">
          </div>
        ` : ''}
        <div class="stage-modal-body">
          <p>${escapeHtml(popupMessage).replace(/\n/g, '<br>')}</p>
        </div>
        <button type="button" class="btn btn-primary success-btn" id="stageNextBtn">
          ${isLastStage ? 'Завершить квест →' : 'Дальше →'}
        </button>
      </div>
    `;

    document.body.appendChild(overlay);

    const nextBtn = document.getElementById('stageNextBtn');
    if (nextBtn) {
      nextBtn.focus();
      nextBtn.addEventListener('click', () => {
        overlay.remove();
        onContinue();
      });
    }
  }

  function showQuestCompleteModal() {
    if (document.getElementById('questCompleteOverlay')) return;

    const shapes = [
      'confetti-rect-yellow',
      'confetti-rect-pink',
      'confetti-circle-purple',
      'confetti-tri-blue',
      'confetti-tri-orange'
    ];

    let confettiHtml = '';
    for (let i = 0; i < 36; i++) {
      const cls = shapes[i % shapes.length];
      const left = Math.round((i * 29 + 7) % 96);
      const top = Math.round((i * 19 + 4) % 72);
      const rotate = (i * 47) % 360;
      confettiHtml += `<span class="confetti-piece ${cls}" style="left:${left}%;top:${top}%;transform:rotate(${rotate}deg);"></span>`;
    }

    const overlay = document.createElement('div');
    overlay.id = 'questCompleteOverlay';
    overlay.className = 'success-overlay';
    overlay.innerHTML = `
      <div class="confetti-layer">${confettiHtml}</div>
      <div class="success-modal">
        <div class="success-icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5.8 11.3 2 22l10.7-3.79"></path>
            <path d="M4 3h.01"></path>
            <path d="M22 8h.01"></path>
            <path d="M15 2h.01"></path>
            <path d="M22 20h.01"></path>
            <path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"></path>
            <path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17"></path>
            <path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"></path>
            <path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"></path>
          </svg>
        </div>
        <h2 class="success-title">Квест «${escapeHtml(activeQuest.title)}» пройден!</h2>
        <p class="success-desc">
          Теперь, юный исследователь, ты чуть больше знаешь о нашем большом доме-коммуне. Если у тебя ещё остались вопросы, заглядывай на сайт:
          <a href="https://m-i-e.ru" target="_blank" rel="noopener noreferrer" class="modal-museum-link">https://m-i-e.ru</a>
          или приходи вместе с родителями на обзорную экскурсию.
        </p>
        <button type="button" class="btn btn-primary success-btn" id="completeGoCabinetBtn">Вернуться в кабинет →</button>
      </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById('completeGoCabinetBtn')?.addEventListener('click', () => {
      saveEverywhere(currentIndex);
      Store.goTo('profile.html');
    });
  }

  function triggerAntiGuessCooldown(submitBtn, seconds = 3) {
    if (!submitBtn) return;
    if (penaltyTimer) clearInterval(penaltyTimer);
    let left = seconds;
    submitBtn.disabled = true;
    submitBtn.textContent = `Подумайте и попробуйте через ${left} сек...`;

    penaltyTimer = setInterval(() => {
      left--;
      if (left <= 0) {
        clearInterval(penaltyTimer);
        penaltyTimer = null;
        submitBtn.disabled = false;
        submitBtn.textContent = 'Ответить';
      } else {
        submitBtn.textContent = `Подумайте и попробуйте через ${left} сек...`;
      }
    }, 1000);
  }

  function isMeaningfulInput(str) {
    if (!str || str.length < 1) return false;
    if (/^\d+$/.test(str)) return true;
    if (str.length < 3) return false;
    if (/^(.)\1+$/.test(str)) return false;
    const junkList = ['qwerty', 'йцукен', 'asdf', 'фыва', 'zxcv', 'ячсм', 'тест', 'test', 'хз', 'не знаю', 'незнаю', 'abc', 'абв'];
    if (junkList.includes(str)) return false;
    const hasLetters = /[а-яa-z]/i.test(str);
    if (!hasLetters) return false;
    if (hasLetters && !/[аеёиоуыэюяaeiouy]/i.test(str)) return false;
    return true;
  }
  function renderStage() {
    if (penaltyTimer) {
      clearInterval(penaltyTimer);
      penaltyTimer = null;
    }

    const latest = getActiveQuestAndTasks();
    activeQuest = latest.activeQuest;
    tasks = latest.tasks;
    if (currentIndex >= tasks.length) currentIndex = Math.max(0, tasks.length - 1);

    const task = tasks[currentIndex];
    const total = tasks.length;
    const doneCount = Math.min(completedIds.length, total);
    const percent = Math.min(100, Math.round((doneCount / total) * 100));
    const letters = ['А', 'Б', 'В', 'Г', 'Д', 'Е'];

    selectedOptionIndex = null;
    uploadedPhoto = false;

    saveEverywhere(currentIndex);

    questMain.innerHTML = `
      <div class="quest-progress-box">
        <div class="quest-progress-top">
          <span>Этап ${currentIndex + 1} из ${total}</span>
          <span class="quest-progress-percent">${percent}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${percent}%;"></div>
        </div>
        <div class="quest-steps-track">
          ${tasks.map((t, i) => {
            const isDone = completedIds.some(id => String(id) === String(t.id));
            const isActive = i === currentIndex;
            const cls = isActive ? 'active' : (isDone ? 'completed' : '');
            return `<button type="button" class="step-dot ${cls}" data-step="${i}">${i + 1}</button>`;
          }).join('')}
        </div>
      </div>

      <div class="quest-info-card">
        ${task.image ? `
          <div class="quest-image-box">
            <img src="${task.image}" alt="${escapeHtml(task.title)}">
          </div>
        ` : ''}
        <div class="quest-meta-row">
          <span class="badge badge-orange-dashed">${escapeHtml(task.badge || `ТОЧКА ${String(currentIndex + 1).padStart(2, '0')}`)}</span>
          <span class="quest-level-label">${escapeHtml(activeQuest.title || 'Ленина, 52')}</span>
        </div>
        <h1 class="quest-point-title">${escapeHtml(task.title)}</h1>
        <div class="quest-location-row">
          <span>📍 ${escapeHtml(task.location || 'Кластер «Л52»')}</span>
        </div>
        <div class="quest-story-text">
          <p>${escapeHtml(task.story || '').replace(/\n/g, '<br>')}</p>
        </div>
      </div>

      <div class="quest-question-card">
        <h2 class="quest-question-title">${escapeHtml(task.question || 'Выполните задание этапа')}</h2>
        <div id="questAnswerArea">
          ${task.type === 'photo' ? `
            <label class="photo-upload-box">
              <input type="file" accept="image/*" id="questPhotoInput" hidden>
              <span>📷 Нажмите, чтобы сделать или загрузить фото</span>
            </label>
            <div id="questPhotoPreview" class="photo-preview-wrap" hidden></div>
          ` : task.type === 'text' ? `
            <input type="text" id="questTextAnswer" class="form-input" placeholder="Введите ваш ответ...">
          ` : `
            <div class="options-list">
              ${(task.options || []).map((opt, idx) => `
                <button type="button" class="option-btn" data-opt="${idx}">
                  <span class="option-letter">${letters[idx] || idx + 1}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>
              `).join('')}
            </div>
          `}
        </div>
        <div class="quest-feedback" id="questFeedback" hidden></div>
        <button type="button" class="btn btn-primary quest-submit-btn" id="questSubmitBtn">Ответить</button>
      </div>
    `;

    questMain.querySelectorAll('.step-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const target = Number(dot.dataset.step);
        if (target <= completedIds.length) {
          currentIndex = target;
          renderStage();
        }
      });
    });

    questMain.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        questMain.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected', 'wrong'));
        btn.classList.add('selected');
        selectedOptionIndex = Number(btn.dataset.opt);
        const fb = document.getElementById('questFeedback');
        if (fb) fb.hidden = true;
      });
    });

    const photoInput = document.getElementById('questPhotoInput');
    photoInput?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file || !file.type.startsWith('image/') || file.size < 1024) return;
      uploadedPhoto = true;
      const preview = document.getElementById('questPhotoPreview');
      if (preview) {
        preview.hidden = false;
        preview.innerHTML = `<img src="${URL.createObjectURL(file)}" alt="Фото гостя">`;
      }
    });

    const textInputEl = document.getElementById('questTextAnswer');
    textInputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('questSubmitBtn')?.click();
      }
    });

    const submitBtn = document.getElementById('questSubmitBtn');
    submitBtn.addEventListener('click', () => {
      const fb = document.getElementById('questFeedback');
      let isCorrect = false;

      const normalize = (str) => String(str || '')
        .trim()
        .toLowerCase()
        .replace(/ё/g, 'е')
        .replace(/[«»"'.,!?—–-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (task.type === 'photo') {
        if (!uploadedPhoto) {
          fb.hidden = false;
          fb.className = 'quest-feedback error';
          fb.textContent = 'Прикрепите настоящую фотографию с места для завершения этапа.';
          return;
        }
        isCorrect = true;
      } else if (task.type === 'text') {
        const inputEl = document.getElementById('questTextAnswer');
        const val = normalize(inputEl?.value);

        if (!val || !isMeaningfulInput(val)) {
          fb.hidden = false;
          fb.className = 'quest-feedback error';
          fb.textContent = 'Введите ответ по заданию (нельзя оставлять поле пустым или вводить случайные символы).';
          inputEl?.classList.add('input-error');
          triggerAntiGuessCooldown(submitBtn, 2);
          return;
        }

        const expectedRaw =
          task.correctText ??
          task.answer ??
          task.correctAnswer ??
          task.rightAnswer ??
          '';

        const expected = normalize(expectedRaw);

        if (!expected) {
          inputEl?.classList.remove('input-error');
          isCorrect = true;
        } else {
          const validVariants = expectedRaw
            .split(/[,;/|]+/)
            .map(s => normalize(s))
            .filter(Boolean);

          const userWords = val.split(/\s+/).filter(Boolean);
          const matched = validVariants.some(variant => {
            if (val === variant) return true;
            if (/^\d+$/.test(variant) && userWords.includes(variant)) return true;
            if (variant.length >= 4 && (val.includes(variant) || (variant.includes(val) && val.length >= 4))) return true;
            const stem = variant.length > 5 ? variant.slice(0, -2) : variant;
            return stem.length >= 4 && userWords.some(w => w.startsWith(stem));
          });

          if (!matched) {
            fb.hidden = false;
            fb.className = 'quest-feedback error';
            fb.textContent = 'Неверный ответ. Изучите подсказки на локации и попробуйте ещё раз!';
            inputEl?.classList.add('input-error');
            triggerAntiGuessCooldown(submitBtn, 3);
            return;
          }

          inputEl?.classList.remove('input-error');
          isCorrect = true;
        }
      } else {
        if (selectedOptionIndex === null) {
          fb.hidden = false;
          fb.className = 'quest-feedback error';
          fb.textContent = 'Выберите один из вариантов ответа.';
          return;
        }
        const optBtns = questMain.querySelectorAll('.option-btn');
        if (selectedOptionIndex === Number(task.correctIndex)) {
          isCorrect = true;
          optBtns[selectedOptionIndex]?.classList.add('correct');
        } else {
          optBtns[selectedOptionIndex]?.classList.add('wrong');
          fb.hidden = false;
          fb.className = 'quest-feedback error';
          fb.textContent = 'Неверный вариант! Следующая попытка откроется через 3 секунды.';
          triggerAntiGuessCooldown(submitBtn, 3);
          return;
        }
      }

      if (isCorrect) {
        if (!completedIds.some(id => String(id) === String(task.id))) {
          completedIds.push(task.id);
        }

        saveEverywhere(currentIndex);

        const newDone = Math.min(completedIds.length, total);
        const newPercent = Math.min(100, Math.round((newDone / total) * 100));
        const topPercentEl = questMain.querySelector('.quest-progress-percent');
        const topFillEl = questMain.querySelector('.progress-fill');
        const activeDot = questMain.querySelector(`.step-dot[data-step="${currentIndex}"]`);
        if (topPercentEl) topPercentEl.textContent = `${newPercent}%`;
        if (topFillEl) topFillEl.style.width = `${newPercent}%`;
        if (activeDot) {
          activeDot.classList.remove('active');
          activeDot.classList.add('completed');
        }

        const isLast = currentIndex + 1 >= tasks.length;
        showStageSuccessModal(task, isLast, () => {
          if (!isLast) {
            currentIndex++;
            renderStage();
          } else {
            saveEverywhere(currentIndex);
            showQuestCompleteModal();
          }
        });
      }
    });
  }

  renderStage();
  if (Store.onSync) Store.onSync(renderStage);
});
































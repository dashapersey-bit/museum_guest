document.addEventListener('DOMContentLoaded', () => {
  const Store = window.MuseumSync || {
    get: (k, fb = null) => {
      try { const v = localStorage.getItem(k); return v !== null ? JSON.parse(v) : fb; } catch { return fb; }
    },
    set: (k, v) => {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
    },
    goTo: (url) => { window.location.href = url; }
  };

  const auth = Store.get('museum_admin_auth', null);
  if (auth !== 'true' && auth !== true) {
    Store.goTo('admin.html');
    return;
  }

  const editorList = document.getElementById('tasksEditorList') || document.querySelector('.tasks-editor-list');
  if (!editorList) return;

  const questSelect = document.getElementById('questSelect');
  const createNewQuestBtn = document.getElementById('createNewQuestBtn');
  const questTitleInput = document.getElementById('questTitleInput');
  const questDescInput = document.getElementById('questDescInput');
  const setActiveQuestBtn = document.getElementById('setActiveQuestBtn');
  const deleteQuestBtn = document.getElementById('deleteQuestBtn');
  const editorQuestHeading = document.getElementById('editorQuestHeading');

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
  );
  function loadQuestsState() {
    let quests = Store.get('museum_quests_list', null);
    const schemaUpdated = Store.get('museum_tasks_schema_v4', false);

    if (!Array.isArray(quests) || quests.length === 0 || !schemaUpdated) {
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

      Store.set('museum_quests_list', quests);
      Store.set('museum_active_quest_id', 'quest-lenina-52');
      Store.set('museum_custom_tasks', initialTasks);
      Store.set('museum_tasks_schema_v3', true);
    }

    let activeQuestId = Store.get('museum_active_quest_id', quests[0].id);
    if (!quests.some(q => String(q.id) === String(activeQuestId))) {
      activeQuestId = quests[0].id;
      Store.set('museum_active_quest_id', activeQuestId);
    }

    return { quests, activeQuestId };
  }

  let { quests, activeQuestId } = loadQuestsState();
  let editingQuestId = activeQuestId;

  function getEditingQuest() {
    return quests.find(q => String(q.id) === String(editingQuestId)) || quests[0];
  }

  function escapeAttr(str) {
    return String(str || '').replace(/"/g, '&quot;');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function persistAll(showToast = true, toastMessage = '✓ Все изменения сохранены и отображаются у гостей!') {
    quests.forEach(q => {
      if (!Array.isArray(q.tasks)) q.tasks = [];
      q.tasks.forEach((t, i) => {
        t.badge = `ТОЧКА ${String(i + 1).padStart(2, '0')}`;
        if (t.type === 'text') {
          const cleanAns = (t.correctText || t.answer || '').trim();
          t.correctText = cleanAns;
          t.answer = cleanAns;
        }
      });
    });

    const activeQuest = quests.find(q => String(q.id) === String(activeQuestId)) || quests[0];
    activeQuestId = activeQuest.id;

    Store.set('museum_quests_list', quests);
    Store.set('museum_active_quest_id', activeQuestId);
    Store.set('museum_custom_tasks', activeQuest.tasks);
    Store.set('museum_tasks_schema_v3', true);

    if (typeof Store.attachDataToLinks === 'function') {
      Store.attachDataToLinks();
    }

    if (showToast) {
      let toast = document.getElementById('globalSaveToast') || document.querySelector('.global-save-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'globalSaveToast';
        toast.className = 'global-save-toast';
        editorList.parentElement.appendChild(toast);
      }
      toast.textContent = toastMessage;
      toast.hidden = false;
      clearTimeout(toast._hideTimer);
      toast._hideTimer = setTimeout(() => { toast.hidden = true; }, 3200);
    }
  }
  function renderQuestMetaUI() {
    const q = getEditingQuest();
    if (!q) return;

    if (editorQuestHeading) {
      editorQuestHeading.textContent = q.title || 'Новый квест';
    }

    if (questSelect) {
      questSelect.innerHTML = quests.map(item => {
        const isCurrentActive = String(item.id) === String(activeQuestId);
        const selectedAttr = String(item.id) === String(q.id) ? 'selected' : '';
        return `<option value="${escapeAttr(item.id)}" ${selectedAttr}>${escapeHtml(item.title)} (${(item.tasks || []).length} эт.)${isCurrentActive ? ' — Активен у гостей' : ''}</option>`;
      }).join('');
    }

    if (questTitleInput) questTitleInput.value = q.title || '';
    if (questDescInput) questDescInput.value = q.description || '';

    const isCurrentActive = String(q.id) === String(activeQuestId);
    if (setActiveQuestBtn) {
      setActiveQuestBtn.textContent = isCurrentActive
        ? '✓ Сейчас активен для гостей'
        : 'Сделать активным для гостей';
      setActiveQuestBtn.classList.toggle('is-active', isCurrentActive);
    }

    if (deleteQuestBtn) {
      deleteQuestBtn.hidden = quests.length <= 1;
    }
  }

  function renderEditor() {
    renderQuestMetaUI();
    const currentQuest = getEditingQuest();
    const tasks = currentQuest.tasks || [];

    editorList.innerHTML = tasks.map((task, idx) => {
      const textAnswerValue = task.correctText || task.answer || '';
      const popupTitleValue = task.popupTitle || '';
      const popupTextValue = task.popupText || task.successText || '';

      return `
        <article class="editor-stage-card" data-index="${idx}">
          <div class="editor-stage-header">
            <span class="editor-stage-num">Этап ${idx + 1}</span>
            ${tasks.length > 1 ? `<button type="button" class="btn-delete-stage" data-del="${idx}">Удалить этап</button>` : ''}
          </div>

          <input type="text" class="editor-pill-input field-title" value="${escapeAttr(task.title)}" placeholder="Название точки">
          <input type="text" class="editor-pill-input field-location" value="${escapeAttr(task.location)}" placeholder="Локация (например: 2 этаж, галерея)">
          <textarea class="editor-textarea field-story" placeholder="Историческая справка / текст задания для гостя...">${escapeHtml(task.story)}</textarea>

          <div class="editor-media-row">
            <div class="editor-thumb-box">
              ${task.image ? `<img src="${task.image}" alt="Превью">` : 'Нет фото'}
            </div>
            <div class="editor-media-controls">
              <label class="btn-upload-photo">
                Загрузить фото задания
                <input type="file" accept="image/*" class="field-photo-file" hidden>
              </label>
              ${task.image ? `<button type="button" class="btn-remove-photo">Удалить фото</button>` : ''}
            </div>
          </div>

          <input type="text" class="editor-pill-input field-question" value="${escapeAttr(task.question)}" placeholder="Текст вопроса для гостя">

          <div class="answer-type-switch">
            <button type="button" class="type-chip ${task.type === 'choice' || !task.type ? 'active' : ''}" data-type="choice">Выбор ответа</button>
            <button type="button" class="type-chip ${task.type === 'text' ? 'active' : ''}" data-type="text">Ввод текста</button>
            <button type="button" class="type-chip ${task.type === 'photo' ? 'active' : ''}" data-type="photo">Фото-отчёт</button>
          </div>

          ${task.type === 'photo' ? `
            <div class="editor-photo-hint">Гость должен будет сделать или прикрепить фотографию на этом этапе.</div>
          ` : task.type === 'text' ? `
            <div class="form-group">
              <label class="form-label" style="font-size:12px;color:var(--accent-orange);">Правильные варианты ответа (через запятую):</label>
              <input type="text" class="editor-pill-input field-correct-text" value="${escapeAttr(textAnswerValue)}" placeholder="Например: терапевты">
            </div>
          ` : `
            <div class="editor-options-list">
              ${(task.options || ['Вариант 1', 'Вариант 2', 'Вариант 3', 'Вариант 4']).map((opt, oIdx) => `
                <div class="editor-option-row">
                  <button type="button" class="radio-circle-btn ${Number(task.correctIndex) === oIdx ? 'checked' : ''}" data-correct="${oIdx}" title="Отметить как правильный"></button>
                  <input type="text" class="editor-pill-input field-option" data-opt-idx="${oIdx}" value="${escapeAttr(opt)}" placeholder="Вариант ${oIdx + 1}">
                </div>
              `).join('')}
            </div>
          `}

          <div class="editor-popup-box">
            <div class="editor-popup-badge">✨ Всплывающее окно при правильном ответе</div>
            <input type="text" class="editor-pill-input field-popup-title" value="${escapeAttr(popupTitleValue)}" placeholder="Заголовок окна (например: Верно! Это регистратура)">
            <textarea class="editor-textarea field-popup-text" placeholder="Исторический факт или пояснение, которое увидит гость после верного ответа...">${escapeHtml(popupTextValue)}</textarea>
            <div class="editor-media-row">
              <div class="editor-thumb-box">
                ${task.popupImage ? `<img src="${task.popupImage}" alt="Фото в окне">` : 'Без фото'}
              </div>
              <div class="editor-media-controls">
                <label class="btn-upload-photo">
                  Фото для всплывающего окна
                  <input type="file" accept="image/*" class="field-popup-photo-file" hidden>
                </label>
                ${task.popupImage ? `<button type="button" class="btn-remove-popup-photo">Удалить фото окна</button>` : ''}
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
    editorList.querySelectorAll('.editor-stage-card').forEach(card => {
      const idx = Number(card.dataset.index);
      const task = tasks[idx];

      card.querySelector('.field-title')?.addEventListener('input', e => { task.title = e.target.value; persistAll(false); });
      card.querySelector('.field-location')?.addEventListener('input', e => { task.location = e.target.value; persistAll(false); });
      card.querySelector('.field-story')?.addEventListener('input', e => { task.story = e.target.value; persistAll(false); });
      card.querySelector('.field-question')?.addEventListener('input', e => { task.question = e.target.value; persistAll(false); });
      card.querySelector('.field-correct-text')?.addEventListener('input', e => {
        task.correctText = e.target.value;
        task.answer = e.target.value;
        persistAll(false);
      });

      card.querySelector('.field-popup-title')?.addEventListener('input', e => {
        task.popupTitle = e.target.value;
        persistAll(false);
      });

      card.querySelector('.field-popup-text')?.addEventListener('input', e => {
        task.popupText = e.target.value;
        persistAll(false);
      });

      card.querySelectorAll('.field-option').forEach(inp => {
        inp.addEventListener('input', e => {
          const oIdx = Number(inp.dataset.optIdx);
          if (!Array.isArray(task.options)) task.options = ['', '', '', ''];
          task.options[oIdx] = e.target.value;
          persistAll(false);
        });
      });

      card.querySelectorAll('.radio-circle-btn').forEach(radio => {
        radio.addEventListener('click', () => {
          task.correctIndex = Number(radio.dataset.correct);
          persistAll(true, '✓ Правильный вариант ответа обновлён!');
          renderEditor();
        });
      });

      card.querySelectorAll('.type-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          task.type = chip.dataset.type;
          if (task.type === 'choice' && (!task.options || task.options.length === 0)) {
            task.options = ['Вариант А', 'Вариант Б', 'Вариант В', 'Вариант Г'];
            task.correctIndex = 0;
          }
          persistAll(true, '✓ Формат ответа изменён!');
          renderEditor();
        });
      });

      card.querySelector('.field-photo-file')?.addEventListener('change', e => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          task.image = reader.result;
          persistAll(true, '✓ Фотография задания загружена!');
          renderEditor();
        };
        reader.readAsDataURL(file);
      });

      card.querySelector('.btn-remove-photo')?.addEventListener('click', () => {
        task.image = '';
        persistAll(true, '✓ Фотография задания удалена');
        renderEditor();
      });

      card.querySelector('.field-popup-photo-file')?.addEventListener('change', e => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          task.popupImage = reader.result;
          persistAll(true, '✓ Фотография для всплывающего окна загружена!');
          renderEditor();
        };
        reader.readAsDataURL(file);
      });

      card.querySelector('.btn-remove-popup-photo')?.addEventListener('click', () => {
        task.popupImage = '';
        persistAll(true, '✓ Фотография окна удалена');
        renderEditor();
      });

      card.querySelector('.btn-delete-stage')?.addEventListener('click', () => {
        tasks.splice(idx, 1);
        persistAll(true, '✓ Этап удалён');
        renderEditor();
      });
    });
  }

  questSelect?.addEventListener('change', (e) => {
    editingQuestId = e.target.value;
    renderEditor();
  });

  questTitleInput?.addEventListener('input', (e) => {
    const q = getEditingQuest();
    if (!q) return;
    q.title = e.target.value;
    if (editorQuestHeading) editorQuestHeading.textContent = q.title || 'Новый квест';
    persistAll(false);
    const opt = questSelect?.querySelector(`option[value="${q.id}"]`);
    if (opt) {
      const isAct = String(q.id) === String(activeQuestId);
      opt.textContent = `${q.title || 'Без названия'} (${(q.tasks || []).length} эт.)${isAct ? ' — Активен у гостей' : ''}`;
    }
  });

  questDescInput?.addEventListener('input', (e) => {
    const q = getEditingQuest();
    if (!q) return;
    q.description = e.target.value;
    persistAll(false);
  });

  createNewQuestBtn?.addEventListener('click', () => {
    const newId = 'quest-' + Date.now();
    const newQuest = {
      id: newId,
      title: `Новый квест №${quests.length + 1}`,
      subtitle: 'КВЕСТ',
      description: 'Добро пожаловать в новый музейный маршрут! Выполняйте задания на точках и открывайте интересные факты.',
      tasks: [
        {
          id: Date.now() + 1,
          badge: 'ТОЧКА 01',
          title: 'Первая точка маршрута',
          location: 'Кластер «Л52»',
          story: 'Описание первой локации нового квеста.',
          image: 'lenina52.jpg',
          type: 'choice',
          question: 'Выберите правильный ответ на вопрос этапа:',
          options: ['Вариант А', 'Вариант Б', 'Вариант В', 'Вариант Г'],
          correctIndex: 0,
          popupTitle: 'Верно! Первый этап пройден',
          popupText: 'Отличное начало! Здесь можно написать подробный исторический комментарий после правильного ответа гостя.',
          popupImage: ''
        }
      ]
    };

    quests.push(newQuest);
    editingQuestId = newId;
    activeQuestId = newId;
    persistAll(true, '✓ Новый квест создан и назначен активным для гостей!');
    renderEditor();
  });

  setActiveQuestBtn?.addEventListener('click', () => {
    const q = getEditingQuest();
    if (!q) return;
    activeQuestId = q.id;
    persistAll(true, `✓ Квест «${q.title}» теперь отображается у гостей!`);
    renderEditor();
  });

  deleteQuestBtn?.addEventListener('click', () => {
    if (quests.length <= 1) return;
    const idx = quests.findIndex(q => String(q.id) === String(editingQuestId));
    if (idx === -1) return;
    quests.splice(idx, 1);
    editingQuestId = quests[0].id;
    if (!quests.some(q => String(q.id) === String(activeQuestId))) {
      activeQuestId = quests[0].id;
    }
    persistAll(true, '✓ Квест удалён');
    renderEditor();
  });

  renderEditor();

  document.querySelector('.btn-add-task')?.addEventListener('click', () => {
    const q = getEditingQuest();
    if (!q) return;
    if (!Array.isArray(q.tasks)) q.tasks = [];

    q.tasks.push({
      id: Date.now(),
      badge: `ТОЧКА ${String(q.tasks.length + 1).padStart(2, '0')}`,
      title: `Новая точка ${q.tasks.length + 1}`,
      location: 'Кластер «Л52»',
      story: 'Описание новой локации маршрута.',
      image: 'lenina52.jpg',
      type: 'choice',
      question: 'Новый вопрос этапа?',
      options: ['Вариант 1', 'Вариант 2', 'Вариант 3', 'Вариант 4'],
      correctIndex: 0,
      popupTitle: 'Верно! Этап пройден',
      popupText: 'Подробный комментарий, который появится во всплывающем окне после правильного ответа.',
      popupImage: ''
    });

    persistAll(true, '✓ Новый этап добавлен в квест!');
    renderEditor();
  });

  document.querySelector('.btn-save-all')?.addEventListener('click', () => {
    persistAll(true, '✓ Все изменения сохранены и отображаются у гостей!');
  });
});








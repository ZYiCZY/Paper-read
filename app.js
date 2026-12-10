/* ==========================================================================
   PaperCraft — Interactive Application Logic (Vanilla JS)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    CHECKLIST: 'papercraft_checklist_v1',
    NOTES: 'papercraft_notes_v1',
    QUIZ_BEST: 'papercraft_quiz_best_v1',
    TAGS: 'papercraft_tags_v1',
    CUSTOM_PAPER: 'papercraft_custom_paper_v1',
    AI_QUIZ: 'papercraft_ai_quiz_v1',
    QUESTS: 'papercraft_quests_v1'
  };

  /* ------------------------------------------------------------------------
     App State
     ------------------------------------------------------------------------ */
  const state = {
    activePassId: 'pass1',
    activeImradId: 'abstract',
    customPaper: loadJSON(STORAGE_KEYS.CUSTOM_PAPER, null),
    aiQuizOverrides: loadJSON(STORAGE_KEYS.AI_QUIZ, {}),
    quests: loadJSON(STORAGE_KEYS.QUESTS, {}),
    activePaperId: PAPERS_DATA[0].id,
    showTranslation: false,
    guidedMode: true,
    guidedStepIndex: 0,
    checklist: loadJSON(STORAGE_KEYS.CHECKLIST, {}),
    tags: loadJSON(STORAGE_KEYS.TAGS, {}),
    quizBest: loadJSON(STORAGE_KEYS.QUIZ_BEST, {}),
    quizIndex: 0,
    quizAnswers: {},
    quizFinished: false,
    signpostCategory: 'all',
    signpostQuery: '',
    timerMinutes: 10,
    timerRemaining: 600,
    timerRunning: false,
    timerInterval: null
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  /* ------------------------------------------------------------------------
     Toast Notification
     ------------------------------------------------------------------------ */
  let toastTimeout = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ------------------------------------------------------------------------
     Scroll Progress & Navigation
     ------------------------------------------------------------------------ */
  function initScrollAndNav() {
    const progressEl = document.getElementById('scrollProgress');
    const navLinks = document.getElementById('navLinks');
    const mobileBtn = document.getElementById('mobileMenuBtn');

    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressEl.style.width = `${pct}%`;
    }, { passive: true });

    mobileBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Diagnostic Quick-Jump Buttons
    document.querySelectorAll('.diagnostic-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetSelector = btn.dataset.jump;
        const action = btn.dataset.action;
        if (action === 'pass1') {
          state.activePassId = 'pass1';
          renderThreePass();
        } else if (action === 'lab-dissect') {
          const paper = getActivePaper();
          const firstDissectKey = Object.keys(paper.dissections)[0];
          if (firstDissectKey) showDissection(firstDissectKey);
        }
        const targetEl = document.querySelector(targetSelector);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Hero Stats Overview
     ------------------------------------------------------------------------ */
  function updateHeroStats() {
    const totalChecklist = THREE_PASS_DATA.reduce((sum, p) => sum + p.checklist.length, 0);
    const doneChecklist = Object.values(state.checklist).filter(Boolean).length;
    document.getElementById('statChecklist').textContent = `${doneChecklist} / ${totalChecklist}`;

    const bestScores = Object.values(state.quizBest);
    const bestEl = document.getElementById('statQuizBest');
    if (bestScores.length > 0) {
      const maxPct = Math.max(...bestScores);
      bestEl.textContent = `${maxPct}%`;
    } else {
      bestEl.textContent = '--';
    }

    const noteFields = ['noteTitle', 'noteVenue', 'noteCategory', 'noteContext', 'noteContributions', 'noteCorrectness', 'noteClarity'];
    const filledCount = noteFields.filter((id) => {
      const el = document.getElementById(id);
      return el && el.value.trim().length > 0;
    }).length;
    document.getElementById('statNotes').textContent = `${filledCount} / ${noteFields.length} 欄`;
  }

  /* ------------------------------------------------------------------------
     Section 1: Three-Pass Method
     ------------------------------------------------------------------------ */
  function renderThreePass() {
    const tabsEl = document.getElementById('passTabs');
    const panelEl = document.getElementById('passPanel');

    tabsEl.innerHTML = THREE_PASS_DATA.map((p) => {
      const done = p.checklist.filter((c) => state.checklist[c.id]).length;
      const isActive = p.id === state.activePassId;
      return `
        <button type="button" class="pass-tab ${isActive ? 'active' : ''}" data-pass="${p.id}" role="tab" aria-selected="${isActive}">
          <div class="pass-tab-meta">
            <span>${p.badge} · ${p.duration}</span>
            <span>${done}/${p.checklist.length}</span>
          </div>
          <div class="pass-tab-title">${p.title.split('：')[0]}：${p.title.split('：')[1].split('（')[0]}</div>
          <div class="pass-tab-desc">${p.shortDesc}</div>
        </button>
      `;
    }).join('');

    tabsEl.querySelectorAll('.pass-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activePassId = btn.dataset.pass;
        renderThreePass();
      });
    });

    const active = THREE_PASS_DATA.find((p) => p.id === state.activePassId) || THREE_PASS_DATA[0];
    const doneCount = active.checklist.filter((c) => state.checklist[c.id]).length;

    panelEl.innerHTML = `
      <div>
        <div class="section-eyebrow">${active.badge} · 建議耗時 ${active.duration}</div>
        <h3 style="font-family:var(--font-serif); font-size:1.4rem; margin-bottom:8px;">${active.title}</h3>
        <div class="pass-goal-box"><strong>核心目標：</strong>${active.goal.replace(/^目標：/, '')}</div>
        <h4 style="font-size:0.92rem; margin-bottom:10px; color:var(--navy-700);">實戰執行心法</h4>
        <ul class="pass-tips-list">
          ${active.tips.map((t) => `<li>${t}</li>`).join('')}
        </ul>
      </div>
      <div class="checklist-box">
        <div class="checklist-header">
          <h4>本階段實戰檢核清單</h4>
          <span class="checklist-count">${doneCount} / ${active.checklist.length} 完成</span>
        </div>
        <div>
          ${active.checklist.map((item) => {
            const checked = Boolean(state.checklist[item.id]);
            return `
              <label class="checklist-item ${checked ? 'done' : ''}">
                <input type="checkbox" data-check-id="${item.id}" ${checked ? 'checked' : ''} />
                <span>${item.text}</span>
              </label>
            `;
          }).join('')}
        </div>
      </div>
    `;

    panelEl.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        state.checklist[cb.dataset.checkId] = cb.checked;
        saveJSON(STORAGE_KEYS.CHECKLIST, state.checklist);
        renderThreePass();
        updateHeroStats();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Section 2: IMRaD Anatomy
     ------------------------------------------------------------------------ */
  function renderImrad() {
    const navEl = document.getElementById('imradNav');
    const detailEl = document.getElementById('imradDetail');

    navEl.innerHTML = IMRAD_DATA.map((sec) => {
      const isActive = sec.id === state.activeImradId;
      return `
        <button type="button" class="imrad-btn ${isActive ? 'active' : ''}" data-imrad="${sec.id}" role="tab" aria-selected="${isActive}">
          <span class="imrad-btn-name">${sec.name}</span>
          <span class="imrad-btn-tag">${sec.tag}</span>
        </button>
      `;
    }).join('');

    navEl.querySelectorAll('.imrad-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeImradId = btn.dataset.imrad;
        renderImrad();
      });
    });

    const active = IMRAD_DATA.find((s) => s.id === state.activeImradId) || IMRAD_DATA[0];
    detailEl.innerHTML = `
      <div class="imrad-detail-header">
        <div>
          <h3>${active.name} <span style="font-weight:400; font-size:1rem; color:var(--text-secondary);">｜${active.zhName}</span></h3>
        </div>
        <span class="imrad-badge">${active.tag}</span>
      </div>
      <p style="margin-bottom:22px; color:var(--text-secondary);">${active.purpose}</p>
      <div class="imrad-grid">
        <div class="imrad-block">
          <h4>閱讀時必問的關鍵問題</h4>
          <ul class="imrad-questions">
            ${active.questions.map((q) => `<li>${q}</li>`).join('')}
          </ul>
        </div>
        <div class="imrad-block">
          <h4>常見英文訊號詞（Signposts）</h4>
          <div class="signpost-chips">
            ${active.signposts.map((sp) => `
              <div class="signpost-example">
                <span class="signpost-en">"${sp.en}"</span>
                <span class="signpost-zh">${sp.zh}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Section 3: Interactive Paper Reading Lab + Custom Importer + Quests
     ------------------------------------------------------------------------ */
  function getAllPapers() {
    return state.customPaper ? [...PAPERS_DATA, state.customPaper] : [...PAPERS_DATA];
  }

  function getActivePaper() {
    const all = getAllPapers();
    return all.find((p) => p.id === state.activePaperId) || all[0];
  }

  function getPaperQuest(paperId) {
    if (!state.quests[paperId]) {
      state.quests[paperId] = { visited: [], inspected: [], quizPassed: false, unlocked: [] };
    }
    return state.quests[paperId];
  }

  function recordQuestProgress(type, key) {
    const paper = getActivePaper();
    const q = getPaperQuest(paper.id);
    if (type === 'visit' && key && !q.visited.includes(key)) {
      q.visited.push(key);
    } else if (type === 'inspect' && key && !q.inspected.includes(key)) {
      q.inspected.push(key);
    } else if (type === 'quizPassed') {
      q.quizPassed = true;
    }

    const paperTags = state.tags[paper.id] || {};
    const tagCount = Object.values(paperTags).filter(Boolean).length;
    const visitTarget = Math.min(3, paper.paragraphs.length);

    const checks = [
      { id: 'q1', done: q.visited.length >= visitTarget, msg: '🎉 完成關卡 1：Pass 1 鳥瞰偵查 (+25 XP)！' },
      { id: 'q2', done: q.inspected.length >= 2, msg: '🎉 完成關卡 2：長難句／詞彙破譯 (+25 XP)！' },
      { id: 'q3', done: tagCount >= 2, msg: '🎉 完成關卡 3：結構獵人標記 (+25 XP)！' },
      { id: 'q4', done: Boolean(q.quizPassed), msg: '🏆 完成關卡 4：精熟度測驗通關 (+25 XP)！' }
    ];

    checks.forEach((c) => {
      if (c.done && !q.unlocked.includes(c.id)) {
        q.unlocked.push(c.id);
        showToast(c.msg);
      }
    });

    saveJSON(STORAGE_KEYS.QUESTS, state.quests);
    renderQuestBar();
  }

  function renderQuestBar() {
    const barEl = document.getElementById('questBar');
    if (!barEl) return;
    const paper = getActivePaper();
    const q = getPaperQuest(paper.id);
    const paperTags = state.tags[paper.id] || {};
    const tagCount = Object.values(paperTags).filter(Boolean).length;
    const visitTarget = Math.min(3, paper.paragraphs.length);

    const steps = [
      {
        title: '關卡 1｜Pass 1 鳥瞰',
        sub: `導讀瀏覽 ${Math.min(q.visited.length, visitTarget)}/${visitTarget} 段`,
        done: q.visited.length >= visitTarget
      },
      {
        title: '關卡 2｜長難句破譯',
        sub: `點擊解析 ${Math.min(q.inspected.length, 2)}/2 次`,
        done: q.inspected.length >= 2
      },
      {
        title: '關卡 3｜結構獵人',
        sub: `貼段落標籤 ${Math.min(tagCount, 2)}/2 個`,
        done: tagCount >= 2
      },
      {
        title: '關卡 4｜精熟通關',
        sub: q.quizPassed ? '測驗已達 60% 以上' : '完成下方測驗 ≥60%',
        done: Boolean(q.quizPassed)
      }
    ];

    const xp = steps.filter((s) => s.done).length * 25;
    let rank = '文獻新手';
    if (xp === 100) rank = '精熟大師 🏆';
    else if (xp >= 75) rank = '批判學者';
    else if (xp >= 50) rank = '結構獵人';
    else if (xp >= 25) rank = '初階探險者';

    barEl.innerHTML = `
      <div class="quest-bar-top">
        <div class="quest-rank-group">
          <span class="quest-rank-badge">${rank}</span>
          <strong style="font-size:0.92rem;">本篇攻略任務：${paper.shortLabel}</strong>
        </div>
        <span class="quest-xp-text">${xp} / 100 XP</span>
      </div>
      <div class="quest-progress-track">
        <div class="quest-progress-fill" style="width:${xp}%;"></div>
      </div>
      <div class="quest-steps">
        ${steps.map((s) => `
          <div class="quest-step ${s.done ? 'done' : ''}">
            <span class="quest-check">${s.done ? '✓' : ''}</span>
            <div>
              <div style="font-weight:600;">${s.title}</div>
              <div style="font-size:0.75rem; opacity:0.82;">${s.sub}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function initCustomImporter() {
    const drawer = document.getElementById('importerDrawer');
    const openBtn = document.getElementById('openImporterBtn');
    const closeBtn = document.getElementById('closeImporterBtn');
    const dropzone = document.getElementById('pdfDropzone');
    const fileInput = document.getElementById('pdfFileInput');
    const statusEl = document.getElementById('pdfStatus');
    const titleInput = document.getElementById('customPaperTitle');
    const textInput = document.getElementById('customPaperText');
    const parseBtn = document.getElementById('parseCustomPaperBtn');
    const clearBtn = document.getElementById('clearCustomInputBtn');

    if (!drawer || !openBtn) return;

    const heroUploadBtn = document.getElementById('heroUploadBtn');
    if (heroUploadBtn) {
      heroUploadBtn.addEventListener('click', () => {
        drawer.classList.add('open');
        document.getElementById('reading-lab').scrollIntoView({ behavior: 'smooth' });
      });
    }

    openBtn.addEventListener('click', () => {
      drawer.classList.toggle('open');
    });

    closeBtn.addEventListener('click', () => {
      drawer.classList.remove('open');
    });

    async function handleUploadedFile(file) {
      if (!file) return;
      const nameNoExt = file.name.replace(/\.(pdf|txt)$/i, '');
      statusEl.textContent = `正在解析「${file.name}」...`;
      try {
        let extracted = '';
        if (/\.pdf$/i.test(file.name)) {
          extracted = await extractTextFromPdfFile(file);
        } else {
          extracted = await file.text();
        }
        titleInput.value = nameNoExt;
        textInput.value = extracted;
        statusEl.textContent = `✓ 成功擷取 ${extracted.length.toLocaleString()} 字元！正在載入互動精讀室...`;
        loadCustomPaperIntoLab(nameNoExt, extracted, `檔案匯入：${file.name}`);
      } catch (err) {
        statusEl.textContent = `⚠ ${err.message || '檔案解析失敗，請改用貼上文字模式。'}`;
      }
    }

    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleUploadedFile(e.target.files[0]);
      }
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleUploadedFile(e.dataTransfer.files[0]);
      }
    });

    parseBtn.addEventListener('click', () => {
      const raw = textInput.value.trim();
      if (raw.length < 60) {
        statusEl.textContent = '⚠ 請貼上至少 60 字以上的英文論文段落，或先上傳 PDF 檔。';
        return;
      }
      loadCustomPaperIntoLab(titleInput.value.trim(), raw, '貼上英文論文匯入');
    });

    clearBtn.addEventListener('click', () => {
      titleInput.value = '';
      textInput.value = '';
      fileInput.value = '';
      statusEl.textContent = '';
    });
  }

  function loadCustomPaperIntoLab(title, rawText, sourceLabel) {
    const customObj = buildCustomPaperObject({ title, rawText, sourceLabel });
    state.customPaper = customObj;
    saveJSON(STORAGE_KEYS.CUSTOM_PAPER, customObj);

    // Clear previous AI quiz override for custom paper when a new paper is uploaded
    delete state.aiQuizOverrides[customObj.id];
    saveJSON(STORAGE_KEYS.AI_QUIZ, state.aiQuizOverrides);

    state.activePaperId = customObj.id;
    state.guidedStepIndex = 0;
    state.quizIndex = 0;
    state.quizAnswers = {};
    state.quizFinished = false;

    document.getElementById('importerDrawer').classList.remove('open');
    renderPaperSwitcher();
    renderPaperSheet();
    renderMentorGuide();
    resetInspector();
    renderAnnotationsSummary();
    renderQuestBar();
    renderQuiz();
    showToast(`已成功解析「${customObj.title}」！共切分 ${customObj.paragraphs.length} 段並自動出題。`);
  }

  const TAG_LABELS = {
    problem: '痛點',
    method: '方法',
    result: '結果',
    limit: '限制'
  };

  function renderPaperSwitcher() {
    const switcherEl = document.getElementById('paperSwitcher');
    const papers = getAllPapers();
    switcherEl.innerHTML = papers.map((p) => `
      <button type="button" class="paper-switch-btn ${p.id === state.activePaperId ? 'active' : ''}" data-paper="${p.id}">
        ${p.isCustom ? '📄 ' : ''}${p.shortLabel}
      </button>
    `).join('');

    switcherEl.querySelectorAll('.paper-switch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.activePaperId === btn.dataset.paper) return;
        state.activePaperId = btn.dataset.paper;
        state.guidedStepIndex = 0;
        state.quizIndex = 0;
        state.quizAnswers = {};
        state.quizFinished = false;
        renderPaperSwitcher();
        renderPaperSheet();
        renderMentorGuide();
        resetInspector();
        renderAnnotationsSummary();
        renderQuestBar();
        renderQuiz();
        showToast(`已切換至：${getActivePaper().shortLabel}`);
      });
    });
  }

  function renderPaperSheet() {
    const paper = getActivePaper();
    const sheetEl = document.getElementById('paperSheet');
    const paperTags = state.tags[paper.id] || {};

    sheetEl.innerHTML = `
      <div class="paper-meta-row">
        <span>${paper.field}</span>
        <span>${paper.venue}</span>
      </div>
      <h3 class="paper-title">${paper.title}</h3>
      <div class="paper-authors">${paper.authors}</div>
      ${paper.paragraphs.map((para, idx) => {
        const isFocused = state.guidedMode && idx === state.guidedStepIndex;
        const selectedTag = paperTags[para.id] || '';
        return `
          <div class="paper-paragraph ${isFocused ? 'guided-focus' : ''}" id="para-${para.id}" data-para-idx="${idx}">
            <div class="para-header">
              <span class="para-section-tag">${para.section}</span>
              <div class="para-tag-actions" role="group" aria-label="標記段落語意角色">
                ${Object.entries(TAG_LABELS).map(([key, label]) => `
                  <button type="button" class="sem-tag-btn ${selectedTag === key ? 'active' : ''}" data-para-id="${para.id}" data-tag="${key}">
                    ${label}
                  </button>
                `).join('')}
              </div>
            </div>
            <div class="para-text">${para.html}</div>
            ${state.showTranslation ? `<div class="para-translation"><strong>中文參考譯文：</strong>${para.zh}</div>` : ''}
          </div>
        `;
      }).join('')}
    `;

    // Clicking a paragraph focuses it in guided mode
    sheetEl.querySelectorAll('.paper-paragraph').forEach((paraEl) => {
      paraEl.addEventListener('click', (e) => {
        if (e.target.closest('button') || e.target.closest('.vocab-term') || e.target.closest('.dissect-trigger')) {
          return;
        }
        state.guidedStepIndex = Number(paraEl.dataset.paraIdx);
        renderPaperSheet();
        renderMentorGuide();
      });
    });

    // Semantic tagging buttons
    sheetEl.querySelectorAll('.sem-tag-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const paraId = btn.dataset.paraId;
        const tag = btn.dataset.tag;
        if (!state.tags[paper.id]) state.tags[paper.id] = {};
        state.tags[paper.id][paraId] = state.tags[paper.id][paraId] === tag ? '' : tag;
        saveJSON(STORAGE_KEYS.TAGS, state.tags);
        renderPaperSheet();
        renderAnnotationsSummary();
        recordQuestProgress('tag', paraId);
      });
    });

    // Vocab click
    sheetEl.querySelectorAll('.vocab-term').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        clearActiveSpans();
        el.classList.add('active');
        showVocab(el.dataset.vocab);
        recordQuestProgress('inspect', `v:${el.dataset.vocab}`);
      });
    });

    // Dissect sentence click
    sheetEl.querySelectorAll('.dissect-trigger').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        clearActiveSpans();
        el.classList.add('active');
        showDissection(el.dataset.dissect);
        recordQuestProgress('inspect', `d:${el.dataset.dissect}`);
      });
    });
  }

  function clearActiveSpans() {
    document.querySelectorAll('.vocab-term.active, .dissect-trigger.active').forEach((el) => {
      el.classList.remove('active');
    });
  }

  function renderMentorGuide() {
    const paper = getActivePaper();
    const para = paper.paragraphs[state.guidedStepIndex] || paper.paragraphs[0];
    document.getElementById('mentorPassBadge').textContent = para.passTag;
    document.getElementById('mentorStepCounter').textContent = `${state.guidedStepIndex + 1} / ${paper.paragraphs.length}`;
    document.getElementById('mentorGuideTitle').textContent = `${para.section}｜${para.guideTitle}`;
    document.getElementById('mentorGuideText').textContent = para.guideText;

    const prevBtn = document.getElementById('mentorPrevBtn');
    const nextBtn = document.getElementById('mentorNextBtn');
    prevBtn.disabled = state.guidedStepIndex === 0;
    nextBtn.disabled = state.guidedStepIndex === paper.paragraphs.length - 1;

    recordQuestProgress('visit', para.id);
  }

  function resetInspector() {
    document.getElementById('inspectorContent').innerHTML = `
      <p class="inspector-note">
        點擊左側論文中<span class="dissect-trigger">底色畫線的長難句</span>，可展開「主詞 / 動詞 / 受詞 / 修飾子句」結構拆解；點擊<span class="vocab-term">點底線單字</span>，可查看學術語用解釋。
      </p>
    `;
  }

  function showVocab(key) {
    const paper = getActivePaper();
    const item = paper.vocab[key];
    if (!item) return;
    document.getElementById('inspectorContent').innerHTML = `
      <div class="vocab-card-word">${item.word}<span class="vocab-card-pos">${item.pos}</span></div>
      <div style="font-weight:600; color:var(--navy-800); margin-bottom:8px;">${item.meaning}</div>
      <p class="inspector-note"><strong>論文語用解析：</strong>${item.usage}</p>
    `;
  }

  function showDissection(key) {
    const paper = getActivePaper();
    const item = paper.dissections[key];
    if (!item) return;
    document.getElementById('inspectorContent').innerHTML = `
      <div class="clause-legend">
        <span class="clause-s">主詞 S</span>
        <span class="clause-v">動詞 V</span>
        <span class="clause-o">受詞 O</span>
        <span class="clause-m">修飾／子句 M</span>
      </div>
      <div class="dissect-sentence-box">${item.annotatedHtml}</div>
      <p class="inspector-note" style="margin-bottom:8px;"><strong>精準意譯：</strong>${item.translation}</p>
      <p class="inspector-note"><strong>句型破解心法：</strong>${item.takeaway}</p>
    `;
  }

  function renderAnnotationsSummary() {
    const paper = getActivePaper();
    const paperTags = state.tags[paper.id] || {};
    const summaryEl = document.getElementById('annotationsSummary');
    const entries = paper.paragraphs
      .filter((p) => paperTags[p.id])
      .map((p) => ({ section: p.section, tag: paperTags[p.id], id: p.id }));

    if (entries.length === 0) {
      summaryEl.innerHTML = `<p class="inspector-note">在左側各段落右上角點擊「痛點 / 方法 / 結果 / 限制」，建立你的結構化標記。</p>`;
      return;
    }

    summaryEl.innerHTML = entries.map((e) => `
      <div class="annotation-pill">
        <span><strong>${e.section}</strong></span>
        <span class="sem-tag-btn active" data-tag="${e.tag}">${TAG_LABELS[e.tag]}</span>
      </div>
    `).join('');
  }

  function initLabControls() {
    const transCb = document.getElementById('toggleTranslation');
    const guidedCb = document.getElementById('toggleGuided');

    transCb.addEventListener('change', () => {
      state.showTranslation = transCb.checked;
      renderPaperSheet();
    });

    guidedCb.addEventListener('change', () => {
      state.guidedMode = guidedCb.checked;
      renderPaperSheet();
    });

    document.getElementById('mentorPrevBtn').addEventListener('click', () => {
      if (state.guidedStepIndex > 0) {
        state.guidedStepIndex -= 1;
        state.guidedMode = true;
        guidedCb.checked = true;
        renderPaperSheet();
        renderMentorGuide();
        scrollToParagraph(getActivePaper().paragraphs[state.guidedStepIndex].id);
      }
    });

    document.getElementById('mentorNextBtn').addEventListener('click', () => {
      const paper = getActivePaper();
      if (state.guidedStepIndex < paper.paragraphs.length - 1) {
        state.guidedStepIndex += 1;
        state.guidedMode = true;
        guidedCb.checked = true;
        renderPaperSheet();
        renderMentorGuide();
        scrollToParagraph(paper.paragraphs[state.guidedStepIndex].id);
      }
    });

    document.getElementById('syncTagsToNotesBtn').addEventListener('click', () => {
      fillSampleNoteFromActivePaper();
      document.getElementById('notes-toolkit').scrollIntoView({ behavior: 'smooth' });
      showToast('已將當前論文結構帶入 5C 筆記表單！');
    });
  }

  function scrollToParagraph(paraId, highlightForQuiz = false) {
    const el = document.getElementById(`para-${paraId}`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (highlightForQuiz) {
      el.classList.add('quiz-highlight');
      setTimeout(() => el.classList.remove('quiz-highlight'), 2800);
    }
  }

  /* ------------------------------------------------------------------------
     Section 4: Three-Level Comprehension Quiz (Auto + AI JSON Dual Mode)
     ------------------------------------------------------------------------ */
  function getActiveQuiz(paper) {
    const override = state.aiQuizOverrides[paper.id];
    if (Array.isArray(override) && override.length > 0) {
      return { questions: override, isAi: true };
    }
    return { questions: paper.quiz || [], isAi: false };
  }

  function initAiQuizControls() {
    const toggleBtn = document.getElementById('toggleAiQuizDrawerBtn');
    const resetBtn = document.getElementById('resetAutoQuizBtn');
    const drawer = document.getElementById('aiQuizDrawer');
    const copyBtn = document.getElementById('copyAiPromptBtn');
    const importBtn = document.getElementById('importAiQuizBtn');
    const jsonInput = document.getElementById('aiQuizJsonInput');
    const errEl = document.getElementById('aiQuizError');

    if (!toggleBtn || !drawer) return;

    toggleBtn.addEventListener('click', () => {
      drawer.classList.toggle('open');
    });

    copyBtn.addEventListener('click', async () => {
      const paper = getActivePaper();
      const prompt = buildAiQuizPrompt(paper);
      try {
        await navigator.clipboard.writeText(prompt);
        showToast('已複製 AI 出題 Prompt！直接貼給 Gemini / ChatGPT 即可產生題庫 JSON');
      } catch {
        showToast('無法自動複製，請允許剪貼簿權限');
      }
    });

    importBtn.addEventListener('click', () => {
      errEl.textContent = '';
      const paper = getActivePaper();
      try {
        const questions = parseAiQuizJson(jsonInput.value, paper.paragraphs[0]?.id || 'custom-p1');
        state.aiQuizOverrides[paper.id] = questions;
        saveJSON(STORAGE_KEYS.AI_QUIZ, state.aiQuizOverrides);
        state.quizIndex = 0;
        state.quizAnswers = {};
        state.quizFinished = false;
        drawer.classList.remove('open');
        jsonInput.value = '';
        renderQuiz();
        showToast(`✨ 成功匯入 ${questions.length} 道 AI 深度批判測驗題！`);
      } catch (err) {
        errEl.textContent = `解析失敗：${err.message}`;
      }
    });

    resetBtn.addEventListener('click', () => {
      const paper = getActivePaper();
      delete state.aiQuizOverrides[paper.id];
      saveJSON(STORAGE_KEYS.AI_QUIZ, state.aiQuizOverrides);
      state.quizIndex = 0;
      state.quizAnswers = {};
      state.quizFinished = false;
      renderQuiz();
      showToast('已切回預設／自動出題題庫');
    });
  }

  function renderQuiz() {
    const paper = getActivePaper();
    const { questions: quiz, isAi } = getActiveQuiz(paper);
    document.getElementById('quizPaperTitle').textContent = `精熟度檢核：${paper.title}`;
    const subEl = document.getElementById('quizModeSubtitle');
    const resetBtn = document.getElementById('resetAutoQuizBtn');
    if (subEl) {
      subEl.textContent = isAi
        ? '目前模式：✨ AI 深度批判測驗（由你貼回的 JSON 題庫驅動）'
        : paper.isCustom
          ? '目前模式：⚡ 免設定自動出題（從你上傳的論文自動擷取關鍵句與學術詞）'
          : '目前模式：內建三層次精熟題庫（也可點下方按鈕改用 AI 深度出題）';
    }
    if (resetBtn) {
      resetBtn.style.display = isAi ? 'inline-flex' : 'none';
    }

    const metaEl = document.getElementById('quizProgressMeta');
    const bodyEl = document.getElementById('quizBody');

    if (quiz.length === 0) {
      metaEl.textContent = '0 題';
      bodyEl.innerHTML = `<p style="color:var(--text-secondary);">目前這篇論文文字過短，請貼上更多英文段落，或點上方「升級為 AI 深度測驗」匯入題目。</p>`;
      return;
    }

    if (state.quizFinished) {
      renderQuizResult(paper, quiz, bodyEl, metaEl);
      return;
    }

    const q = quiz[state.quizIndex];
    const userAns = state.quizAnswers[state.quizIndex];
    const hasAnswered = userAns !== undefined;
    metaEl.textContent = `第 ${state.quizIndex + 1} / ${quiz.length} 題`;

    const letters = ['A', 'B', 'C', 'D'];
    bodyEl.innerHTML = `
      <span class="quiz-level-tag">${q.level}</span>
      <div class="quiz-question-text" style="white-space:pre-line;">${q.question}</div>
      <div class="quiz-options">
        ${q.options.map((opt, idx) => {
          let cls = 'quiz-option';
          if (hasAnswered) {
            if (idx === q.answer) cls += ' correct';
            else if (idx === userAns) cls += ' wrong';
          }
          return `
            <button type="button" class="${cls}" data-opt-idx="${idx}" ${hasAnswered ? 'disabled' : ''}>
              <span class="quiz-opt-letter">${letters[idx] || idx + 1}</span>
              <span>${opt}</span>
            </button>
          `;
        }).join('')}
      </div>
      ${hasAnswered ? `
        <div class="quiz-feedback ${userAns === q.answer ? 'correct' : 'wrong'}">
          <strong>${userAns === q.answer ? '回答正確！' : '再檢視一次原文證據：'}</strong>
          ${q.explanation}
        </div>
      ` : ''}
      <div class="quiz-footer">
        <div>
          ${hasAnswered ? `<button type="button" class="btn btn-outline btn-sm" id="jumpSourceBtn">跳回原文高亮證據句 ↑</button>` : `<span style="font-size:0.84rem; color:var(--text-muted);">點選一個選項以查看解析</span>`}
        </div>
        <div style="display:flex; gap:8px;">
          ${state.quizIndex > 0 ? `<button type="button" class="btn btn-outline btn-sm" id="quizPrevBtn">上一題</button>` : ''}
          ${hasAnswered ? `<button type="button" class="btn btn-primary btn-sm" id="quizNextBtn">${state.quizIndex === quiz.length - 1 ? '查看精熟度診斷報告' : '下一題 →'}</button>` : ''}
        </div>
      </div>
    `;

    bodyEl.querySelectorAll('.quiz-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.quizAnswers[state.quizIndex] = Number(btn.dataset.optIdx);
        renderQuiz();
      });
    });

    const jumpBtn = document.getElementById('jumpSourceBtn');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        scrollToParagraph(q.sourceParaId, true);
      });
    }

    const prevBtn = document.getElementById('quizPrevBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        state.quizIndex -= 1;
        renderQuiz();
      });
    }

    const nextBtn = document.getElementById('quizNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (state.quizIndex < quiz.length - 1) {
          state.quizIndex += 1;
        } else {
          state.quizFinished = true;
          const correctCount = quiz.filter((item, idx) => state.quizAnswers[idx] === item.answer).length;
          const pct = Math.round((correctCount / quiz.length) * 100);
          state.quizBest[paper.id] = Math.max(state.quizBest[paper.id] || 0, pct);
          saveJSON(STORAGE_KEYS.QUIZ_BEST, state.quizBest);
          if (pct >= 60) {
            recordQuestProgress('quizPassed');
          }
          updateHeroStats();
        }
        renderQuiz();
      });
    }
  }

  function renderQuizResult(paper, quiz, bodyEl, metaEl) {
    const correctCount = quiz.filter((item, idx) => state.quizAnswers[idx] === item.answer).length;
    const pct = Math.round((correctCount / quiz.length) * 100);
    metaEl.textContent = `完成測驗 · ${correctCount} / ${quiz.length} 題正確`;

    const skillMap = {
      structure: { label: '論文結構與主旨掌握（Pass 1）', total: 0, ok: 0 },
      vocab: { label: '英文學術詞彙與語用', total: 0, ok: 0 },
      experiment: { label: '實驗數據與消融判讀（Pass 2）', total: 0, ok: 0 },
      critical: { label: '限制識別與批判思考（Pass 3）', total: 0, ok: 0 }
    };

    quiz.forEach((q, idx) => {
      if (skillMap[q.skill]) {
        skillMap[q.skill].total += 1;
        if (state.quizAnswers[idx] === q.answer) skillMap[q.skill].ok += 1;
      }
    });

    let advice = '';
    if (pct >= 85) {
      advice = '精熟度極高！你已經不只看懂字面英文，更能從實驗設計與研究限制中延伸自己的研究想法，建議直接把洞見寫進下方 5C 筆記！';
    } else if (pct >= 60) {
      advice = '基礎掌握良好！建議針對答錯的題目點回原文，重新搭配「長難句拆解」與「Pass 2/3 檢核表」強化細節與批判視角。';
    } else {
      advice = '別氣餒，讀英文論文一開始都這樣！建議開啟上方「顯示中文對照」與「導讀聚焦模式」再走一遍，先抓大結構再挑戰測驗。';
    }

    bodyEl.innerHTML = `
      <div class="quiz-result-grid">
        <div class="score-circle">
          <div class="score-circle-num">${pct}%</div>
          <div class="score-circle-label">精熟度分數</div>
        </div>
        <div>
          <h4 style="font-size:1.15rem; margin-bottom:8px;">閱讀能力分項診斷</h4>
          <p style="font-size:0.92rem; color:var(--text-secondary); margin-bottom:16px;">${advice}</p>
          <div class="mastery-bars">
            ${Object.values(skillMap).map((s) => {
              const spct = s.total > 0 ? Math.round((s.ok / s.total) * 100) : 0;
              return `
                <div class="mastery-bar-row">
                  <div class="mastery-bar-label">
                    <span>${s.label}</span>
                    <span style="font-family:var(--font-mono); color:var(--navy-600);">${s.ok}/${s.total} (${spct}%)</span>
                  </div>
                  <div class="mastery-bar-track">
                    <div class="mastery-bar-fill" style="width:${spct}%;"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            <button type="button" class="btn btn-primary btn-sm" id="retryQuizBtn">重新測驗</button>
            <a href="#notes-toolkit" class="btn btn-outline btn-sm">前往填寫 5C 論文筆記 →</a>
          </div>
        </div>
      </div>
    `;

    document.getElementById('retryQuizBtn').addEventListener('click', () => {
      state.quizIndex = 0;
      state.quizAnswers = {};
      state.quizFinished = false;
      renderQuiz();
    });
  }

  /* ------------------------------------------------------------------------
     Section 5: 5C Paper Note Generator
     ------------------------------------------------------------------------ */
  const NOTE_FIELDS = ['noteTitle', 'noteVenue', 'noteCategory', 'noteContext', 'noteContributions', 'noteCorrectness', 'noteClarity'];

  function initNotesGenerator() {
    const saved = loadJSON(STORAGE_KEYS.NOTES, {});
    NOTE_FIELDS.forEach((id) => {
      const el = document.getElementById(id);
      if (saved[id]) el.value = saved[id];
      el.addEventListener('input', () => {
        persistAndRenderMarkdown();
        updateHeroStats();
      });
    });

    document.getElementById('loadSampleNoteBtn').addEventListener('click', () => {
      fillSampleNoteFromActivePaper();
      showToast('已載入當前論文的 5C 筆記範例');
    });

    document.getElementById('clearNoteBtn').addEventListener('click', () => {
      NOTE_FIELDS.forEach((id) => {
        document.getElementById(id).value = '';
      });
      persistAndRenderMarkdown();
      updateHeroStats();
      showToast('已清空 5C 筆記表單');
    });

    document.getElementById('copyMarkdownBtn').addEventListener('click', async () => {
      const text = buildMarkdown();
      try {
        await navigator.clipboard.writeText(text);
        showToast('已複製 Markdown！可直接貼上至 Notion / Obsidian');
      } catch {
        showToast('複製失敗，請手動選取預覽區文字');
      }
    });

    document.getElementById('downloadMarkdownBtn').addEventListener('click', () => {
      const text = buildMarkdown();
      const title = document.getElementById('noteTitle').value.trim() || 'paper-5c-note';
      const safeName = title.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/gi, '-').replace(/^-|-$/g, '').slice(0, 48) || 'paper-5c-note';
      const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName}.md`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`已下載 ${safeName}.md`);
    });

    persistAndRenderMarkdown();
  }

  function fillSampleNoteFromActivePaper() {
    const paper = getActivePaper();
    if (paper.isCustom) {
      const paperTags = state.tags[paper.id] || {};
      const byTag = (t) =>
        paper.paragraphs
          .filter((p) => paperTags[p.id] === t)
          .map((p) => `[${p.section}] ${(p.plainText || '').slice(0, 160)}...`)
          .join('\n');

      document.getElementById('noteTitle').value = paper.title;
      document.getElementById('noteVenue').value = paper.venue;
      document.getElementById('noteCategory').value = '自訂匯入文獻（請補充領域分類）';
      document.getElementById('noteContext').value = byTag('problem') || (paper.paragraphs[0]?.plainText || '').slice(0, 220);
      document.getElementById('noteContributions').value = [byTag('method'), byTag('result')].filter(Boolean).join('\n') || '（請整理本文核心方法與主要數據成果）';
      document.getElementById('noteCorrectness').value = byTag('limit') || '（請寫下這篇論文的假設限制、實驗缺口或你的質疑）';
      document.getElementById('noteClarity').value = '（這篇對我專題／碩論的啟發與可延伸方向）';
    } else if (paper.id === 'ai-pruning') {
      document.getElementById('noteTitle').value = paper.title;
      document.getElementById('noteVenue').value = paper.venue;
      document.getElementById('noteCategory').value = '系統優化 / 長文本推論加速';
      document.getElementById('noteContext').value = '標準 Self-Attention 具平方級複雜度；現有靜態稀疏注意力（如滑動視窗）容易誤刪出現在不可預測位置的關鍵語意詞元，影響多跳推理。';
      document.getElementById('noteContributions').value = '提出免重訓（zero-shot）的 Adaptive Attention Pruning (AAP)，於第 4 層計算跨頭注意力指數移動平均並動態保留 Top-B 鍵值對。解碼延遲降低 62%，保留 98.7% 準確度；在 20% 快取預算下比 StreamingLLM 高 11.4 F1。';
      document.getElementById('noteCorrectness').value = '消融實驗證實跨頭平均可降雜訊（移除掉 4.6 分）。主要限制：淘汰為永久性，多輪對話若話題跳回前面已刪段落會導致品質下降。';
      document.getElementById('noteClarity').value = '結構清晰。延伸點子：將被淘汰的 KV 快取卸載至 CPU RAM 並結合輕量檢索按需喚回，解決多輪對話遺忘問題。';
    } else {
      document.getElementById('noteTitle').value = paper.title;
      document.getElementById('noteVenue').value = paper.venue;
      document.getElementById('noteCategory').value = '仿生材料製程 / 環境工程實驗';
      document.getElementById('noteContext').value = '傳統均勻微孔過濾膜在高流速下表層易形成不透水濾餅層，導致迅速堵塞與高壓差，水廠被迫在頻繁化學反沖洗或低通量間取捨。';
      document.getElementById('noteContributions').value = '受濾食性魚類鰓耙啟發，利用兩步驟定向冷凍鑄造法調控降溫速率，製備 45 μm → 0.8 μm 漸進孔徑細菌纖維素膜。微塑膠截留率 96.4%、堵塞壽命延長 2.8 倍、能耗降低 41%（p < 0.01）。';
      document.getElementById('noteCorrectness').value = '實驗含五組重複（n = 5）與統計檢定，但僅在去離子水＋標準微球環境下測試，尚未驗證真實河水中的有機物與微生物生物膜（biofouling）。';
      document.getElementById('noteClarity').value = '實驗邏輯明確。延伸點子：導入抗菌表面改質塗層，並在真實河水樣本進行長期抗生物堵塞與再生測試。';
    }
    persistAndRenderMarkdown();
    updateHeroStats();
  }

  function buildMarkdown() {
    const val = (id, fallback) => document.getElementById(id).value.trim() || fallback;
    const today = new Date().toISOString().slice(0, 10);
    return [
      `# ${val('noteTitle', '（尚未填寫論文標題）')}`,
      ``,
      `- **出處 / 年份**：${val('noteVenue', '待補')}`,
      `- **閱讀日期**：${today}`,
      `- **1. Category（類型）**：${val('noteCategory', '待補')}`,
      ``,
      `## 2. Context（背景與現有痛點）`,
      `${val('noteContext', '待補')}`,
      ``,
      `## 3. Contributions（核心方法與關鍵數據）`,
      `${val('noteContributions', '待補')}`,
      ``,
      `## 4. Correctness（實驗嚴謹度與研究限制）`,
      `${val('noteCorrectness', '待補')}`,
      ``,
      `## 5. Clarity & Future Ideas（給我的啟發與延伸方向）`,
      `${val('noteClarity', '待補')}`,
      ``,
      `---`,
      `### 組會 3 分鐘口頭報告腳本`,
      `> 這篇論文屬於「${val('noteCategory', '＿＿')}」領域，主要解決「${val('noteContext', '＿＿')}」的問題。作者提出的核心做法與成果是：「${val('noteContributions', '＿＿')}」。不過這篇仍有「${val('noteCorrectness', '＿＿')}」的限制，我認為未來可以延伸的方向是：「${val('noteClarity', '＿＿')}」。`
    ].join('\n');
  }

  function persistAndRenderMarkdown() {
    const data = {};
    NOTE_FIELDS.forEach((id) => {
      data[id] = document.getElementById(id).value;
    });
    saveJSON(STORAGE_KEYS.NOTES, data);
    document.getElementById('markdownPreview').textContent = buildMarkdown();
  }

  /* ------------------------------------------------------------------------
     Section 6: Academic Signposts Cheat Sheet
     ------------------------------------------------------------------------ */
  function renderSignposts() {
    const gridEl = document.getElementById('signpostGrid');
    const q = state.signpostQuery.trim().toLowerCase();
    const filtered = SIGNPOSTS_DATA.filter((item) => {
      const catOk = state.signpostCategory === 'all' || item.category === state.signpostCategory;
      const queryOk = !q ||
        item.phrase.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.tip.toLowerCase().includes(q);
      return catOk && queryOk;
    });

    if (filtered.length === 0) {
      gridEl.innerHTML = `<p style="color:var(--text-muted); grid-column:1 / -1;">找不到符合「${state.signpostQuery}」的訊號詞，試著清除關鍵字或切換分類。</p>`;
      return;
    }

    gridEl.innerHTML = filtered.map((item) => `
      <div class="signpost-card">
        <div class="signpost-card-cat">${item.categoryLabel}</div>
        <div class="signpost-card-phrase">${item.phrase}</div>
        <div class="signpost-card-meaning">${item.meaning}</div>
        <div class="signpost-card-tip">${item.tip}</div>
      </div>
    `).join('');
  }

  function initSignposts() {
    document.querySelectorAll('#signpostFilters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#signpostFilters .filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.signpostCategory = btn.dataset.cat;
        renderSignposts();
      });
    });

    document.getElementById('signpostSearch').addEventListener('input', (e) => {
      state.signpostQuery = e.target.value;
      renderSignposts();
    });

    renderSignposts();
  }

  /* ------------------------------------------------------------------------
     Pass Timer (10 / 25 / 45 min)
     ------------------------------------------------------------------------ */
  function formatTime(totalSec) {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateTimerUI() {
    const formatted = formatTime(state.timerRemaining);
    document.getElementById('headerTimerText').textContent = formatted;
    document.getElementById('timerDisplayBig').textContent = formatted;
    const pill = document.getElementById('timerToggleBtn');
    const startBtn = document.getElementById('timerStartPauseBtn');
    pill.classList.toggle('running', state.timerRunning);
    startBtn.textContent = state.timerRunning ? '暫停計時' : '開始計時';
  }

  function initTimer() {
    const modal = document.getElementById('timerModal');
    const toggleBtn = document.getElementById('timerToggleBtn');
    const closeBtn = document.getElementById('timerCloseBtn');
    const startPauseBtn = document.getElementById('timerStartPauseBtn');
    const resetBtn = document.getElementById('timerResetBtn');

    toggleBtn.addEventListener('click', () => {
      const open = modal.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(open));
    });

    closeBtn.addEventListener('click', () => {
      modal.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });

    document.querySelectorAll('.timer-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        clearInterval(state.timerInterval);
        state.timerRunning = false;
        state.timerMinutes = Number(btn.dataset.minutes);
        state.timerRemaining = state.timerMinutes * 60;
        document.querySelectorAll('.timer-preset-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        updateTimerUI();
      });
    });

    startPauseBtn.addEventListener('click', () => {
      if (state.timerRunning) {
        clearInterval(state.timerInterval);
        state.timerRunning = false;
      } else {
        if (state.timerRemaining <= 0) state.timerRemaining = state.timerMinutes * 60;
        state.timerRunning = true;
        state.timerInterval = setInterval(() => {
          state.timerRemaining -= 1;
          if (state.timerRemaining <= 0) {
            clearInterval(state.timerInterval);
            state.timerRunning = false;
            state.timerRemaining = 0;
            showToast('⏰ 精讀時間到！停下來用自己的話總結剛剛讀的重點。');
          }
          updateTimerUI();
        }, 1000);
      }
      updateTimerUI();
    });

    resetBtn.addEventListener('click', () => {
      clearInterval(state.timerInterval);
      state.timerRunning = false;
      state.timerRemaining = state.timerMinutes * 60;
      updateTimerUI();
    });

    updateTimerUI();
  }

  /* ------------------------------------------------------------------------
     Initialize App
     ------------------------------------------------------------------------ */
  function init() {
    initScrollAndNav();
    renderThreePass();
    renderImrad();
    initCustomImporter();
    renderPaperSwitcher();
    renderPaperSheet();
    renderMentorGuide();
    renderAnnotationsSummary();
    renderQuestBar();
    initLabControls();
    initAiQuizControls();
    renderQuiz();
    initNotesGenerator();
    initSignposts();
    initTimer();
    updateHeroStats();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

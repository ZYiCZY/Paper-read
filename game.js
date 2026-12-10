/* ==========================================================================
   PaperQuest — Interactive Game Loop Engine (Vanilla JS)
   ========================================================================== */

(function () {
  'use strict';

  const SAVE_KEY = 'paperquest_save_v1';
  const CUSTOM_KEY = 'paperquest_custom_campaign_v1';

  const save = loadJSON(SAVE_KEY, { xp: 0, cleared: [] });
  let customCampaign = loadJSON(CUSTOM_KEY, null);

  const game = {
    screen: 'home', // 'home' | 'play' | 'victory'
    campaign: null,
    stepIdx: 0,
    combo: 0,
    sessionXp: 0,
    firstTryCorrect: 0,
    stepHadWrong: false,
    stepSolved: false,
    showHint: false,
    trimmedBlocks: new Set(),
    wrongClicked: new Set()
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage quota errors
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function updateHud() {
    document.getElementById('hudXp').textContent = `⭐ ${save.xp} XP`;
    document.getElementById('hudCombo').textContent = `🔥 ${game.combo} 連擊`;
    document.getElementById('hudCleared').textContent = `🏅 ${save.cleared.length} 篇通關`;
  }

  function getCampaigns() {
    return customCampaign ? [customCampaign, ...BUILTIN_CAMPAIGNS] : [...BUILTIN_CAMPAIGNS];
  }

  function startCampaign(campaignId) {
    const target = getCampaigns().find((c) => c.id === campaignId);
    if (!target) return;
    game.screen = 'play';
    game.campaign = target;
    game.stepIdx = 0;
    game.combo = 0;
    game.sessionXp = 0;
    game.firstTryCorrect = 0;
    resetStepState();
    updateHud();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetStepState() {
    game.stepHadWrong = false;
    game.stepSolved = false;
    game.showHint = false;
    game.trimmedBlocks = new Set();
    game.wrongClicked = new Set();
  }

  function awardStepSuccess(xpAmount) {
    game.stepSolved = true;
    if (!game.stepHadWrong) {
      game.combo += 1;
      game.firstTryCorrect += 1;
    } else {
      game.combo = 1;
    }
    const bonus = game.combo >= 3 ? 10 : 0;
    const totalGain = xpAmount + bonus;
    game.sessionXp += totalGain;
    save.xp += totalGain;
    saveJSON(SAVE_KEY, save);
    updateHud();
    showToast(bonus > 0 ? `+${totalGain} XP（含 🔥 連擊獎勵！）` : `+${totalGain} XP！`);
  }

  function recordWrongAttempt() {
    game.stepHadWrong = true;
    game.combo = 0;
    updateHud();
  }

  /* ------------------------------------------------------------------------
     Render Dispatcher
     ------------------------------------------------------------------------ */
  function render() {
    const stage = document.getElementById('appStage');
    if (game.screen === 'home') {
      renderHome(stage);
    } else if (game.screen === 'play') {
      renderStage(stage);
    } else if (game.screen === 'victory') {
      renderVictory(stage);
    }
  }

  /* ------------------------------------------------------------------------
     1. Home / Campaign Select Screen
     ------------------------------------------------------------------------ */
  function renderHome(stage) {
    const campaigns = getCampaigns();
    stage.innerHTML = `
      <section class="home-hero">
        <div class="home-eyebrow">PAPERQUEST · INTERACTIVE READING GAME</div>
        <h1>用玩遊戲的方法，學會精讀英文論文</h1>
        <p>不用死背英文、不用對著整頁文獻發呆！跟著導師一步步破關——<strong>摘要抓痛點 → 長難句拆彈 → 看圖判讀 → 審稿人 Boss 戰</strong>，3 分鐘學會怎麼抓重點，也能直接丟入你自己的 PDF 開玩！</p>
        <div class="home-cta-row">
          <button type="button" class="btn home-cta-primary" id="startTutorialBtn">▶ 開始新手村教學（3 分鐘邊玩邊學）</button>
          <button type="button" class="btn home-cta-outline" id="homeUploadBtn">📄 丟入我自己的論文 PDF</button>
        </div>
      </section>

      <div class="campaign-section-title">
        <span>選擇你要攻略的論文關卡</span>
        <span style="font-size:0.82rem; font-weight:500; color:var(--text-muted);">每關約 3–5 分鐘，通關自動生成組會小抄</span>
      </div>

      <div class="campaign-grid">
        ${campaigns.map((c) => {
          const isCleared = save.cleared.includes(c.id);
          return `
            <div class="campaign-card ${c.isCustom ? 'custom-card' : ''}">
              <div>
                <span class="campaign-tag">${c.badge}${isCleared ? ' · ✓ 已通關' : ''}</span>
                <h3>${c.title}</h3>
                <p>${c.desc}</p>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
                <span style="font-family:var(--font-mono); font-size:0.8rem; color:var(--text-muted);">共 ${c.steps.length} 道互動關卡</span>
                <button type="button" class="btn btn-primary btn-sm play-campaign-btn" data-id="${c.id}">
                  ${isCleared ? '再玩一次 →' : '開始攻略 →'}
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('startTutorialBtn').addEventListener('click', () => {
      startCampaign(BUILTIN_CAMPAIGNS[0].id);
    });

    document.getElementById('homeUploadBtn').addEventListener('click', openUploadModal);

    stage.querySelectorAll('.play-campaign-btn').forEach((btn) => {
      btn.addEventListener('click', () => startCampaign(btn.dataset.id));
    });
  }

  /* ------------------------------------------------------------------------
     2. Active Game Mission Stage (One Focused Step at a Time!)
     ------------------------------------------------------------------------ */
  function renderStage(stage) {
    const camp = game.campaign;
    const step = camp.steps[game.stepIdx];
    const total = camp.steps.length;
    const pct = Math.round(((game.stepIdx + (game.stepSolved ? 1 : 0)) / total) * 100);

    let bodyHtml = '';
    if (step.type === 'click-sentence') {
      bodyHtml = renderClickSentenceBody(step);
    } else if (step.type === 'bomb-defusal') {
      bodyHtml = renderBombDefusalBody(step);
    } else if (step.type === 'chart-quiz') {
      bodyHtml = renderChartQuizBody(step);
    } else {
      bodyHtml = renderChoiceBody(step);
    }

    const feedbackHtml = game.stepSolved
      ? `<div class="feedback-banner success"><strong>✨ 通關成功！</strong> ${step.successMsg}</div>`
      : game.wrongClicked.size > 0
        ? `<div class="feedback-banner error"><strong>再試一次！</strong> ${step.wrongMsg}</div>`
        : '';

    stage.innerHTML = `
      <div class="stage-progress-row">
        <button type="button" class="stage-back-btn" id="stageBackBtn">← 離開</button>
        <div class="stage-bar-track" aria-label="關卡進度">
          <div class="stage-bar-fill" style="width:${pct}%;"></div>
        </div>
        <span class="stage-step-label">第 ${game.stepIdx + 1} / ${total} 關</span>
      </div>

      <div class="mentor-row">
        <div class="mentor-avatar" aria-hidden="true">🦉</div>
        <div class="mentor-bubble">
          <div class="mentor-stage-tag">${step.stageTag}</div>
          <div class="mentor-bubble-text">${step.mentorText}</div>
        </div>
      </div>

      <section class="mission-card" id="missionCard">
        <div class="mission-header">
          <h2 class="mission-title">${step.missionTitle}</h2>
          <button type="button" class="hint-toggle-btn" id="hintToggleBtn">💡 ${game.showHint ? '隱藏提示' : '看提示'}</button>
        </div>

        ${game.showHint ? `<div class="hint-box">💡 ${step.hint}</div>` : ''}

        ${bodyHtml}
        ${feedbackHtml}

        <div class="mission-footer">
          <span style="font-size:0.84rem; color:var(--text-muted);">
            ${game.stepSolved ? '這招已經記起來了嗎？繼續下一關！' : '點選上方卡片作答，答錯可以無限重試喔！'}
          </span>
          ${game.stepSolved ? `
            <button type="button" class="btn btn-success" id="nextStepBtn">
              ${game.stepIdx === total - 1 ? '🏆 完成攻略・領取組會小抄 →' : '前往下一關 →'}
            </button>
          ` : ''}
        </div>
      </section>
    `;

    document.getElementById('stageBackBtn').addEventListener('click', () => {
      game.screen = 'home';
      render();
    });

    document.getElementById('hintToggleBtn').addEventListener('click', () => {
      game.showHint = !game.showHint;
      render();
    });

    bindStepEvents(step);

    const nextBtn = document.getElementById('nextStepBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (game.stepIdx < total - 1) {
          game.stepIdx += 1;
          resetStepState();
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          if (!save.cleared.includes(camp.id)) {
            save.cleared.push(camp.id);
            saveJSON(SAVE_KEY, save);
          }
          updateHud();
          game.screen = 'victory';
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  }

  function renderClickSentenceBody(step) {
    return `
      <div class="sentence-list">
        ${step.sentences.map((s, idx) => {
          let cls = 'sentence-card';
          if (game.stepSolved && idx === step.answerIndex) cls += ' correct';
          else if (game.wrongClicked.has(idx)) cls += ' wrong';
          const showZh = game.stepSolved || game.wrongClicked.has(idx);
          return `
            <button type="button" class="${cls}" data-idx="${idx}" ${game.stepSolved ? 'disabled' : ''}>
              <div>${s.en}</div>
              ${showZh ? `<span class="sentence-zh">${s.zh}</span>` : ''}
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderBombDefusalBody(step) {
    const remainingModifiers = step.blocks.filter((b, i) => b.role === 'modifier' && !game.trimmedBlocks.has(i)).length;
    return `
      <div class="bomb-board">
        <div style="font-size:0.84rem; font-weight:700; color:var(--navy-700); margin-bottom:12px;">
          ${game.stepSolved ? '✓ 拆彈完成！下方綠色區塊就是整句的核心主幹：' : `✂️ 還剩下 ${remainingModifiers} 塊修飾子句待砍掉（點擊修飾語積木）`}
        </div>
        <div class="bomb-blocks">
          ${step.blocks.map((b, idx) => {
            let cls = 'clause-block';
            if (game.trimmedBlocks.has(idx)) cls += ' trimmed';
            else if (game.stepSolved && b.role === 'core') cls += ' core-revealed';
            else if (game.wrongClicked.has(idx)) cls += ' wrong-pick';
            const showZh = game.stepSolved || game.trimmedBlocks.has(idx);
            return `
              <button type="button" class="${cls}" data-idx="${idx}" ${game.stepSolved || game.trimmedBlocks.has(idx) ? 'disabled' : ''}>
                <div>${b.text}</div>
                ${showZh ? `<div style="font-family:var(--font-sans); font-size:0.8rem; margin-top:6px; opacity:0.9;">${b.zh}</div>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderChartQuizBody(step) {
    const letters = ['A', 'B', 'C', 'D'];
    return `
      <div class="chart-box">
        <div class="chart-title">${step.chartTitle}</div>
        ${step.bars.map((bar) => `
          <div class="chart-row">
            <div class="chart-row-head">
              <span>${bar.label}</span>
              <span style="font-family:var(--font-mono); color:var(--navy-800);">${bar.value}</span>
            </div>
            <div class="chart-track">
              <div class="chart-fill ${bar.highlight ? 'highlight' : ''}" style="width:${bar.pct}%;"></div>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="choice-grid">
        ${step.options.map((opt, idx) => {
          let cls = 'choice-btn';
          if (game.stepSolved && idx === step.answerIndex) cls += ' correct';
          else if (game.wrongClicked.has(idx)) cls += ' wrong';
          return `
            <button type="button" class="${cls}" data-idx="${idx}" ${game.stepSolved ? 'disabled' : ''}>
              <span class="choice-key">${letters[idx]}</span>
              <span>${opt}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderChoiceBody(step) {
    const letters = ['A', 'B', 'C', 'D'];
    return `
      <div class="excerpt-box">${step.excerpt}</div>
      <div class="choice-grid">
        ${step.options.map((opt, idx) => {
          let cls = 'choice-btn';
          if (game.stepSolved && idx === step.answerIndex) cls += ' correct';
          else if (game.wrongClicked.has(idx)) cls += ' wrong';
          return `
            <button type="button" class="${cls}" data-idx="${idx}" ${game.stepSolved ? 'disabled' : ''}>
              <span class="choice-key">${letters[idx]}</span>
              <span>${opt}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function triggerShake() {
    const card = document.getElementById('missionCard');
    if (!card) return;
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }

  function bindStepEvents(step) {
    if (game.stepSolved) return;

    if (step.type === 'click-sentence') {
      document.querySelectorAll('.sentence-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.idx);
          if (idx === step.answerIndex) {
            awardStepSuccess(25);
            render();
          } else {
            game.wrongClicked.add(idx);
            recordWrongAttempt();
            render();
            triggerShake();
          }
        });
      });
    } else if (step.type === 'bomb-defusal') {
      document.querySelectorAll('.clause-block').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.idx);
          const block = step.blocks[idx];
          if (block.role === 'modifier') {
            game.trimmedBlocks.add(idx);
            game.wrongClicked.clear();
            const allModifiersTrimmed = step.blocks.every((b, i) => b.role !== 'modifier' || game.trimmedBlocks.has(i));
            if (allModifiersTrimmed) {
              awardStepSuccess(30);
            } else {
              showToast('✂️ 砍掉一塊修飾語！繼續把剩下的修飾語也砍掉！');
            }
            render();
          } else {
            game.wrongClicked.add(idx);
            recordWrongAttempt();
            render();
            triggerShake();
          }
        });
      });
    } else {
      document.querySelectorAll('.choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.idx);
          if (idx === step.answerIndex) {
            awardStepSuccess(30);
            render();
          } else {
            game.wrongClicked.add(idx);
            recordWrongAttempt();
            render();
            triggerShake();
          }
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Victory Screen + Auto-Generated 30-Second Group Meeting Cheat Sheet
     ------------------------------------------------------------------------ */
  function renderVictory(stage) {
    const camp = game.campaign;
    const total = camp.steps.length;
    const acc = Math.round((game.firstTryCorrect / total) * 100);
    const cs = camp.cheatsheet;

    stage.innerHTML = `
      <section class="victory-card">
        <div class="victory-banner">
          <div style="font-size:2.4rem; margin-bottom:6px;">🏆</div>
          <h2>攻略通關！你已經讀懂這篇論文了</h2>
          <p style="color:var(--navy-200); margin-bottom:0;">${camp.title}</p>
          <div class="victory-stats">
            <div class="v-stat">
              <div class="v-stat-num">+${game.sessionXp}</div>
              <div class="v-stat-label">本場獲得 XP</div>
            </div>
            <div class="v-stat">
              <div class="v-stat-num">${acc}%</div>
              <div class="v-stat-label">一次答對率</div>
            </div>
            <div class="v-stat">
              <div class="v-stat-num">${total}/${total}</div>
              <div class="v-stat-label">完成關卡</div>
            </div>
          </div>
        </div>

        <div class="victory-body">
          <h3 style="font-size:1.12rem; margin-bottom:6px;">📋 你的「組會 30 秒口頭報告小抄」已自動整理好</h3>
          <p style="font-size:0.88rem; color:var(--text-sub);">剛剛你在遊戲裡親手找出的重點，全部彙整在這裡，直接複製去貼筆記或報組會！</p>

          <div class="cheatsheet-box">
            <div class="cheatsheet-item"><span class="cheatsheet-label">1. 研究痛點</span>${cs.problem}</div>
            <div class="cheatsheet-item"><span class="cheatsheet-label">2. 核心方法</span>${cs.method}</div>
            <div class="cheatsheet-item"><span class="cheatsheet-label">3. 關鍵結果</span>${cs.result}</div>
            <div class="cheatsheet-item"><span class="cheatsheet-label">4. 研究限制</span>${cs.limit}</div>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:space-between; align-items:center;">
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" id="copyCheatsheetBtn">📋 一鍵複製小抄</button>
              <button type="button" class="btn btn-white btn-sm" id="victoryUploadBtn">📄 上傳我的下一篇 PDF</button>
            </div>
            <button type="button" class="btn btn-white btn-sm" id="victoryHomeBtn">回到關卡首頁</button>
          </div>
        </div>
      </section>
    `;

    document.getElementById('copyCheatsheetBtn').addEventListener('click', async () => {
      const md = [
        `# ${camp.title}`,
        `- **1. 研究痛點**：${cs.problem}`,
        `- **2. 核心方法**：${cs.method}`,
        `- **3. 關鍵結果**：${cs.result}`,
        `- **4. 研究限制**：${cs.limit}`
      ].join('\n');
      try {
        await navigator.clipboard.writeText(md);
        showToast('✓ 已複製組會報告小抄！可直接貼進 Notion / LINE / 簡報');
      } catch {
        showToast('複製失敗，請手動選取複製');
      }
    });

    document.getElementById('victoryUploadBtn').addEventListener('click', openUploadModal);
    document.getElementById('victoryHomeBtn').addEventListener('click', () => {
      game.screen = 'home';
      render();
    });
  }

  /* ------------------------------------------------------------------------
     Upload Modal Logic (PDF / TXT / Paste English Paper)
     ------------------------------------------------------------------------ */
  function openUploadModal() {
    document.getElementById('uploadModal').classList.remove('hidden');
    document.getElementById('uploadStatus').textContent = '';
  }

  function closeUploadModal() {
    document.getElementById('uploadModal').classList.add('hidden');
  }

  function initUploadModal() {
    const dropzone = document.getElementById('pdfDropzone');
    const fileInput = document.getElementById('pdfFileInput');
    const statusEl = document.getElementById('uploadStatus');
    const titleInput = document.getElementById('customTitleInput');
    const textInput = document.getElementById('customTextInput');

    document.getElementById('hudUploadBtn').addEventListener('click', openUploadModal);
    document.getElementById('closeUploadModalBtn').addEventListener('click', closeUploadModal);
    document.getElementById('cancelUploadBtn').addEventListener('click', closeUploadModal);

    document.getElementById('uploadModal').addEventListener('click', (e) => {
      if (e.target.id === 'uploadModal') closeUploadModal();
    });

    async function handleFile(file) {
      if (!file) return;
      const cleanName = file.name.replace(/\.(pdf|txt)$/i, '');
      statusEl.textContent = `⏳ 正在解析「${file.name}」...`;
      try {
        const extracted = /\.pdf$/i.test(file.name) ? await extractPdfTextLocal(file) : await file.text();
        titleInput.value = cleanName;
        textInput.value = extracted;
        statusEl.textContent = `✓ 成功擷取 ${extracted.length.toLocaleString()} 字元！按下方按鈕立即開始攻略！`;
      } catch (err) {
        statusEl.textContent = `⚠ ${err.message}`;
      }
    }

    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });

    document.getElementById('startCustomGameBtn').addEventListener('click', () => {
      const raw = textInput.value.trim();
      if (raw.length < 80) {
        statusEl.textContent = '⚠ 請先上傳 PDF，或貼上至少 3 句以上的英文論文內容喔！';
        return;
      }
      try {
        const camp = buildCustomGameCampaign(titleInput.value.trim(), raw);
        customCampaign = camp;
        saveJSON(CUSTOM_KEY, camp);
        closeUploadModal();
        showToast(`🚀 專屬關卡已生成（共 ${camp.steps.length} 關），開始冒險！`);
        startCampaign(camp.id);
      } catch (err) {
        statusEl.textContent = `⚠ ${err.message}`;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function init() {
    document.getElementById('hudHomeBtn').addEventListener('click', () => {
      game.screen = 'home';
      render();
    });
    document.getElementById('hudSelectBtn').addEventListener('click', () => {
      game.screen = 'home';
      render();
    });
    initUploadModal();
    updateHud();
    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

/* ==========================================================================
   PaperQuest RPG — Full-Paper Dungeon Raid Engine (Vanilla JS + Web Audio)
   ========================================================================== */

(function () {
  'use strict';

  const KEYS = {
    SAVE: 'pq_rpg_save_v2',
    CUSTOM: 'pq_rpg_custom_dungeon_v2'
  };

  const defaultSave = {
    xp: 0,
    soundOn: true,
    clearedDungeons: [],
    clearedFloors: {}, // { dungeonId: [0,1,2] }
    grimoire: {},      // { wordKey: { word, pos, meaning, usage } }
    achievements: [],  // [achId]
    fieldNotes: {}     // { "dungeonId_floorIdx": "..." }
  };

  const save = Object.assign({}, defaultSave, loadJSON(KEYS.SAVE, {}));
  let customDungeon = loadJSON(KEYS.CUSTOM, null);

  const battle = {
    screen: 'lobby', // 'lobby' | 'dungeon' | 'victory'
    dungeon: null,
    floorIdx: 0,
    monsterHp: 100,
    monsterMaxHp: 100,
    shieldBroken: false,
    showShieldHint: false,
    scrollUnlocked: false,
    playerHp: 100,
    playerMp: 50,
    combo: 0,
    qIdx: 0,
    qAnswered: false,
    qWrongSet: new Set(),
    scannedKeys: new Set(),
    activeScanBox: null, // { type: 'vocab'|'dissect', html: '...' }
    combatLog: null,     // { kind: 'good'|'bad'|'info', text: '...' }
    floorDefeated: false,
    sessionXp: 0
  };

  /* ------------------------------------------------------------------------
     Storage & Sound Synthesizer (Web Audio API)
     ------------------------------------------------------------------------ */
  function loadJSON(k, fb) {
    try {
      const r = localStorage.getItem(k);
      return r ? JSON.parse(r) : fb;
    } catch {
      return fb;
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(KEYS.SAVE, JSON.stringify(save));
    } catch {
      // Ignore quota errors
    }
  }

  let audioCtx = null;
  function playSfx(type) {
    if (!save.soundOn) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) audioCtx = new AudioContext();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'crit' || type === 'shield') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
      } else if (type === 'scan') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(990, now + 0.1);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
      } else if (type === 'hurt') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.18);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
      } else if (type === 'victory') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523, now);
        osc.frequency.setValueAtTime(659, now + 0.1);
        osc.frequency.setValueAtTime(784, now + 0.2);
        osc.frequency.setValueAtTime(1046, now + 0.3);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
        osc.start(now);
        osc.stop(now + 0.54);
      }
    } catch {
      // Audio blocked by browser autoplay policy
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function getPlayerLevelInfo() {
    const xp = save.xp;
    if (xp >= 900) return { lv: 5, title: '頂會審稿人' };
    if (xp >= 600) return { lv: 4, title: '實驗室大腿' };
    if (xp >= 350) return { lv: 3, title: '精讀學者' };
    if (xp >= 150) return { lv: 2, title: '文獻獵人' };
    return { lv: 1, title: '實習研究生' };
  }

  function unlockAchievement(id) {
    if (save.achievements.includes(id)) return;
    const info = ACHIEVEMENTS.find((a) => a.id === id);
    if (!info) return;
    save.achievements.push(id);
    save.xp += 30;
    persistSave();
    updateHud();
    showToast(`🏅 解鎖成就「${info.icon} ${info.name}」(+30 XP)！`);
  }

  function updateHud() {
    const { lv, title } = getPlayerLevelInfo();
    document.getElementById('hudLv').textContent = `Lv.${lv} ${title}`;
    document.getElementById('hudXp').textContent = `⭐ ${save.xp} XP`;
    document.getElementById('hudGrimoireCount').textContent = Object.keys(save.grimoire).length;
    document.getElementById('hudAchCount').textContent = `${save.achievements.length}/${ACHIEVEMENTS.length}`;
    document.getElementById('hudSoundBtn').textContent = save.soundOn ? '🔊 音效開' : '🔇 靜音';
  }

  function getAllDungeons() {
    return customDungeon ? [customDungeon, ...BUILTIN_DUNGEONS] : [...BUILTIN_DUNGEONS];
  }

  /* ------------------------------------------------------------------------
     Enter Dungeon & Load Floor
     ------------------------------------------------------------------------ */
  function enterDungeon(dungeonId, floorIdx = 0) {
    const d = getAllDungeons().find((x) => x.id === dungeonId);
    if (!d) return;
    battle.screen = 'dungeon';
    battle.dungeon = d;
    battle.playerHp = 100;
    battle.playerMp = 50;
    battle.combo = 0;
    battle.sessionXp = 0;
    loadFloor(floorIdx);
  }

  function loadFloor(idx) {
    const floor = battle.dungeon.floors[idx];
    if (!floor) return;
    battle.floorIdx = idx;
    battle.monsterMaxHp = floor.maxHp;
    battle.monsterHp = floor.maxHp;
    battle.shieldBroken = false;
    battle.showShieldHint = false;
    battle.scrollUnlocked = false;
    battle.qIdx = 0;
    battle.qAnswered = false;
    battle.qWrongSet = new Set();
    battle.scannedKeys = new Set();
    battle.activeScanBox = null;
    battle.combatLog = {
      kind: 'info',
      text: `遭遇 ${floor.monsterName}！請先閱讀左側完整章節，點擊關鍵句破盾，或點擊發光單字／長難句充能 MP！`
    };
    battle.floorDefeated = false;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function spawnFloatingDmg(text, isPlayer = false) {
    const wrap = document.getElementById('monsterVisualWrap');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = `dmg-float ${isPlayer ? 'player-dmg' : ''}`;
    el.textContent = text;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }

  function animateMonsterHit() {
    const svg = document.getElementById('monsterSvgEl');
    if (!svg) return;
    svg.classList.remove('hit');
    void svg.offsetWidth;
    svg.classList.add('hit');
  }

  function damageMonster(amount, label) {
    battle.monsterHp = Math.max(0, battle.monsterHp - amount);
    playSfx('crit');
    if (battle.monsterHp <= 0 && !battle.floorDefeated) {
      markFloorDefeated();
    }
    render();
    animateMonsterHit();
    spawnFloatingDmg(label || `-${amount}`);
  }

  function markFloorDefeated() {
    battle.floorDefeated = true;
    battle.monsterHp = 0;
    const dId = battle.dungeon.id;
    if (!save.clearedFloors[dId]) save.clearedFloors[dId] = [];
    if (!save.clearedFloors[dId].includes(battle.floorIdx)) {
      save.clearedFloors[dId].push(battle.floorIdx);
    }
    const rewardXp = battle.floorIdx === 4 ? 80 : 40;
    save.xp += rewardXp;
    battle.sessionXp += rewardXp;

    if (battle.floorIdx === 4) {
      if (!save.clearedDungeons.includes(dId)) save.clearedDungeons.push(dId);
      unlockAchievement('boss_slayer');
    }

    persistSave();
    updateHud();
    playSfx('victory');
    battle.combatLog = {
      kind: 'good',
      text: `🏆 擊敗 ${battle.dungeon.floors[battle.floorIdx].monsterName}！掉落精讀結晶（+${rewardXp} XP）！`
    };
  }

  /* ------------------------------------------------------------------------
     Render Dispatcher
     ------------------------------------------------------------------------ */
  function render() {
    const wrap = document.getElementById('mainWrap');
    if (battle.screen === 'lobby') {
      renderLobby(wrap);
    } else if (battle.screen === 'dungeon') {
      renderDungeonBattle(wrap);
    } else if (battle.screen === 'victory') {
      renderVictoryReport(wrap);
    }
  }

  /* ------------------------------------------------------------------------
     1. Lobby Screen (Dungeon Select)
     ------------------------------------------------------------------------ */
  function renderLobby(wrap) {
    const dungeons = getAllDungeons();
    wrap.innerHTML = `
      <section class="lobby-hero">
        <div>
          <div class="lobby-eyebrow">PAPERQUEST RPG · FULL-PAPER DUNGEON RAID</div>
          <h1>把整篇英文論文，變成 5 層打怪地下城</h1>
          <p>不再只看零碎幾句話！每一層樓對應論文的一個完整章節（1F 摘要 → 2F 緒論 → 3F 方法 → 4F 實驗 → 5F 大魔王 Reviewer #2）。在原文中抓重點破盾、查單字充能 MP、拆長難句暴擊，打通 5 層就真正完整讀完一整篇 paper！</p>
          <div class="lobby-cta">
            <button type="button" class="btn btn-white" id="lobbyStartBtn">⚔️ 進入新手副本（AI 完整論文）</button>
            <button type="button" class="btn btn-gold" id="lobbyUploadBtn">📄 上傳我的 PDF 轉成 5 層副本</button>
          </div>
        </div>
        <div class="lobby-preview-card">
          <div class="lobby-monster-svg">${MONSTER_SVGS.dragon}</div>
          <div style="font-family:var(--font-mono); font-size:0.75rem; color:var(--navy-200);">5F FINAL BOSS</div>
          <div style="font-weight:700; font-size:1.05rem; margin-top:2px;">審稿人巨龍 Reviewer #2</div>
          <div style="font-size:0.8rem; color:var(--navy-200); margin-top:4px;">擊敗即可掉落完整 5C 戰報＋組會報告稿</div>
        </div>
      </section>

      <div class="how-strip">
        <div class="how-card">
          <div class="how-num">SKILL 01</div>
          <h4>🗡️ 破盾斬：原文找關鍵句</h4>
          <p>讀左邊完整章節，直接點擊痛點／方法／數據句，擊碎怪物護盾造成暴擊！</p>
        </div>
        <div class="how-card">
          <div class="how-num">SKILL 02</div>
          <h4>🔍 鑑定眼：單字＋長難句</h4>
          <p>點發光單字或長難句立刻看拆解、收進單字圖鑑，還能免費回復 MP！</p>
        </div>
        <div class="how-card">
          <div class="how-num">SKILL 03</div>
          <h4>✨ 翻譯捲軸：卡關救星</h4>
          <p>真的看不懂這段英文？消耗 15 MP 展開白話翻譯與導師速讀重點！</p>
        </div>
        <div class="how-card">
          <div class="how-num">SKILL 04</div>
          <h4>📜 戰利品：自動寫戰報</h4>
          <p>打穿 5 層自動彙整每層結晶＋你的戰地筆記，一鍵下載 Markdown 報組會！</p>
        </div>
      </div>

      <h3 style="font-size:1.05rem; margin-bottom:14px;">選擇你要攻略的論文地下城（完整 5 層全文）</h3>
      <div class="dungeon-grid">
        ${dungeons.map((d) => {
          const clearedList = save.clearedFloors[d.id] || [];
          const isAllCleared = save.clearedDungeons.includes(d.id);
          return `
            <div class="dungeon-card ${d.isCustom ? 'custom-dungeon' : ''}">
              <div>
                <span class="dungeon-tag">${d.badge}${isAllCleared ? ' · 🏆 已屠龍' : ''}</span>
                <h3 style="font-size:1.08rem; margin-bottom:4px;">${d.title}</h3>
                <div style="font-size:0.8rem; color:var(--navy-600); font-weight:600; margin-bottom:8px;">${d.subtitle}</div>
                <p style="font-size:0.86rem; color:var(--text-sub);">${d.desc}</p>
                <div class="floor-mini-dots">
                  ${d.floors.map((f, i) => `
                    <span class="floor-mini-dot ${clearedList.includes(i) ? 'cleared' : ''}">${f.floorNum}${clearedList.includes(i) ? '✓' : ''}</span>
                  `).join('')}
                </div>
              </div>
              <div style="display:flex; justify-content:flex-end;">
                <button type="button" class="btn btn-navy btn-sm enter-dungeon-btn" data-id="${d.id}">
                  ${clearedList.length > 0 && !isAllCleared ? `繼續攻略 (${clearedList.length}/5F) →` : '進入地下城 ⚔️'}
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('lobbyStartBtn').addEventListener('click', () => enterDungeon(BUILTIN_DUNGEONS[0].id, 0));
    document.getElementById('lobbyUploadBtn').addEventListener('click', openUploadModal);
    wrap.querySelectorAll('.enter-dungeon-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const cleared = save.clearedFloors[id] || [];
        const nextFloor = cleared.length < 5 ? cleared.length : 0;
        enterDungeon(id, nextFloor);
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Dual-Column Full-Paper Dungeon Battle Stage
     ------------------------------------------------------------------------ */
  function renderDungeonBattle(wrap) {
    const d = battle.dungeon;
    const floor = d.floors[battle.floorIdx];
    const clearedList = save.clearedFloors[d.id] || [];
    const monsterPct = Math.round((battle.monsterHp / battle.monsterMaxHp) * 100);
    const noteKey = `${d.id}_${battle.floorIdx}`;
    const savedNote = save.fieldNotes[noteKey] || '';

    const currentQ = floor.questions[battle.qIdx];
    const letters = ['A', 'B', 'C', 'D'];

    wrap.innerHTML = `
      <!-- 5-Floor Dungeon Map -->
      <div class="dungeon-topbar">
        <div class="dungeon-topbar-head">
          <div>
            <strong style="font-size:0.96rem; color:var(--navy-900);">${d.title}</strong>
            <span style="font-size:0.8rem; color:var(--text-muted); margin-left:8px;">完整 5 層攻略地圖（可點任意樓層閱讀）</span>
          </div>
          <button type="button" class="btn btn-white btn-sm" id="backToLobbyBtn">← 回副本大廳</button>
        </div>
        <div class="floor-map">
          ${d.floors.map((f, i) => {
            const isCurr = i === battle.floorIdx;
            const isClr = clearedList.includes(i);
            return `
              <button type="button" class="floor-node ${isCurr ? 'current' : isClr ? 'cleared' : ''}" data-floor="${i}">
                <div class="floor-node-num">${f.floorNum} ${isClr ? '✓ 已破' : isCurr ? '⚔️ 戰鬥中' : ''}</div>
                <div class="floor-node-name">${f.section}</div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Dual Column Stage -->
      <div class="battle-grid">
        <!-- LEFT: Full Paper Chapter Scroll -->
        <article class="scroll-panel" id="paperScrollPanel">
          <div class="scroll-header">
            <span class="scroll-section-badge">${floor.floorNum} · ${floor.section}</span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-white btn-sm" id="castTranslateBtn" ${battle.scrollUnlocked ? 'disabled' : ''}>
                ✨ ${battle.scrollUnlocked ? '翻譯捲軸已展開' : '翻譯捲軸 (-15 MP)'}
              </button>
            </div>
          </div>

          <div class="scroll-legend">
            <span>👆 <strong>點擊句子</strong>＝發動「破盾斬」</span>
            <span>🔵 <strong>點底線單字</strong>＝鑑定眼 (+10 MP)</span>
            <span>🟠 <strong>橘底線長句</strong>＝拆彈 (+15 MP)</span>
          </div>

          <div id="chapterTextContainer">
            ${floor.paragraphs.map((pHtml) => `<p class="paper-para-block">${pHtml}</p>`).join('')}
          </div>

          ${battle.scrollUnlocked ? `<div class="translation-scroll">${floor.zhScroll}</div>` : ''}

          ${battle.activeScanBox ? `<div class="scan-result-box">${battle.activeScanBox.html}</div>` : ''}

          <div class="field-note-box">
            <label for="floorFieldNote" style="display:block; font-size:0.84rem; font-weight:700; color:var(--navy-800); margin-bottom:6px;">
              📝 本層戰地筆記（自動收錄至通關後的 5C 完整戰報）
            </label>
            <input type="text" class="field-note-input" id="floorFieldNote" value="${savedNote.replace(/"/g, '&quot;')}" placeholder="用一句白話記下你在 ${floor.floorNum} 看到的重點或疑問..." />
          </div>
        </article>

        <!-- RIGHT: Deep Navy RPG Monster Arena -->
        <aside class="arena-column">
          <div class="monster-stage">
            <div class="monster-top-row">
              <div>
                <div class="monster-name">${floor.monsterName}</div>
                <div style="font-size:0.78rem; color:var(--navy-200);">${floor.monsterTitle}</div>
              </div>
              <span class="shield-pill ${battle.shieldBroken ? 'broken' : ''}">
                ${battle.shieldBroken ? '💥 護盾已破' : '🛡️ 護盾啟動'}
              </span>
            </div>

            <div class="monster-visual-wrap" id="monsterVisualWrap">
              <div class="monster-svg ${battle.floorDefeated ? 'defeated' : ''}" id="monsterSvgEl">
                ${MONSTER_SVGS[floor.monsterType] || MONSTER_SVGS.wisp}
              </div>
            </div>

            <div class="stat-bar-group">
              <div class="stat-bar-head">
                <span>MONSTER HP</span>
                <span>${battle.monsterHp} / ${battle.monsterMaxHp}</span>
              </div>
              <div class="stat-track">
                <div class="stat-fill-monster" style="width:${monsterPct}%;"></div>
              </div>
            </div>

            <div class="player-mini-bars">
              <div>
                <div class="stat-bar-head"><span>❤️ 你的 HP</span><span>${battle.playerHp}/100</span></div>
                <div class="stat-track"><div class="stat-fill-hp" style="width:${battle.playerHp}%;"></div></div>
              </div>
              <div>
                <div class="stat-bar-head"><span>💧 魔力 MP</span><span>${battle.playerMp}/100</span></div>
                <div class="stat-track"><div class="stat-fill-mp" style="width:${battle.playerMp}%;"></div></div>
              </div>
            </div>
          </div>

          <!-- Combat Action / Quiz Card -->
          <div class="combat-card">
            ${battle.combatLog ? `<div class="combat-log ${battle.combatLog.kind}">${battle.combatLog.text}</div>` : ''}

            ${battle.floorDefeated ? `
              <span class="combat-phase-tag">🏆 本層通關・獲得精讀結晶</span>
              <p style="font-size:0.9rem; color:var(--navy-900); font-weight:600; margin-bottom:14px;">${floor.crystal}</p>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                ${battle.floorIdx < d.floors.length - 1
                  ? `<button type="button" class="btn btn-green" style="width:100%;" id="goNextFloorBtn">進入 ${d.floors[battle.floorIdx + 1].floorNum}：${d.floors[battle.floorIdx + 1].section} ⚔️</button>`
                  : `<button type="button" class="btn btn-gold" style="width:100%;" id="goVictoryBtn">🏆 領取完整論文 5C 戰報 & 組會稿 →</button>`
                }
              </div>
            ` : !battle.shieldBroken ? `
              <span class="combat-phase-tag">階段 1 · 破盾斬（點擊左側原文）</span>
              <div class="combat-prompt">${floor.shieldMission}</div>
              ${battle.showShieldHint ? `<div class="combat-log info">💡 ${floor.shieldHint}</div>` : ''}
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-white btn-sm" id="toggleShieldHintBtn">💡 ${battle.showShieldHint ? '隱藏提示' : '看破盾提示'}</button>
                <button type="button" class="btn btn-navy btn-sm" id="skipShieldBtn">直接強攻考驗題 →</button>
              </div>
            ` : currentQ ? `
              <span class="combat-phase-tag">階段 2 · 聖光斬考驗 (${battle.qIdx + 1}/${floor.questions.length})</span>
              <div class="combat-prompt" style="white-space:pre-line;">${currentQ.q}</div>
              <div class="combat-choices">
                ${currentQ.options.map((opt, idx) => {
                  let cls = 'combat-choice-btn';
                  if (battle.qAnswered && idx === currentQ.answer) cls += ' correct';
                  else if (battle.qWrongSet.has(idx)) cls += ' wrong';
                  return `
                    <button type="button" class="${cls}" data-qopt="${idx}" ${battle.qAnswered ? 'disabled' : ''}>
                      <strong style="font-family:var(--font-mono);">${letters[idx]}.</strong>
                      <span>${opt}</span>
                    </button>
                  `;
                }).join('')}
              </div>
              ${battle.qAnswered ? `
                <button type="button" class="btn btn-green btn-sm" style="width:100%;" id="nextQuestionBtn">
                  ${battle.qIdx < floor.questions.length - 1 ? '下一招考驗 →' : '發動最終斬殺 ⚔️'}
                </button>
              ` : ''}
            ` : `
              <button type="button" class="btn btn-green" style="width:100%;" id="finishFloorBtn">⚔️ 給予致命一擊！</button>
            `}
          </div>
        </aside>
      </div>
    `;

    bindDungeonEvents(d, floor, noteKey);
  }

  function bindDungeonEvents(d, floor, noteKey) {
    document.getElementById('backToLobbyBtn').addEventListener('click', () => {
      battle.screen = 'lobby';
      render();
    });

    document.querySelectorAll('.floor-node').forEach((btn) => {
      btn.addEventListener('click', () => loadFloor(Number(btn.dataset.floor)));
    });

    // Field Note persistence
    const noteEl = document.getElementById('floorFieldNote');
    if (noteEl) {
      noteEl.addEventListener('input', (e) => {
        save.fieldNotes[noteKey] = e.target.value;
        persistSave();
      });
    }

    // Cast Translation Scroll (-15 MP)
    const transBtn = document.getElementById('castTranslateBtn');
    if (transBtn && !battle.scrollUnlocked) {
      transBtn.addEventListener('click', () => {
        if (battle.playerMp < 15) {
          showToast('💧 MP 不足 15！點一下左邊原文的點底線單字或橘底線長句就能免費充能 MP！');
          return;
        }
        battle.playerMp -= 15;
        battle.scrollUnlocked = true;
        playSfx('scan');
        showToast('✨ 施放翻譯捲軸！(-15 MP)');
        render();
      });
    }

    // Click Vocab (.vocab-glow) -> Scan + Add to Grimoire + +10 MP + -15 Monster HP
    document.querySelectorAll('.vocab-glow').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = el.dataset.vocab;
        const info = (d.vocab && d.vocab[key]) || RPG_GLOBAL_VOCAB[key];
        if (!info) return;

        save.grimoire[key] = info;
        persistSave();
        if (Object.keys(save.grimoire).length >= 3) unlockAchievement('vocab_hunter');

        battle.activeScanBox = {
          type: 'vocab',
          html: `<h4>🔍 鑑定眼｜${info.word} <span style="font-family:var(--font-mono); font-size:0.78rem; opacity:0.75;">${info.pos}</span></h4>
                 <div style="font-weight:700; color:#bae6fd; margin-bottom:4px;">${info.meaning}</div>
                 <div style="opacity:0.9;">${info.usage}</div>`
        };

        if (!battle.scannedKeys.has(`v:${key}`) && !battle.floorDefeated) {
          battle.scannedKeys.add(`v:${key}`);
          battle.playerMp = Math.min(100, battle.playerMp + 10);
          playSfx('scan');
          damageMonster(15, '-15 鑑定');
          showToast(`📖 已收錄「${info.word}」到圖鑑 (+10 MP)`);
        } else {
          playSfx('scan');
          render();
        }
        updateHud();
      });
    });

    // Click Dissect (.dissect-glow) -> S/V/O/M breakdown + +15 MP + -20 Monster HP
    document.querySelectorAll('.dissect-glow').forEach((el) => {
      el.addEventListener('click', (e) => {
        // If this sentence is ALSO the shield target and shield isn't broken yet, break shield too!
        const parentClue = el.closest('.clue-sent');
        if (parentClue && parentClue.dataset.clue === floor.targetClueId && !battle.shieldBroken) {
          // Let shield break trigger alongside dissection
          triggerShieldBreak();
        }
        e.stopPropagation();
        const key = el.dataset.dissect;
        const info = d.dissections && d.dissections[key];
        if (!info) return;

        unlockAchievement('bomb_defuser');
        battle.activeScanBox = {
          type: 'dissect',
          html: `<h4>✂️ 長難句結構拆解</h4>
                 <div style="background:#ffffff; color:#0e1e33; padding:10px 12px; border-radius:8px; font-family:var(--font-serif); margin:8px 0;">${info.html}</div>
                 <div style="margin-bottom:4px;"><strong>白話譯意：</strong>${info.zh}</div>
                 <div style="color:#fcd34d;"><strong>破解心法：</strong>${info.tip}</div>`
        };

        if (!battle.scannedKeys.has(`d:${key}`) && !battle.floorDefeated) {
          battle.scannedKeys.add(`d:${key}`);
          battle.playerMp = Math.min(100, battle.playerMp + 15);
          damageMonster(20, '-20 拆彈!');
          showToast('✂️ 長難句拆彈成功 (+15 MP)！');
        } else {
          playSfx('scan');
          render();
        }
      });
    });

    // Click Sentence (.clue-sent) -> Attempt Shield Break!
    document.querySelectorAll('.clue-sent').forEach((el) => {
      if (battle.shieldBroken && el.dataset.clue === floor.targetClueId) {
        el.classList.add('clue-hit');
      }
      el.addEventListener('click', () => {
        if (battle.shieldBroken || battle.floorDefeated) return;
        if (el.dataset.clue === floor.targetClueId) {
          triggerShieldBreak();
        } else {
          el.classList.add('clue-miss');
          playSfx('hurt');
          battle.playerHp = Math.max(20, battle.playerHp - 10);
          battle.combo = 0;
          battle.combatLog = {
            kind: 'bad',
            text: '這句還不是破盾目標喔！怪物反擊造成 -10 HP。可以點「💡 看破盾提示」快速定位！'
          };
          render();
          spawnFloatingDmg('-10 HP', true);
        }
      });
    });

    // Shield hint / skip buttons
    const hintBtn = document.getElementById('toggleShieldHintBtn');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        battle.showShieldHint = !battle.showShieldHint;
        render();
      });
    }

    const skipShieldBtn = document.getElementById('skipShieldBtn');
    if (skipShieldBtn) {
      skipShieldBtn.addEventListener('click', () => {
        battle.shieldBroken = true;
        battle.combatLog = { kind: 'info', text: '已切換至斬殺考驗！答對即可重創怪物！' };
        render();
      });
    }

    // Quiz Answer Choices
    const currentQ = floor.questions[battle.qIdx];
    document.querySelectorAll('.combat-choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.qopt);
        if (idx === currentQ.answer) {
          battle.qAnswered = true;
          battle.combo += 1;
          if (battle.combo >= 3) unlockAchievement('combo_3');
          battle.playerHp = Math.min(100, battle.playerHp + 10);
          const isLastQ = battle.qIdx === floor.questions.length - 1;
          const dmg = isLastQ ? Math.max(60, battle.monsterHp) : 55;
          battle.combatLog = { kind: 'good', text: `⚔️ 聖光斬命中！${currentQ.explain}` };
          damageMonster(dmg, `-${dmg} CRIT!`);
        } else {
          battle.qWrongSet.add(idx);
          battle.combo = 0;
          battle.playerHp = Math.max(15, battle.playerHp - 15);
          playSfx('hurt');
          battle.combatLog = { kind: 'bad', text: '攻擊被格擋！怪物反擊 -15 HP，再看一眼左側原文重新出招！' };
          render();
          spawnFloatingDmg('-15 HP', true);
        }
      });
    });

    const nextQBtn = document.getElementById('nextQuestionBtn');
    if (nextQBtn) {
      nextQBtn.addEventListener('click', () => {
        if (battle.qIdx < floor.questions.length - 1) {
          battle.qIdx += 1;
          battle.qAnswered = false;
          battle.qWrongSet = new Set();
          render();
        } else {
          markFloorDefeated();
          render();
        }
      });
    }

    const goNextFloorBtn = document.getElementById('goNextFloorBtn');
    if (goNextFloorBtn) {
      goNextFloorBtn.addEventListener('click', () => loadFloor(battle.floorIdx + 1));
    }

    const goVictoryBtn = document.getElementById('goVictoryBtn');
    if (goVictoryBtn) {
      goVictoryBtn.addEventListener('click', () => {
        battle.screen = 'victory';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  function triggerShieldBreak() {
    battle.shieldBroken = true;
    battle.combo += 1;
    battle.playerMp = Math.min(100, battle.playerMp + 15);
    unlockAchievement('first_shield');
    if (battle.combo >= 3) unlockAchievement('combo_3');
    battle.combatLog = {
      kind: 'good',
      text: '💥 破盾斬暴擊！護盾碎裂（+15 MP），現在回答下方考驗題給予怪物致命一擊！'
    };
    damageMonster(45, '-45 破盾!');
  }

  /* ------------------------------------------------------------------------
     3. Victory Screen + Full 5C Markdown Battle Report
     ------------------------------------------------------------------------ */
  function buildFullReportMarkdown(d) {
    const today = new Date().toISOString().slice(0, 10);
    const lines = [
      `# ${d.title}`,
      ``,
      `- **通關日期**：${today}`,
      `- **副本來源**：${d.subtitle}`,
      ``,
      `## 5 層精讀結晶（從頭到尾完整重點）`
    ];
    d.floors.forEach((f, idx) => {
      const note = save.fieldNotes[`${d.id}_${idx}`];
      lines.push(`- **${f.floorNum} ${f.section}**：${f.crystal.replace(/^【\dF 結晶】/, '')}`);
      if (note && note.trim()) {
        lines.push(`  - 📝 我的戰地筆記：${note.trim()}`);
      }
    });
    lines.push(
      ``,
      `---`,
      `## 組會 3 分鐘口頭報告稿`,
      `> 今天報告的論文是《${d.title}》。摘要與緒論指出：${d.floors[0].crystal.replace(/^【\dF 結晶】/, '')} 核心做法上，${d.floors[2].crystal.replace(/^【\dF 結晶】/, '')} 實驗結果顯示：${d.floors[3].crystal.replace(/^【\dF 結晶】/, '')} 不過這篇仍有以下限制值得延伸：${d.floors[4].crystal.replace(/^【\dF 結晶】/, '')}`
    );
    return lines.join('\n');
  }

  function renderVictoryReport(wrap) {
    const d = battle.dungeon;
    const md = buildFullReportMarkdown(d);
    wrap.innerHTML = `
      <section class="victory-shell">
        <div class="victory-hero">
          <div style="font-size:2.8rem; margin-bottom:6px;">🐉🏆</div>
          <h2>全 5 層地下城制霸！你已完整讀完這篇論文</h2>
          <p style="color:var(--navy-200); margin-bottom:0;">${d.title} · 本次攻略獲得 +${battle.sessionXp} XP</p>
        </div>
        <div class="victory-body">
          <h3 style="font-size:1.12rem; margin-bottom:6px;">📜 你的專屬「完整論文 5C 戰報＋組會報告稿」</h3>
          <p style="font-size:0.88rem; color:var(--text-sub);">系統已把 1F～5F 掉落的精讀結晶與你的戰地筆記自動彙整完成！</p>
          <pre class="report-pre" id="victoryReportPre"></pre>
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px;">
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="button" class="btn btn-navy btn-sm" id="copyReportBtn">📋 一鍵複製戰報</button>
              <button type="button" class="btn btn-white btn-sm" id="downloadReportBtn">⬇ 下載 .md 檔</button>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="button" class="btn btn-gold btn-sm" id="victoryUploadBtn">📄 上傳下一篇 PDF</button>
              <button type="button" class="btn btn-white btn-sm" id="victoryLobbyBtn">回副本大廳</button>
            </div>
          </div>
        </div>
      </section>
    `;

    document.getElementById('victoryReportPre').textContent = md;

    document.getElementById('copyReportBtn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(md);
        showToast('✓ 已複製完整戰報！可直接貼進 Notion / Obsidian');
      } catch {
        showToast('複製失敗，請手動選取複製');
      }
    });

    document.getElementById('downloadReportBtn').addEventListener('click', () => {
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'paperquest-report.md';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('✓ 已下載 paperquest-report.md');
    });

    document.getElementById('victoryUploadBtn').addEventListener('click', openUploadModal);
    document.getElementById('victoryLobbyBtn').addEventListener('click', () => {
      battle.screen = 'lobby';
      render();
    });
  }

  /* ------------------------------------------------------------------------
     Modals: PDF Upload / Vocab Grimoire / Achievements
     ------------------------------------------------------------------------ */
  function openUploadModal() {
    document.getElementById('uploadModal').classList.remove('hidden');
    document.getElementById('uploadStatus').textContent = '';
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  function openGrimoireModal() {
    const body = document.getElementById('grimoireBody');
    const items = Object.values(save.grimoire);
    if (items.length === 0) {
      body.innerHTML = `<p style="color:var(--text-sub);">你還沒收錄任何單字！進入副本後，點擊原文中<strong>藍色點底線的英文學術詞</strong>，就會自動收錄到這裡並充能 MP！</p>`;
    } else {
      body.innerHTML = `
        <div class="grimoire-grid">
          ${items.map((it) => `
            <div class="grimoire-item">
              <div style="font-family:var(--font-serif); font-weight:700; font-size:1.05rem; color:var(--navy-900);">
                ${it.word} <span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--navy-600);">${it.pos}</span>
              </div>
              <div style="font-size:0.86rem; font-weight:600; color:var(--navy-700); margin:3px 0;">${it.meaning}</div>
              <div style="font-size:0.8rem; color:var(--text-sub);">${it.usage}</div>
            </div>
          `).join('')}
        </div>
      `;
    }
    document.getElementById('grimoireModal').classList.remove('hidden');
  }

  function openAchievementsModal() {
    const body = document.getElementById('achievementsBody');
    body.innerHTML = ACHIEVEMENTS.map((a) => {
      const done = save.achievements.includes(a.id);
      return `
        <div class="achieve-item ${done ? 'unlocked' : ''}">
          <div style="font-size:1.6rem;">${a.icon}</div>
          <div style="flex:1;">
            <div style="font-weight:700; color:var(--navy-900);">${a.name} ${done ? '✓' : '🔒'}</div>
            <div style="font-size:0.82rem; color:var(--text-sub);">${a.desc}</div>
          </div>
        </div>
      `;
    }).join('');
    document.getElementById('achievementsModal').classList.remove('hidden');
  }

  function initModalsAndHud() {
    document.getElementById('hudHomeBtn').addEventListener('click', () => {
      battle.screen = 'lobby';
      render();
    });
    document.getElementById('hudUploadBtn').addEventListener('click', openUploadModal);
    document.getElementById('hudGrimoireBtn').addEventListener('click', openGrimoireModal);
    document.getElementById('hudAchBtn').addEventListener('click', openAchievementsModal);
    document.getElementById('hudSoundBtn').addEventListener('click', () => {
      save.soundOn = !save.soundOn;
      persistSave();
      updateHud();
    });

    ['uploadModal', 'grimoireModal', 'achievementsModal'].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('click', (e) => {
        if (e.target.id === id) closeModal(id);
      });
    });

    document.getElementById('closeUploadBtn').addEventListener('click', () => closeModal('uploadModal'));
    document.getElementById('closeGrimoireBtn').addEventListener('click', () => closeModal('grimoireModal'));
    document.getElementById('closeAchBtn').addEventListener('click', () => closeModal('achievementsModal'));

    const dropzone = document.getElementById('pdfDropzone');
    const fileInput = document.getElementById('pdfFileInput');
    const statusEl = document.getElementById('uploadStatus');
    const titleInput = document.getElementById('customTitleInput');
    const textInput = document.getElementById('customTextInput');

    async function handleFile(file) {
      if (!file) return;
      const cleanName = file.name.replace(/\.(pdf|txt)$/i, '');
      statusEl.textContent = `⏳ 正在解析「${file.name}」（最多讀取前 25 頁全文）...`;
      try {
        const extracted = /\.pdf$/i.test(file.name) ? await extractFullPdfForDungeon(file) : await file.text();
        titleInput.value = cleanName;
        textInput.value = extracted;
        statusEl.textContent = `✓ 成功擷取 ${extracted.length.toLocaleString()} 字元！按下方按鈕立即開啟 5 層打怪副本！`;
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

    document.getElementById('buildDungeonBtn').addEventListener('click', () => {
      const raw = textInput.value.trim();
      if (raw.length < 100) {
        statusEl.textContent = '⚠ 請上傳文字版 PDF，或貼上至少 5 句以上的英文論文全文喔！';
        return;
      }
      try {
        const d = buildCustomDungeonFromText(titleInput.value.trim(), raw);
        customDungeon = d;
        localStorage.setItem(KEYS.CUSTOM, JSON.stringify(d));
        save.clearedFloors[d.id] = [];
        unlockAchievement('pdf_raider');
        closeModal('uploadModal');
        showToast(`⚔️ 專屬 5 層副本「${d.title}」生成完畢！`);
        enterDungeon(d.id, 0);
      } catch (err) {
        statusEl.textContent = `⚠ ${err.message}`;
      }
    });
  }

  function init() {
    initModalsAndHud();
    updateHud();
    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

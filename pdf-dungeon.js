/* ==========================================================================
   PaperQuest RPG — Full-Paper PDF / Text → 5-Floor Playable RPG Dungeon
   ========================================================================== */

const RPG_GLOBAL_VOCAB = {
  however: { word: 'however', pos: 'adv.', meaning: '然而（強轉折）', usage: '前面是背景或前人優點，後面緊接研究痛點或關鍵限制。' },
  although: { word: 'although', pos: 'conj.', meaning: '儘管、雖然', usage: '讓步子句可快速掃過，重點一定在逗號後面的主句。' },
  whereas: { word: 'whereas', pos: 'conj.', meaning: '相較於、然而', usage: '常用於實驗對比，拉開本文方法與對照組的差距。' },
  propose: { word: 'propose', pos: 'v.', meaning: '提出（核心新方法）', usage: '看到 "we propose..." 立刻停下來，這就是整篇論文的主角！' },
  proposed: { word: 'proposed', pos: 'adj.', meaning: '本文所提出的', usage: '用來指代作者自己的方法，與 existing / prior work 區分。' },
  demonstrate: { word: 'demonstrate', pos: 'v.', meaning: '證明、實驗顯示', usage: '後面緊接最核心的量化證據或實驗結論。' },
  outperform: { word: 'outperform', pos: 'v.', meaning: '表現優於、擊敗對手', usage: '實驗段高頻動詞，後面必接 Baseline 與進步幅度。' },
  outperforms: { word: 'outperforms', pos: 'v.', meaning: '表現優於、擊敗對手', usage: '實驗段高頻動詞，後面必接 Baseline 與進步幅度。' },
  baseline: { word: 'baseline', pos: 'n.', meaning: '基準對照組', usage: '衡量本文方法是否真的有進步的比較標準。' },
  ablation: { word: 'ablation', pos: 'n.', meaning: '消融實驗', usage: '逐一拿掉模組測試，證明每個設計都不可或缺。' },
  limitation: { word: 'limitation', pos: 'n.', meaning: '研究限制、適用邊界', usage: 'Pass 3 挖自己專題／碩論題目的黃金線索！' },
  limitations: { word: 'limitations', pos: 'n.', meaning: '研究限制、弱點', usage: '了解方法在什麼條件下會失效。' },
  'trade-off': { word: 'trade-off', pos: 'n.', meaning: '權衡、取捨', usage: '例如速度與準確度的拉扯，常見於方法與討論段。' },
  bottleneck: { word: 'bottleneck', pos: 'n.', meaning: '效能瓶頸', usage: '點出現有技術非解決不可的卡關點。' },
  significant: { word: 'significant', pos: 'adj.', meaning: '顯著的（常指統計顯著）', usage: '在實驗中代表差異不是隨機誤差造成的。' },
  framework: { word: 'framework', pos: 'n.', meaning: '系統框架、架構', usage: '代表作者提出的是一套可模組化的方法論。' },
  hypothesis: { word: 'hypothesis', pos: 'n.', meaning: '研究假說', usage: '整篇實驗設計的核心驗證目標。' },
  empirical: { word: 'empirical', pos: 'adj.', meaning: '實證的、基於實驗觀察的', usage: '代表這是從真實實驗數據中觀察到的現象。' },
  mitigate: { word: 'mitigate', pos: 'v.', meaning: '減緩、降低問題', usage: '學術界常用來謙遜表達「有效降低某個缺陷」。' },
  robust: { word: 'robust', pos: 'adj.', meaning: '穩健的、抗干擾的', usage: '表示方法在雜訊或環境變化下依然穩定。' },
  consequently: { word: 'consequently', pos: 'adv.', meaning: '因此、導致', usage: '因果連結詞，引出缺陷造成的嚴重後果或設計帶來的好處。' },
  evaluate: { word: 'evaluate', pos: 'v.', meaning: '評估、驗證', usage: '實驗章節起手式，交代資料集與指標。' },
  benchmark: { word: 'benchmark', pos: 'n.', meaning: '基準測試集', usage: '領域內公認用來公平比較的標準測試。' },
  accuracy: { word: 'accuracy', pos: 'n.', meaning: '準確度', usage: '常見成效指標之一。' },
  efficiency: { word: 'efficiency', pos: 'n.', meaning: '效率（算力／時間／能耗）', usage: '工程與系統論文核心指標。' }
};

const FLOOR_TEMPLATES = [
  { floorNum: '1F', defaultSec: 'Abstract（摘要）', monsterName: '摘要迷霧靈', monsterTitle: '1F 入口小怪 · 抓出摘要核心', monsterType: 'wisp', maxHp: 100, clueType: 'problem', cluePrompt: '在左側 1F 原文中，點擊「點出背景痛點或轉折問題」的那一句破盾！' },
  { floorNum: '2F', defaultSec: 'Introduction（緒論）', monsterName: '文獻迷宮守衛', monsterTitle: '2F 守衛 · 找出研究缺口', monsterType: 'guardian', maxHp: 120, clueType: 'method', cluePrompt: '在左側 2F 原文中，點擊「引出本文方向／提出方法」的那一句破盾！' },
  { floorNum: '3F', defaultSec: 'Methodology（研究方法）', monsterName: '架構魔像', monsterTitle: '3F 精英怪 · 拆解核心方法', monsterType: 'golem', maxHp: 140, clueType: 'method', cluePrompt: '在左側 3F 原文中，點擊「說明具體方法／架構／設計」的那一句破盾！' },
  { floorNum: '4F', defaultSec: 'Experiments（實驗與結果）', monsterName: '數據審判官', monsterTitle: '4F 精英怪 · 檢驗數據與證據', monsterType: 'warden', maxHp: 150, clueType: 'result', cluePrompt: '在左側 4F 原文中，點擊「呈現關鍵實驗數據或效能對比」的那一句破盾！' },
  { floorNum: '5F', defaultSec: 'Discussion & Boss（魔王殿）', monsterName: '審稿人巨龍 Reviewer #2', monsterTitle: '5F 最終大魔王 · 審視限制與結論', monsterType: 'dragon', maxHp: 180, clueType: 'limit', cluePrompt: '最終破盾：在左側 5F 原文中，點擊「點出限制、權衡或未來展望」的那一句！' }
];

const CLUE_REGEX = {
  problem: /\b(however|although|yet|whereas|challenge|suffer|bottleneck|limited|drawback|difficult|fails?|degrad|problem|gap|expensive)\b/i,
  method: /\b(propose|proposed|introduce|framework|architecture|algorithm|mechanism|fabricat|synthesiz|design|module|approach|method|we\s+develop|we\s+present)\b/i,
  result: /\b(outperform|achiev|demonstrat|experiment|result|ablation|accuracy|reduc|improv|p\s*[<≤]\s*0\.0|%|fold|benchmark|evaluat)\b/i,
  limit: /\b(limitation|trade-off|future\s+work|assumption|cannot\s+be|remain|may\s+induce|degrade|caveat|conclu|overall|summary)\b/i
};

function rpgEscape(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rpgSplitSentences(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/-\s+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25);
}

async function extractFullPdfForDungeon(file) {
  if (typeof window.pdfjsLib === 'undefined') {
    throw new Error('PDF 解析元件尚未載入，請確認網路連線後重試，或直接複製貼上英文全文！');
  }
  const buf = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
  const maxPages = Math.min(pdf.numPages, 25);
  let out = '';
  for (let i = 1; i <= maxPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    out += content.items.map((it) => it.str).join(' ') + '\n\n';
  }
  const cleaned = out.replace(/-\s+/g, '').replace(/[ \t]{2,}/g, ' ').trim();
  if (cleaned.length < 100) {
    throw new Error('這份 PDF 可能是掃描圖片檔（擷取不到文字），請改用文字版 PDF 或直接貼上英文論文全文！');
  }
  return cleaned;
}

function autoDissectForRpg(sentence) {
  const safe = rpgEscape(sentence);
  const m1 = sentence.match(/^((?:Although|While|Whereas|Because|Since|Given|Despite|Inspired|To\s+\w+|In\s+order\s+to)[^,]{10,120},)\s+(.+)$/i);
  if (m1) {
    return {
      html: `<span class="clause-m">${rpgEscape(m1[1])}</span> <span class="clause-s">${rpgEscape(m1[2])}</span>`,
      zh: '前半黃色區為讓步／條件／目的修飾子句，真正的重點在後半藍色主句！',
      tip: '閱讀長難句時先跳過逗號前的修飾語，直接抓住主句主詞＋動詞就秒懂！'
    };
  }
  const m2 = sentence.match(/^(.{25,}?)(,\s*(?:which|where|indicating|demonstrating|suggesting|confirming|resulting|rendering|showing)\b.+)$/i);
  if (m2) {
    return {
      html: `<span class="clause-s">${rpgEscape(m2[1])}</span><span class="clause-m">${rpgEscape(m2[2])}</span>`,
      zh: '前半藍色區為核心主句事實，後半黃色區為補充推論或影響。',
      tip: '先讀懂前半句的主事實，後半句只是補充說明「這代表什麼意義」。'
    };
  }
  return {
    html: `<span class="clause-s">${safe}</span>`,
    zh: '這是一句資訊密度高的學術長句，建議先找主詞與核心動詞，再看介系詞修飾細節。',
    tip: '看到 of / in / with / for 片語先在腦中括號起來，主幹立刻浮現！'
  };
}

function buildCustomDungeonFromText(title, rawText) {
  const allSentences = rpgSplitSentences(rawText);
  if (allSentences.length < 5) {
    throw new Error('請貼上至少 5 句以上的英文論文內容（或上傳完整 PDF），才能自動生成 5 層地下城！');
  }

  // Distribute ALL sentences evenly across 5 floors (preserving full paper reading!)
  const chunkSize = Math.max(1, Math.ceil(allSentences.length / 5));
  const vocabOut = {};
  const dissectionsOut = {};
  const vocabKeys = Object.keys(RPG_GLOBAL_VOCAB);
  const vocabRegex = new RegExp(`\\b(${vocabKeys.join('|')})\\b`, 'gi');

  const floors = FLOOR_TEMPLATES.map((tpl, fIdx) => {
    const start = fIdx * chunkSize;
    const floorSents = allSentences.slice(start, fIdx === 4 ? allSentences.length : start + chunkSize);
    const activeSents = floorSents.length > 0 ? floorSents : [allSentences[Math.min(fIdx, allSentences.length - 1)]];

    // Pick best target clue sentence on this floor
    let targetIdx = activeSents.findIndex((s) => CLUE_REGEX[tpl.clueType].test(s));
    if (targetIdx === -1) targetIdx = 0;
    const targetClueId = `cust-f${fIdx}-c${targetIdx}`;
    const targetSentencePlain = activeSents[targetIdx];

    // Group sentences into readable paragraphs (3 sentences per paragraph)
    let dissectedOnFloor = false;
    const enrichedSents = activeSents.map((sent, sIdx) => {
      const clueId = `cust-f${fIdx}-c${sIdx}`;
      let innerHtml = '';
      const words = sent.split(/\s+/).length;
      if (!dissectedOnFloor && words >= 18 && /(although|while|whereas|which|indicating|demonstrating|suggesting|to\s+\w+)/i.test(sent)) {
        dissectedOnFloor = true;
        const dKey = `cust-d-${fIdx}-${sIdx}`;
        dissectionsOut[dKey] = autoDissectForRpg(sent);
        innerHtml = `<span class="dissect-glow" data-dissect="${dKey}">${rpgEscape(sent)}</span>`;
      } else {
        innerHtml = rpgEscape(sent).replace(vocabRegex, (m) => {
          const low = m.toLowerCase();
          if (RPG_GLOBAL_VOCAB[low]) {
            vocabOut[low] = RPG_GLOBAL_VOCAB[low];
            return `<span class="vocab-glow" data-vocab="${low}">${m}</span>`;
          }
          return m;
        });
      }
      return `<span class="clue-sent" data-clue="${clueId}">${innerHtml}</span>`;
    });

    const paragraphs = [];
    for (let i = 0; i < enrichedSents.length; i += 3) {
      paragraphs.push(enrichedSents.slice(i, i + 3).join(' '));
    }

    // Build 1–2 battle questions directly from this floor's text
    const questions = [];
    const foundVocab = vocabKeys.find((k) => new RegExp(`\\b${k}\\b`, 'i').test(activeSents.join(' ')));
    if (foundVocab) {
      const hostSent = activeSents.find((s) => new RegExp(`\\b${foundVocab}\\b`, 'i').test(s)) || activeSents[0];
      const masked = hostSent.replace(new RegExp(`\\b${foundVocab}\\b`, 'i'), '________');
      const distractors = vocabKeys.filter((k) => k !== foundVocab).sort(() => Math.random() - 0.5).slice(0, 2);
      const opts = [foundVocab, ...distractors].sort(() => Math.random() - 0.5);
      questions.push({
        q: `斬殺考驗：根據本層原文語境，空格處最適合填入哪個學術詞彙？\n「${masked.slice(0, 180)}」`,
        options: opts.map((o) => `${o}（${RPG_GLOBAL_VOCAB[o].meaning}）`),
        answer: opts.indexOf(foundVocab),
        explain: `原文使用 "${foundVocab}"（${RPG_GLOBAL_VOCAB[foundVocab].meaning}）。${RPG_GLOBAL_VOCAB[foundVocab].usage}`
      });
    } else {
      questions.push({
        q: `斬殺考驗：讀完 ${tpl.floorNum}（${tpl.defaultSec}）這段內容後，以下哪個閱讀策略最能幫助你抓重點？`,
        options: [
          '先抓出每段第一句（主題句）與轉折／數據訊號詞，並用一句話寫下戰地筆記',
          '從第一個介系詞開始逐字查字典背誦',
          '跳過所有數字與對比句只看人名'
        ],
        answer: 0,
        explain: '抓主題句＋訊號詞＋寫一句自己的白話筆記，就是高效精讀英文論文的黃金法則！'
      });
    }

    const cluePreview = targetSentencePlain.length > 90 ? targetSentencePlain.slice(0, 90) + '...' : targetSentencePlain;

    return {
      floorNum: tpl.floorNum,
      section: tpl.defaultSec,
      monsterName: tpl.monsterName,
      monsterTitle: tpl.monsterTitle,
      monsterType: tpl.monsterType,
      maxHp: tpl.maxHp,
      shieldMission: `🛡️ 破盾任務：${tpl.cluePrompt}`,
      shieldHint: `提示：在左側原文中尋找開頭為 "${targetSentencePlain.slice(0, 32)}..." 的這一句！`,
      targetClueId,
      paragraphs,
      zhScroll: `【${tpl.floorNum} 速讀導引】本層共收錄你論文中的 ${activeSents.length} 句完整原文。建議先點擊文中點底線的學術詞彙與橘底線長難句充能 MP，並鎖定關鍵句：「${cluePreview}」。`,
      crystal: `【${tpl.floorNum} 結晶】${cluePreview}`,
      questions
    };
  });

  return {
    id: 'custom-dungeon',
    isCustom: true,
    badge: '📄 你的專屬 5 層 PDF 副本',
    title: (title && title.trim()) || '我上傳的英文論文副本',
    subtitle: `已將你的完整論文（共 ${allSentences.length} 句）切分為 1F～5F 地下城`,
    desc: '完整保留你上傳論文的每一段原文！從 1F 打到 5F Reviewer #2，通關後自動幫你合成完整 5C 戰報與組會報告稿！',
    vocab: vocabOut,
    dissections: dissectionsOut,
    floors
  };
}

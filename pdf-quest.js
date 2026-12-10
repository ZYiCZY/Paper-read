/* ==========================================================================
   PaperQuest — PDF / Text Upload → Automatic Playable Game Generator
   (100% browser-local, zero API keys, zero setup)
   ========================================================================== */

const QUEST_SIGNALS = {
  problem: /\b(however|although|yet|whereas|challenge|challenges|suffer|bottleneck|limited|drawback|difficult|fails?|degrad|expensive|incurs?|problem|gap|insufficient)\b/i,
  method: /\b(propose|proposed|introduce|framework|architecture|algorithm|mechanism|fabricat|synthesiz|design|module|approach|method|we\s+develop|we\s+present)\b/i,
  result: /\b(outperform|achiev|demonstrat|experiment|result|ablation|accuracy|reduc|improv|p\s*[<≤]\s*0\.0|%|fold|benchmark|evaluat)\b/i,
  limit: /\b(limitation|trade-off|future\s+work|assumption|cannot\s+be|remain|may\s+induce|degrade|caveat|further\s+study)\b/i
};

const QUEST_VOCAB_POOL = [
  { word: 'however', zh: '然而（轉折，引出痛點）' },
  { word: 'although', zh: '儘管（讓步，重點在後半句）' },
  { word: 'propose', zh: '提出（核心新方法）' },
  { word: 'demonstrate', zh: '實驗證明、顯示' },
  { word: 'outperform', zh: '表現優於、勝過對手' },
  { word: 'baseline', zh: '對照組、基準方法' },
  { word: 'ablation', zh: '消融實驗（拔掉零件驗證）' },
  { word: 'limitation', zh: '研究限制、適用邊界' },
  { word: 'significant', zh: '具統計顯著性的' },
  { word: 'framework', zh: '系統框架、架構' },
  { word: 'bottleneck', zh: '效能瓶頸、卡點' },
  { word: 'mitigate', zh: '減緩、降低問題' },
  { word: 'trade-off', zh: '權衡、取捨' },
  { word: 'consequently', zh: '因此、導致' }
];

function pqEscapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pqSplitSentences(raw) {
  return String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/-\s+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 35 && s.length <= 320);
}

function highlightSignal(sentence, regex) {
  const safe = pqEscapeHtml(sentence);
  return safe.replace(regex, (m) => `<span class="signal-word">${m}</span>`);
}

async function extractPdfTextLocal(file) {
  if (typeof window.pdfjsLib === 'undefined') {
    throw new Error('PDF 解析元件載入中，請稍候再試，或直接複製貼上英文文字！');
  }
  const buf = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
  const maxPages = Math.min(pdf.numPages, 12);
  let text = '';
  for (let i = 1; i <= maxPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((it) => it.str).join(' ') + '\n\n';
  }
  const cleaned = text.replace(/-\s+/g, '').replace(/[ \t]{2,}/g, ' ').trim();
  if (cleaned.length < 80) {
    throw new Error('這份 PDF 可能是掃描圖片檔（擷取不到文字），請改用文字版 PDF 或直接貼上英文摘要與段落！');
  }
  return cleaned;
}

function splitSentenceForBomb(sentence) {
  // Pattern 1: Leading clause before comma
  const m1 = sentence.match(/^((?:Although|While|Whereas|Because|Since|Given|Despite|Inspired|To\s+\w+|In\s+order\s+to)[^,]{10,120},)\s+(.+)$/i);
  if (m1) {
    return [
      { text: m1[1].trim(), role: 'modifier', zh: '【修飾子句】開頭讓步／目的／條件，可先略過' },
      { text: m1[2].trim(), role: 'core', zh: '【核心主句】這句話真正的主角與重點！' }
    ];
  }
  // Pattern 2: Trailing participle or relative clause
  const m2 = sentence.match(/^(.{25,}?)(,\s*(?:which|where|indicating|demonstrating|suggesting|confirming|resulting|rendering|showing|while)\b.+)$/i);
  if (m2) {
    return [
      { text: m2[1].trim(), role: 'core', zh: '【核心主句】先抓前半句的核心事實！' },
      { text: m2[2].trim(), role: 'modifier', zh: '【修飾子句】逗號後的補充說明，第二遍再細看' }
    ];
  }
  // Pattern 3: Split around 'that'
  const m3 = sentence.match(/^(.{18,}?)(\s+that\s+.{15,})$/i);
  if (m3) {
    return [
      { text: m3[1].trim(), role: 'modifier', zh: '【引導前綴】主句引導詞' },
      { text: m3[2].trim(), role: 'core', zh: '【核心內容】that 後面才是作者真正想表達的重點！' }
    ];
  }
  return null;
}

function buildCustomGameCampaign(title, rawText) {
  const sentences = pqSplitSentences(rawText);
  if (sentences.length < 2) {
    throw new Error('英文內容太短囉！請至少貼上 3 句以上的論文段落（例如摘要或緒論），才能幫你生成闖關遊戲。');
  }

  const problemSent = sentences.find((s) => QUEST_SIGNALS.problem.test(s)) || sentences[0];
  const methodSent = sentences.find((s) => s !== problemSent && QUEST_SIGNALS.method.test(s)) || sentences[1] || sentences[0];
  const resultSent = sentences.find((s) => s !== problemSent && s !== methodSent && QUEST_SIGNALS.result.test(s)) || sentences[Math.min(2, sentences.length - 1)];
  const limitSent = sentences.find((s) => s !== problemSent && s !== methodSent && QUEST_SIGNALS.limit.test(s)) || sentences[sentences.length - 1];

  const steps = [];

  // Stage 1: Click-the-sentence (Problem / Gap)
  const pool1 = [problemSent, methodSent, resultSent].filter((v, i, a) => a.indexOf(v) === i);
  while (pool1.length < 3 && sentences.length > pool1.length) {
    const extra = sentences.find((s) => !pool1.includes(s));
    if (!extra) break;
    pool1.push(extra);
  }
  const shuffled1 = [...pool1].sort(() => Math.random() - 0.5);
  const ans1 = shuffled1.indexOf(problemSent);

  steps.push({
    type: 'click-sentence',
    stageTag: '第 1 關｜你的論文・痛點偵探',
    mentorText: '我們直接從你上傳的論文開始！第一招：掃描 <strong>However / Although / challenge / suffer / limited</strong>，先把這篇要解決的「痛點」抓出來！',
    missionTitle: '👆 點擊下面哪一句最像是在講「研究痛點或現有問題」？',
    hint: '提示：找有藍色亮燈訊號詞（或提到問題、挑戰、瓶頸）的那一句！',
    sentences: shuffled1.map((s) => ({
      en: s === problemSent ? highlightSignal(s, QUEST_SIGNALS.problem) : pqEscapeHtml(s),
      zh: s === problemSent ? '（系統偵測到痛點／轉折訊號詞）' : '（你論文中的其他句子）'
    })),
    answerIndex: ans1,
    successMsg: '抓到了！這句就是這篇論文的痛點線索，已自動幫你收錄進通關後的「組會小抄」！',
    wrongMsg: '這句比較像方法或背景喔～再看一次：找有轉折或點出困難／瓶頸的那一句！'
  });

  // Stage 2: Click-the-sentence (Method)
  if (methodSent !== problemSent) {
    const pool2 = [methodSent, problemSent, resultSent].filter((v, i, a) => a.indexOf(v) === i);
    while (pool2.length < 3 && sentences.length > pool2.length) {
      const extra = sentences.find((s) => !pool2.includes(s));
      if (!extra) break;
      pool2.push(extra);
    }
    const shuffled2 = [...pool2].sort(() => Math.random() - 0.5);
    const ans2 = shuffled2.indexOf(methodSent);

    steps.push({
      type: 'click-sentence',
      stageTag: '第 2 關｜你的論文・核心解法偵探',
      mentorText: '痛點找到了，接著找主角！掃描 <strong>propose / introduce / framework / method / design</strong>，點出作者到底提出了什麼新做法！',
      missionTitle: '👆 點擊「作者提出的核心方法／做法」是哪一句？',
      hint: '提示：看哪一句有藍色亮燈的方法動詞（propose / introduce / design 等）！',
      sentences: shuffled2.map((s) => ({
        en: s === methodSent ? highlightSignal(s, QUEST_SIGNALS.method) : pqEscapeHtml(s),
        zh: s === methodSent ? '（系統偵測到方法／提出貢獻訊號詞）' : '（你論文中的其他句子）'
      })),
      answerIndex: ans2,
      successMsg: '漂亮！你已經抓出這篇論文最重要的核心方法，系統已同步存進通關小抄！',
      wrongMsg: '再找找看！作者介紹自己新做法時通常會用 propose / introduce / framework 等字眼喔！'
    });
  }

  // Stage 3: Long-Sentence Bomb Defusal from their own paper
  let bombBlocks = null;
  for (const s of sentences) {
    if (s.split(/\s+/).length >= 16) {
      const candidate = splitSentenceForBomb(s);
      if (candidate) {
        bombBlocks = candidate;
        break;
      }
    }
  }
  if (bombBlocks) {
    steps.push({
      type: 'bomb-defusal',
      stageTag: '第 3 關｜你的論文・長難句拆彈',
      mentorText: '系統從你上傳的論文抓出了一句超長英文句！別怕長句，直接<strong>點掉「修飾子句積木」</strong>，把核心主句留出來！',
      missionTitle: '✂️ 點掉「修飾子句（讓步／補充說明）」積木，留下核心主句！',
      hint: '提示：開頭有 Although / While / To... 或逗號後有 which / V-ing 的那一塊就是修飾語！',
      blocks: bombBlocks,
      successMsg: '拆彈成功！💥 把修飾子句拿掉後，是不是瞬間看懂這句長難句在講什麼了？',
      wrongMsg: '哎呀這塊是核心主句，不能剪掉！請點另外那一塊修飾子句！'
    });
  }

  // Stage 4: Context Cloze Quiz from their own paper
  let clozeStep = null;
  for (const s of sentences) {
    const found = QUEST_VOCAB_POOL.find((v) => new RegExp(`\\b${v.word}\\b`, 'i').test(s));
    if (found) {
      const masked = pqEscapeHtml(s).replace(new RegExp(`\\b${found.word}\\b`, 'i'), '<span class="signal-word">________</span>');
      const distractors = QUEST_VOCAB_POOL.filter((v) => v.word !== found.word)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2);
      const opts = [found, ...distractors].sort(() => Math.random() - 0.5);
      const ansIdx = opts.findIndex((o) => o.word === found.word);
      clozeStep = {
        type: 'choice',
        stageTag: `第 ${steps.length + 1} 關｜你的論文・關鍵訊號詞驗收`,
        mentorText: '最後一關驗收！看看你能不能從上下文語意，把這篇論文裡最關鍵的學術訊號詞拼回去！',
        missionTitle: '🧩 根據前後文，空格處在原文中最適合填入哪個詞？',
        hint: `提示：這個詞的意思是「${found.zh}」。`,
        excerpt: masked,
        options: opts.map((o) => `${o.word}（${o.zh}）`),
        answerIndex: ansIdx,
        successMsg: `🏆 通關成功！原文正是使用 <strong>${found.word}</strong>（${found.zh}）。快點下方領取你的專屬論文小抄！`,
        wrongMsg: `再想一下語境喔！提示：這裡需要表達「${found.zh}」的詞。`
      };
      break;
    }
  }

  if (clozeStep) {
    steps.push(clozeStep);
  } else {
    // Fallback Boss check
    steps.push({
      type: 'choice',
      stageTag: `第 ${steps.length + 1} 關｜精熟度總檢核`,
      mentorText: '太棒了！最後一題確認你的 Pass 3 批判思維：讀完這篇後，怎麼做才算真正「讀到精熟」？',
      missionTitle: '👾 讀完你上傳的這篇論文，以下哪種做法最能幫助你寫進專題或碩論？',
      hint: '提示：精熟不是背單字，而是找出作者還沒解決的限制並連結到自己的研究！',
      excerpt: pqEscapeHtml(limitSent),
      options: [
        '逐字背誦英文摘要直到一字不漏',
        '抓出痛點、核心方法、關鍵數據與研究限制，並思考如何延伸到自己的題目',
        '只把標題存起來就不看內文'
      ],
      answerIndex: 1,
      successMsg: '🏆 通關成功！系統已經幫你把這篇論文的重點整理成「組會小抄」了！',
      wrongMsg: '讀論文的重點不是死背英文，而是抓住結構、證據與研究限制喔！'
    });
  }

  return {
    id: 'custom-campaign',
    isCustom: true,
    badge: '📄 你的專屬論文攻略',
    title: (title && title.trim()) || '我上傳的英文論文',
    desc: `已自動從你的論文切出 ${steps.length} 個互動闖關任務（痛點偵探 → 解法偵探 → 長難句拆彈 → 驗收通關）！`,
    cheatsheet: {
      problem: problemSent,
      method: methodSent,
      result: resultSent,
      limit: limitSent
    },
    steps
  };
}

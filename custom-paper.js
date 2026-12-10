/* ==========================================================================
   PaperCraft — Custom Paper Importer (PDF / Text), Auto-Analyzer,
   Auto-Quiz Engine & AI Prompt JSON Importer
   ========================================================================== */

const GLOBAL_ACADEMIC_VOCAB = {
  however: { word: 'however', pos: 'adv.', meaning: '然而、但是（強轉折）', usage: '論文最強烈的訊號詞之一！前面通常是背景或前人優點，後面緊接「研究痛點」或「關鍵限制」。' },
  although: { word: 'although', pos: 'conj.', meaning: '儘管、雖然（讓步）', usage: '讓步子句可快速掃過，真正重點一定在逗號後面的主句。' },
  whereas: { word: 'whereas', pos: 'conj.', meaning: '然而、相較於（對比）', usage: '用來拉開本文方法與對照組（Baseline）之間的差距。' },
  propose: { word: 'propose', pos: 'v.', meaning: '提出（新方法／架構）', usage: '看到 "we propose..." 立刻停下來！這句就是整篇論文的核心貢獻。' },
  proposed: { word: 'proposed', pos: 'adj.', meaning: '本文所提出的', usage: '指代作者自己的方法，用來與 existing / prior methods 區分。' },
  demonstrate: { word: 'demonstrate', pos: 'v.', meaning: '證明、實驗顯示', usage: '常出現在摘要與實驗段，後面緊跟核心實驗證據或量化數據。' },
  outperform: { word: 'outperform', pos: 'v.', meaning: '表現優於、勝過', usage: '實驗章節高頻動詞，後面通常接著被擊敗的 Baseline 與進步幅度。' },
  outperforms: { word: 'outperforms', pos: 'v.', meaning: '表現優於、勝過', usage: '實驗章節高頻動詞，後面通常接著被擊敗的 Baseline 與進步幅度。' },
  baseline: { word: 'baseline', pos: 'n.', meaning: '基準方法、對照組', usage: '用來衡量本文方法是否真的有進步的比較標準。' },
  baselines: { word: 'baselines', pos: 'n.', meaning: '基準方法群、對照組', usage: '檢視實驗公平性時，要看作者有沒有跟最新最強的 baselines 比較。' },
  ablation: { word: 'ablation', pos: 'n.', meaning: '消融實驗（逐一移除元件驗證）', usage: '用來證明作者設計的每個模組都真的有效，不是多餘的。' },
  limitation: { word: 'limitation', pos: 'n.', meaning: '研究限制、適用邊界', usage: '找自己專題或碩論題目的黃金線索！看作者承認哪裡還沒解好。' },
  limitations: { word: 'limitations', pos: 'n.', meaning: '研究限制、弱點', usage: 'Pass 3 批判閱讀必看，了解方法在什麼條件下會失效。' },
  'trade-off': { word: 'trade-off', pos: 'n.', meaning: '權衡、取捨', usage: '例如速度與準確度的拉扯，常出現在方法設計與討論段。' },
  bottleneck: { word: 'bottleneck', pos: 'n.', meaning: '瓶頸、效能卡點', usage: '緒論高頻詞，用來強調現有技術非解不可的痛點。' },
  significant: { word: 'significant', pos: 'adj.', meaning: '顯著的（常指具統計顯著性）', usage: '在實驗數據中代表差異不是隨機誤差造成的。' },
  significantly: { word: 'significantly', pos: 'adv.', meaning: '顯著地、大幅地', usage: '用來強調實驗結果的進步幅度具有實質或統計意義。' },
  framework: { word: 'framework', pos: 'n.', meaning: '框架、系統架構', usage: '通常代表作者提出的是一套可模組化組合的方法論。' },
  hypothesis: { word: 'hypothesis', pos: 'n.', meaning: '研究假說', usage: '實驗科學論文的核心主軸：整篇實驗都是為了驗證這個假說。' },
  empirical: { word: 'empirical', pos: 'adj.', meaning: '實證的、基於實驗觀察的', usage: '相對於純數學理論推導，代表這是從真實數據中觀察到的現象。' },
  mitigate: { word: 'mitigate', pos: 'v.', meaning: '減緩、緩解（問題／雜訊）', usage: '學術界很少說「完全消除」，多半用 mitigate 表達「有效降低問題」。' },
  robust: { word: 'robust', pos: 'adj.', meaning: '穩健的、抗干擾的', usage: '表示方法在環境變化、雜訊或不同資料集下依然表現穩定。' },
  novel: { word: 'novel', pos: 'adj.', meaning: '新穎的、原創的', usage: '作者用來強調創新點的詞，讀的時候要搭配實驗檢驗它是不是真的新且有效。' },
  consequently: { word: 'consequently', pos: 'adv.', meaning: '因此、結果導致', usage: '因果連結詞，後面通常是某個缺陷所造成的嚴重後果，或某設計帶來的好處。' },
  furthermore: { word: 'furthermore', pos: 'adv.', meaning: '此外、更進一步地', usage: '遞進訊號詞，代表作者正在補充第二個論點或額外實驗證據。' },
  moreover: { word: 'moreover', pos: 'adv.', meaning: '此外、而且', usage: '遞進訊號詞，常引出更強的補充證據。' },
  evaluate: { word: 'evaluate', pos: 'v.', meaning: '評估、驗證效能', usage: '實驗章節起手式，後面會交代使用的資料集與評估指標。' },
  benchmark: { word: 'benchmark', pos: 'n.', meaning: '基準測試集、評測標準', usage: '領域內公認用來公平比較各家方法好壞的標準測試。' },
  benchmarks: { word: 'benchmarks', pos: 'n.', meaning: '基準測試集', usage: '在越多公認 benchmarks 上勝出，論文說服力越強。' },
  efficiency: { word: 'efficiency', pos: 'n.', meaning: '效率（時間／算力／能源）', usage: '工程與系統論文的核心指標之一。' },
  accuracy: { word: 'accuracy', pos: 'n.', meaning: '準確度', usage: '最常見的模型／量測成效指標。' },
  degradation: { word: 'degradation', pos: 'n.', meaning: '效能衰退、品質劣化', usage: '常用於描述方法在極端條件或缺少某元件時的下降幅度。' },
  assumption: { word: 'assumption', pos: 'n.', meaning: '前提假設', usage: 'Pass 3 必查：如果現實世界不滿足這個假設，這篇論文的方法還成立嗎？' }
};

const ROLE_PATTERNS = {
  problem: /\b(however|although|challenge|challenges|suffer|bottleneck|limited|drawback|difficult|fails?|degrad|expensive|incurs?|problem|gap|insufficient)\b/i,
  method: /\b(propose|proposed|introduce|framework|architecture|algorithm|mechanism|fabricat|synthesiz|design|module|approach|method|we\s+develop|we\s+present)\b/i,
  result: /\b(outperform|achiev|demonstrat|experiment|result|ablation|table|figure|accuracy|reduc|improv|p\s*[<≤]\s*0\.0|%|fold|benchmark|evaluat)\b/i,
  limit: /\b(limitation|trade-off|future\s+work|assumption|cannot\s+be|remain|may\s+induce|degrade|caveat|scope|further\s+study)\b/i
};

const SECTION_GUIDE_MAP = {
  abstract: {
    passTag: 'Pass 1 · 摘要鳥瞰',
    guideTitle: '用 4 要素快速掃描摘要',
    guideText: '別逐字翻譯！在這段裡直接找四個定位點：①背景問題、②現有痛點（留意 However/Yet）、③本文提出的方法（we propose）、④關鍵量化成果（百分比/倍數）。'
  },
  intro: {
    passTag: 'Pass 1 · 找研究缺口',
    guideTitle: '鎖定現有方法的瓶頸與本文動機',
    guideText: '緒論的核心任務是說服你「這個問題很重要且前人沒解好」。點擊標亮的轉折詞或長難句，抓出作者想攻擊的痛點。'
  },
  related: {
    passTag: 'Pass 2 · 領域座標定位',
    guideTitle: '看懂前人流派與差異化',
    guideText: '這段幫你建立領域地圖。第一遍可快速掃過，第二遍再圈出跟本文最接近的 1–2 篇對照文獻。'
  },
  method: {
    passTag: 'Pass 2 · 掌握方法直覺',
    guideTitle: '先抓輸入、核心機制與輸出',
    guideText: '讀方法段時不要先被細節嚇到，先問自己：這個方法輸入什麼？關鍵步驟怎麼運作？跟傳統做法差在哪裡？'
  },
  result: {
    passTag: 'Pass 2 · 檢驗數據與證據',
    guideTitle: '確認對照組、指標與消融實驗',
    guideText: '注意數字背後的比較條件：是跟誰比（Baseline）？在什麼資料集或環境下測的？有沒有消融實驗或統計顯著性支撐？'
  },
  limit: {
    passTag: 'Pass 3 · 批判思考與找靈感',
    guideTitle: '挖掘方法盲點與未來延伸方向',
    guideText: '切換成審稿人思維：作者承認了哪些限制或權衡（trade-off）？這個方法的假設在真實場景會不會失效？這往往是你專題／碩論的切入點！'
  },
  general: {
    passTag: 'Pass 1–2 · 段落精讀',
    guideTitle: '抓主題句（首句）與訊號詞',
    guideText: '英文學術段落通常「第一句就是主題句」。先讀第一句抓大意，再點擊底線標記的長難句與學術詞彙，並幫這段貼上右上角的語意標籤！'
  }
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* --------------------------------------------------------------------------
   PDF Text Extraction (using pdf.js from CDN)
   -------------------------------------------------------------------------- */
async function extractTextFromPdfFile(file) {
  if (typeof window.pdfjsLib === 'undefined') {
    throw new Error('PDF 解析元件尚未載入完成，請確認網路連線後重新整理，或直接複製貼上論文文字。');
  }
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const maxPages = Math.min(pdf.numPages, 15);
  let fullText = '';

  for (let i = 1; i <= maxPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items.map((item) => item.str);
    fullText += strings.join(' ') + '\n\n';
  }

  const cleaned = fullText
    .replace(/-\s+/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  if (cleaned.length < 80) {
    throw new Error('這份 PDF 可能是掃描圖片檔（無法直接擷取文字），請改用文字版 PDF 或直接複製貼上英文段落。');
  }
  return cleaned;
}

/* --------------------------------------------------------------------------
   Smart Section & Paragraph Splitter
   -------------------------------------------------------------------------- */
function classifySectionType(heading, text) {
  const h = (heading || '').toLowerCase();
  if (/abstract/.test(h)) return 'abstract';
  if (/intro|background|motivation/.test(h)) return 'intro';
  if (/related|literature|prior/.test(h)) return 'related';
  if (/method|approach|model|material|fabricat|architecture|proposed|system/.test(h)) return 'method';
  if (/result|experiment|evaluat|ablation|finding|analysis/.test(h)) return 'result';
  if (/discuss|limit|conclu|future/.test(h)) return 'limit';

  // Fallback by content
  if (ROLE_PATTERNS.limit.test(text)) return 'limit';
  if (ROLE_PATTERNS.result.test(text)) return 'result';
  if (ROLE_PATTERNS.method.test(text)) return 'method';
  if (ROLE_PATTERNS.problem.test(text)) return 'intro';
  return 'general';
}

function splitSentencesSafe(text) {
  return String(text || '')
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitIntoParagraphs(rawText) {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  const headingRegex = /^(abstract|1\.?\s*introduction|introduction|2\.?\s*related\s+work|related\s+work|\d*\.?\s*method(?:ology|s)?|\d*\.?\s*materials?\s+and\s+methods?|\d*\.?\s*approach|\d*\.?\s*experiments?(?:\s+and\s+results?)?|\d*\.?\s*results?(?:\s+and\s+discussion)?|\d*\.?\s*discussion|\d*\.?\s*limitations?|\d*\.?\s*conclusions?)\b[:.\s]*/i;

  // First try splitting by double newlines
  let rawChunks = normalized.split(/\n\s*\n+/).map((c) => c.trim()).filter((c) => c.length > 30);

  // If PDF came out as one giant block without double newlines, split by sentences into ~4-sentence chunks
  if (rawChunks.length <= 1) {
    const sentences = splitSentencesSafe(normalized);
    rawChunks = [];
    let buf = '';
    for (const s of sentences) {
      if ((buf + ' ' + s).length > 520 && buf.length > 180) {
        rawChunks.push(buf.trim());
        buf = s;
      } else {
        buf = (buf + ' ' + s).trim();
      }
    }
    if (buf.trim().length > 30) rawChunks.push(buf.trim());
  }

  // Merge heading-only lines with following chunk, cap at 8 readable paragraphs
  const sections = [];
  let pendingHeading = '';

  for (const chunk of rawChunks) {
    if (chunk.length < 60 && headingRegex.test(chunk)) {
      pendingHeading = chunk.replace(/[:.\s]+$/, '');
      continue;
    }

    let heading = pendingHeading;
    let body = chunk;
    pendingHeading = '';

    const match = body.match(headingRegex);
    if (match && !heading) {
      heading = match[1].trim();
      body = body.slice(match[0].length).trim();
    }

    if (body.length < 40) continue;

    // Truncate extremely long single paragraph to keep reading focused
    if (body.length > 950) {
      const cut = body.indexOf('. ', 700);
      if (cut !== -1) body = body.slice(0, cut + 1);
    }

    sections.push({
      heading: heading || `Section ${sections.length + 1}`,
      body
    });

    if (sections.length >= 8) break;
  }

  if (sections.length === 0) {
    sections.push({ heading: 'Excerpt', body: normalized.slice(0, 900) });
  }
  return sections;
}

/* --------------------------------------------------------------------------
   Auto Sentence Dissector & Vocab Highlighter
   -------------------------------------------------------------------------- */
function autoDissectSentence(sentence) {
  const safe = escapeHtml(sentence);
  // Pattern 1: Leading subordinate clause (Although / While / Whereas / Because / Given / Inspired / To ...)
  const leadMatch = sentence.match(/^((?:Although|While|Whereas|Because|Since|Given|Despite|To\s+\w+|In\s+order\s+to)[^,]{12,120},)\s+(.+)$/i);
  if (leadMatch) {
    return {
      annotatedHtml: `<span class="clause-m">${escapeHtml(leadMatch[1])}</span> <span class="clause-s">${escapeHtml(leadMatch[2])}</span>`,
      translation: '（自動結構拆解）前半黃色區為「讓步／條件／目的修飾子句」，請把閱讀重心放在後半藍色「主句」！',
      takeaway: '英文學術長句常把條件、目的或讓步放在逗號前；快速掃過前半修飾語，直接抓住後半主句的主詞與動詞，就能秒懂作者核心主張。'
    };
  }

  // Pattern 2: Comma + participle/relative clause (, which / , indicating / , demonstrating / , suggesting / , resulting / , rendering)
  const tailMatch = sentence.match(/^(.{25,}?)(,\s*(?:which|where|indicating|demonstrating|suggesting|confirming|resulting|rendering|showing|highlighting)\b.+)$/i);
  if (tailMatch) {
    return {
      annotatedHtml: `<span class="clause-s">${escapeHtml(tailMatch[1])}</span><span class="clause-m">${escapeHtml(tailMatch[2])}</span>`,
      translation: '（自動結構拆解）前半藍色區為「核心主句（事實／數據）」，後半黃色區為「補充說明或推論結果」。',
      takeaway: '看到逗號加上 which 或 V-ing 分詞構句，先把前半句的主事實看懂，後半句只是補充「這代表什麼意義或後果」。'
    };
  }

  // Pattern 3: Relative clause with 'that'
  const thatMatch = sentence.match(/^(.{20,}?)(\s+that\s+.{15,})$/i);
  if (thatMatch) {
    return {
      annotatedHtml: `<span class="clause-s">${escapeHtml(thatMatch[1])}</span><span class="clause-o">${escapeHtml(thatMatch[2])}</span>`,
      translation: '（自動結構拆解）前半藍色為「主句引導」，後半綠色為「that 引導的核心內容或修飾子句」。',
      takeaway: '在論文中，"demonstrate/show/reveal/propose that..." 後面的 that 子句幾乎都是整句話真正的重點！'
    };
  }

  return {
    annotatedHtml: `<span class="clause-s">${safe}</span>`,
    translation: '（自動長句標記）這是一句資訊密度較高的長句，建議先圈出動詞與數據，忽略中間插入的括號或介系詞片語。',
    takeaway: '破解長難句口訣：先找主詞與主要動詞（S + V），把 of / in / with / for 開頭的介系詞片語暫時括號起來，主幹立刻浮現。'
  };
}

function enrichParagraphHtml(text, paraIndex, dissectionsOut, vocabOut) {
  const sentences = splitSentencesSafe(text);
  let dissectCount = 0;

  const htmlParts = sentences.map((rawSent) => {
    const sent = rawSent.trim();
    const wordCount = sent.split(/\s+/).length;
    const isComplex =
      dissectCount < 1 &&
      wordCount >= 18 &&
      /(although|while|whereas|because|which|that|indicating|demonstrating|suggesting|confirming|despite|to\s+\w+)/i.test(sent);

    if (isComplex) {
      dissectCount += 1;
      const dKey = `custom-d-${paraIndex}-${dissectCount}`;
      dissectionsOut[dKey] = autoDissectSentence(sent);
      return `<span class="dissect-trigger" data-dissect="${dKey}">${escapeHtml(sent)}</span>`;
    }

    // Highlight known academic vocab terms inside normal sentences
    const vocabKeys = Object.keys(GLOBAL_ACADEMIC_VOCAB);
    const vocabRegex = new RegExp(`\\b(${vocabKeys.join('|')})\\b`, 'gi');
    const safe = escapeHtml(sent);
    return safe.replace(vocabRegex, (match) => {
      const lower = match.toLowerCase();
      if (GLOBAL_ACADEMIC_VOCAB[lower]) {
        vocabOut[lower] = GLOBAL_ACADEMIC_VOCAB[lower];
        return `<span class="vocab-term" data-vocab="${lower}">${match}</span>`;
      }
      return match;
    });
  });

  return htmlParts.join(' ');
}

/* --------------------------------------------------------------------------
   Auto-Quiz Generator (Mode A: Zero-API Local Quiz from User's Paper)
   -------------------------------------------------------------------------- */
function generateAutoQuizFromPaper(paragraphs) {
  const questions = [];
  const allSentences = [];

  paragraphs.forEach((p) => {
    const sents = splitSentencesSafe(p.plainText);
    sents.forEach((s) => {
      const trimmed = s.trim();
      if (trimmed.length >= 45 && trimmed.length <= 260) {
        allSentences.push({ text: trimmed, paraId: p.id, section: p.section });
      }
    });
  });

  const roleLabels = {
    problem: '點出研究痛點或現有方法的缺陷（Problem / Gap）',
    method: '介紹本文提出的新方法、架構或實驗設計（Method）',
    result: '呈現實驗結果、量化數據或基準比較（Result / Evidence）',
    limit: '說明研究限制、權衡或未來改進方向（Limitation / Future Work）'
  };
  const roleKeys = ['problem', 'method', 'result', 'limit'];

  // 1. Up to 3 "Sentence Role Recognition" questions
  const usedParaForRole = new Set();
  for (const role of roleKeys) {
    if (questions.length >= 3) break;
    const match = allSentences.find(
      (s) => ROLE_PATTERNS[role].test(s.text) && !usedParaForRole.has(s.text)
    );
    if (match) {
      usedParaForRole.add(match.text);
      const answerIdx = roleKeys.indexOf(role);
      questions.push({
        level: 'Level 1 · 自動出題（結構角色判斷）',
        skill: role === 'limit' ? 'critical' : role === 'result' ? 'experiment' : 'structure',
        question: `在你上傳的論文中，以下這句話最主要扮演什麼角色？\n「${match.text}」`,
        options: roleKeys.map((k) => roleLabels[k]),
        answer: answerIdx,
        explanation: `這句話出現在 ${match.section}，從關鍵訊號詞可判斷它的功能是「${roleLabels[role]}」。讀論文時先辨識句子角色，就能快速抓出重點！`,
        sourceParaId: match.paraId
      });
    }
  }

  // 2. Up to 3 "Academic Vocab / Quantitative Cloze" questions
  const vocabKeys = Object.keys(GLOBAL_ACADEMIC_VOCAB);
  const usedVocab = new Set();

  for (const s of allSentences) {
    if (questions.length >= 6) break;
    const foundKey = vocabKeys.find((k) => {
      if (usedVocab.has(k)) return false;
      return new RegExp(`\\b${k}\\b`, 'i').test(s.text);
    });
    if (foundKey) {
      usedVocab.add(foundKey);
      const masked = s.text.replace(new RegExp(`\\b${foundKey}\\b`, 'i'), '________');
      const distractors = vocabKeys
        .filter((k) => k !== foundKey && GLOBAL_ACADEMIC_VOCAB[k].pos === GLOBAL_ACADEMIC_VOCAB[foundKey].pos)
        .slice(0, 3);
      while (distractors.length < 3) {
        const extra = vocabKeys.find((k) => k !== foundKey && !distractors.includes(k));
        if (!extra) break;
        distractors.push(extra);
      }
      const options = [foundKey, ...distractors].sort(() => Math.random() - 0.5);
      const ansIdx = options.indexOf(foundKey);
      const info = GLOBAL_ACADEMIC_VOCAB[foundKey];

      questions.push({
        level: 'Level 2 · 自動出題（學術語境克漏字）',
        skill: 'vocab',
        question: `根據上下文語意，空格處在原文中最適合填入哪一個學術詞彙？\n「${masked}」`,
        options: options.map((opt) => `${opt}（${GLOBAL_ACADEMIC_VOCAB[opt].meaning}）`),
        answer: ansIdx,
        explanation: `原文使用 "${info.word}"（${info.meaning}）。${info.usage}`,
        sourceParaId: s.paraId
      });
    }
  }

  // Fallback critical-thinking self-check if fewer than 3 questions were generated
  if (questions.length < 3 && paragraphs.length > 0) {
    questions.push({
      level: 'Level 3 · 批判思考檢核',
      skill: 'critical',
      question: '讀完你上傳的這篇論文後，若要達到 Pass 3「精熟」標準，最關鍵的下一步是什麼？',
      options: [
        '只把全文丟進翻譯軟體逐字背下來',
        '能指出本文的核心假設、實驗限制（Limitations），並思考如何延伸到自己的研究',
        '把參考文獻全部背起來',
        '只看標題就放進論文引用清單'
      ],
      answer: 1,
      explanation: 'Pass 3 精熟的核心不是背誦，而是「虛擬重現＋批判檢驗」：找出論文的邊界條件與弱點，轉化成你自己的研究靈感！',
      sourceParaId: paragraphs[paragraphs.length - 1].id
    });
  }

  return questions;
}

/* --------------------------------------------------------------------------
   Build Complete Custom Paper Object
   -------------------------------------------------------------------------- */
function buildCustomPaperObject({ title, rawText, sourceLabel }) {
  const sections = splitIntoParagraphs(rawText);
  const dissections = {};
  const vocab = {};

  const paragraphs = sections.map((sec, idx) => {
    const secType = classifySectionType(sec.heading, sec.body);
    const guide = SECTION_GUIDE_MAP[secType] || SECTION_GUIDE_MAP.general;
    const html = enrichParagraphHtml(sec.body, idx, dissections, vocab);
    return {
      id: `custom-p${idx + 1}`,
      section: sec.heading,
      passTag: guide.passTag,
      guideTitle: guide.guideTitle,
      guideText: guide.guideText,
      html,
      plainText: sec.body,
      zh: '（此為你上傳的自訂英文論文；建議點擊文中標亮的長難句與學術詞彙，練習直接抓英文結構與訊號詞！）'
    };
  });

  const inferredTitle =
    (title && title.trim()) ||
    sourceLabel ||
    '我的自訂精讀論文（Custom Uploaded Paper）';

  return {
    id: 'custom-paper',
    isCustom: true,
    shortLabel: '我的上傳論文',
    field: 'Custom Uploaded Paper · 自動解析與互動導讀',
    venue: sourceLabel || '本機匯入（僅存於你的瀏覽器）',
    title: inferredTitle,
    authors: '使用者自訂匯入文獻 · 支援自動訊號詞標亮、長難句拆解與雙模式測驗',
    paragraphs,
    vocab,
    dissections,
    quiz: generateAutoQuizFromPaper(paragraphs),
    rawExcerpt: sections.map((s) => `[${s.heading}]\n${s.body}`).join('\n\n').slice(0, 6500)
  };
}

/* --------------------------------------------------------------------------
   AI Deep Quiz Prompt Generator & JSON Parser (Mode B)
   -------------------------------------------------------------------------- */
function buildAiQuizPrompt(paper) {
  const paraList = paper.paragraphs.map((p) => `- ${p.id} (${p.section})`).join('\n');
  const excerpt = paper.rawExcerpt || paper.paragraphs.map((p) => `[${p.id} | ${p.section}]\n${p.plainText || ''}`).join('\n\n');

  return `你是一位嚴謹且善於引導研究生的論文閱讀導師。請根據以下英文論文內容，為我設計 6 道繁體中文「三層次精熟度選擇題」（2 題 Level 1 基礎理解、2 題 Level 2 實驗與方法深度剖析、2 題 Level 3 批判思考與限制反思）。

請「只輸出合法的 JSON 陣列」，不要加其他說明文字，格式必須完全符合以下 schema：
[
  {
    "level": "Level 1 · Pass 1 基礎理解",
    "skill": "structure",
    "question": "題目內容（繁體中文）",
    "options": ["選項 A", "選項 B", "選項 C", "選項 D"],
    "answer": 0,
    "explanation": "詳細解析，指出為什麼這個選項正確（繁體中文）",
    "sourceParaId": "${paper.paragraphs[0]?.id || 'custom-p1'}"
  }
]

規則：
1. skill 只能是 "structure"、"vocab"、"experiment"、"critical" 四者之一。
2. answer 是正確選項的索引（0, 1, 2, 或 3）。
3. sourceParaId 請從以下段落 ID 中挑選最相關的一段：
${paraList}

論文標題：${paper.title}
論文內容：
${excerpt}`;
}

function parseAiQuizJson(rawInput, fallbackParaId) {
  let cleaned = rawInput.trim();
  // Strip markdown code fences if present
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) cleaned = fenceMatch[1].trim();

  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('JSON 必須是包含至少 1 道題目的陣列（[...]）。');
  }

  const validSkills = new Set(['structure', 'vocab', 'experiment', 'critical']);
  return parsed.map((q, idx) => {
    if (!q.question || !Array.isArray(q.options) || q.options.length < 2) {
      throw new Error(`第 ${idx + 1} 題格式不完整，缺少 question 或 options。`);
    }
    const ans = Number(q.answer);
    if (Number.isNaN(ans) || ans < 0 || ans >= q.options.length) {
      throw new Error(`第 ${idx + 1} 題的 answer 索引超出選項範圍。`);
    }
    return {
      level: q.level || `AI 深度測驗 · 第 ${idx + 1} 題`,
      skill: validSkills.has(q.skill) ? q.skill : 'critical',
      question: String(q.question),
      options: q.options.map(String),
      answer: ans,
      explanation: String(q.explanation || '請回對照原文檢視細節。'),
      sourceParaId: q.sourceParaId || fallbackParaId
    };
  });
}

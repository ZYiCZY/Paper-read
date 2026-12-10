/* ==========================================================================
   PaperQuest RPG — 5 隻客製 SVG 怪物、成就系統、完整 5 層論文地下城資料
   ========================================================================== */

const MONSTER_SVGS = {
  wisp: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="44" fill="#1b365d" stroke="#8cb2db" stroke-width="2.5"/>
    <path d="M32 68C32 45 45 28 60 28C75 28 88 45 88 68C88 82 78 94 60 94C42 94 32 82 32 68Z" fill="#e7f0f9"/>
    <path d="M40 88L46 102L54 91L60 104L66 91L74 102L80 88" stroke="#c3d8ee" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="48" cy="58" r="6" fill="#0a192f"/>
    <circle cx="72" cy="58" r="6" fill="#0a192f"/>
    <circle cx="50" cy="56" r="2" fill="#ffffff"/>
    <circle cx="74" cy="56" r="2" fill="#ffffff"/>
    <path d="M53 72C57 76 63 76 67 72" stroke="#0a192f" stroke-width="3" stroke-linecap="round"/>
    <path d="M24 44L34 48M96 44L86 48" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  guardian: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M60 14L96 30V64C96 86 78 100 60 108C42 100 24 86 24 64V30L60 14Z" fill="#1b365d" stroke="#c3d8ee" stroke-width="3"/>
    <path d="M60 24L86 36V62C86 79 73 90 60 96C47 90 34 79 34 62V36L60 24Z" fill="#0a192f" stroke="#3b6ea5" stroke-width="2"/>
    <rect x="42" y="48" width="12" height="8" rx="3" fill="#38bdf8"/>
    <rect x="66" y="48" width="12" height="8" rx="3" fill="#38bdf8"/>
    <path d="M48 72H72" stroke="#e7f0f9" stroke-width="4" stroke-linecap="round"/>
    <path d="M60 14V24M34 36L24 30M86 36L96 30" stroke="#fcd34d" stroke-width="2.5"/>
  </svg>`,

  golem: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="26" y="34" width="68" height="58" rx="12" fill="#1b365d" stroke="#c3d8ee" stroke-width="3"/>
    <rect x="40" y="18" width="40" height="22" rx="6" fill="#e7f0f9" stroke="#1b365d" stroke-width="2.5"/>
    <rect x="14" y="48" width="14" height="32" rx="5" fill="#284b7a" stroke="#8cb2db" stroke-width="2"/>
    <rect x="92" y="48" width="14" height="32" rx="5" fill="#284b7a" stroke="#8cb2db" stroke-width="2"/>
    <circle cx="51" cy="29" r="4" fill="#0a192f"/>
    <circle cx="69" cy="29" r="4" fill="#0a192f"/>
    <circle cx="60" cy="62" r="14" fill="#0a192f" stroke="#fcd34d" stroke-width="3"/>
    <circle cx="60" cy="62" r="6" fill="#38bdf8"/>
    <path d="M42 92V104M78 92V104" stroke="#c3d8ee" stroke-width="6" stroke-linecap="round"/>
  </svg>`,

  warden: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="60,12 102,42 86,98 34,98 18,42" fill="#112240" stroke="#c3d8ee" stroke-width="3"/>
    <line x1="30" y1="54" x2="90" y2="54" stroke="#fcd34d" stroke-width="3"/>
    <circle cx="34" cy="64" r="9" fill="#e7f0f9" stroke="#fcd34d" stroke-width="2"/>
    <circle cx="86" cy="64" r="9" fill="#e7f0f9" stroke="#fcd34d" stroke-width="2"/>
    <circle cx="60" cy="36" r="10" fill="#38bdf8" stroke="#ffffff" stroke-width="2"/>
    <circle cx="60" cy="36" r="4" fill="#0a192f"/>
    <rect x="44" y="76" width="8" height="14" rx="2" fill="#8cb2db"/>
    <rect x="56" y="70" width="8" height="20" rx="2" fill="#ffffff"/>
    <rect x="68" y="80" width="8" height="10" rx="2" fill="#38bdf8"/>
  </svg>`,

  dragon: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 48L36 32L42 62L18 76Z" fill="#1b365d" stroke="#8cb2db" stroke-width="2"/>
    <path d="M106 48L84 32L78 62L102 76Z" fill="#1b365d" stroke="#8cb2db" stroke-width="2"/>
    <path d="M38 30L48 14L56 28H64L72 14L82 30L88 64L60 104L32 64L38 30Z" fill="#0a192f" stroke="#fcd34d" stroke-width="3"/>
    <polygon points="46,48 56,52 46,56" fill="#ef4444"/>
    <polygon points="74,48 64,52 74,56" fill="#ef4444"/>
    <path d="M48 74L54 68L60 76L66 68L72 74" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="60" cy="36" r="5" fill="#fcd34d"/>
  </svg>`
};

const ACHIEVEMENTS = [
  { id: 'first_shield', icon: '🗡️', name: '破盾新手', desc: '在原文中點擊關鍵句，成功擊破怪物護盾 1 次' },
  { id: 'vocab_hunter', icon: '📖', name: '單字鑑定師', desc: '使用鑑定眼收錄至少 3 個英文學術詞彙到圖鑑' },
  { id: 'bomb_defuser', icon: '✂️', name: '長難句拆彈手', desc: '點擊拆解至少 1 個英文長難句（S/V/O/M 結構）' },
  { id: 'combo_3', icon: '🔥', name: '三連擊學者', desc: '戰鬥中達成連續 3 次精準命中不失誤' },
  { id: 'boss_slayer', icon: '🐉', name: '審稿人屠龍者', desc: '完整攻略 5 層地下城，擊敗最終大魔王 Reviewer #2' },
  { id: 'pdf_raider', icon: '📄', name: '自訂副本開荒者', desc: '上傳自己的 PDF 或英文論文，生成並挑戰專屬地下城' }
];

const BUILTIN_DUNGEONS = [
  {
    id: 'ai-dungeon',
    badge: '新手推薦 · 5 層完整論文副本',
    title: 'Adaptive Attention Pruning for Efficient Long-Context Transformers',
    subtitle: 'AI / 資訊領域 · 完整 5 章節（Abstract → Intro → Method → Experiments → Boss）',
    desc: '帶你從第一段讀到最後一段！邊打怪邊學會找痛點、拆長難句、看消融實驗與抓 Reviewer #2 最愛問的研究限制。',
    vocab: {
      quadratic: { word: 'quadratic', pos: 'adj.', meaning: '平方級的（O(n²)）', usage: '輸入長度變 2 倍、算力變 4 倍，演算法論文常見的效能痛點詞。' },
      bottleneck: { word: 'bottleneck', pos: 'n.', meaning: '效能瓶頸、卡關點', usage: '看到它就知道作者正在強調「非解決不可的核心痛點」。' },
      latency: { word: 'latency', pos: 'n.', meaning: '延遲時間（反應耗時）', usage: '系統加速類論文必看的指標，越低越好。' },
      fluctuates: { word: 'fluctuates', pos: 'v.', meaning: '波動、隨情境劇烈變化', usage: '用來證明「固定規則（static）行不通，需要動態調整」。' },
      salience: { word: 'salience', pos: 'n.', meaning: '顯著性、重要度', usage: '描述哪些詞元或特徵對模型決策最關鍵。' },
      'zero-shot': { word: 'zero-shot', pos: 'adj.', meaning: '零樣本（免重新訓練）', usage: '強調方法可直接即插即用，省下龐大訓練成本。' },
      outperforms: { word: 'outperforms', pos: 'v.', meaning: '表現優於、擊敗對手', usage: '實驗段最高頻動詞，後面必接 Baseline 與進步幅度。' },
      ablation: { word: 'ablation study', pos: 'n.', meaning: '消融實驗（拔掉零件測試）', usage: '證明論文裡的每個模組都真的有用，不是多餘的。' },
      'trade-off': { word: 'trade-off', pos: 'n.', meaning: '權衡、取捨（顧此失彼）', usage: '討論與限制章節極常見，指出速度與品質的拉扯。' }
    },
    dissections: {
      'ai-d1': {
        html: '<span class="clause-m">Although static sparse attention patterns reduce memory overhead,</span> <span class="clause-s">they</span> <span class="clause-v">frequently discard</span> <span class="clause-o">semantically critical tokens</span> <span class="clause-m">that appear at unpredictable positions.</span>',
        zh: '雖然靜態稀疏注意力能降低記憶體開銷，但它們常會丟棄出現在不可預測位置的關鍵語意詞元。',
        tip: '看到 Although 開頭先快轉！重點在逗號後半句（they frequently discard...）。'
      },
      'ai-d2': {
        html: '<span class="clause-s">Empirical analysis</span> <span class="clause-v">reveals</span> <span class="clause-o">that token importance fluctuates substantially depending on the specific user query,</span> <span class="clause-m">rendering static eviction policies suboptimal for multi-hop reasoning.</span>',
        zh: '實證分析顯示，詞元重要性會依使用者查詢大幅波動，導致靜態淘汰策略在多跳推理表現欠佳。',
        tip: '逗號後的 rendering X suboptimal 等於 making X suboptimal，用來點出前人方法的負面後果。'
      },
      'ai-d3': {
        html: '<span class="clause-m">To verify the contribution of each design choice,</span> <span class="clause-s">our ablation study</span> <span class="clause-v">removes cross-head averaging and observes</span> <span class="clause-o">a 4.6-point drop in recall,</span> <span class="clause-m">confirming that aggregating diverse heads mitigates single-head noise.</span>',
        zh: '為驗證每個設計的貢獻，消融實驗移除了跨頭平均並觀察到召回率下降 4.6 分，證實整合多頭能降低單頭雜訊。',
        tip: '標準實驗長句三段式：開頭目的（To verify...）→ 中間主句數據 → 結尾結論（confirming that...）。'
      }
    },
    floors: [
      {
        floorNum: '1F',
        section: 'Abstract（摘要）',
        monsterName: '摘要迷霧靈',
        monsterTitle: '1F 入口小怪 · 考驗你 30 秒抓重點',
        monsterType: 'wisp',
        maxHp: 100,
        shieldMission: '🛡️ 破盾任務：在左側摘要中，點擊「作者提出的新方法（we propose...）」那一句！',
        shieldHint: '提示：掃描英文中的 "To address this limitation, we propose..." 並直接點那句話！',
        targetClueId: 'ai-c1',
        paragraphs: [
          `<span class="clue-sent" data-clue="ai-c0">Large language models increasingly rely on processing extended documents, yet standard self-attention incurs a <span class="vocab-glow" data-vocab="quadratic">quadratic</span> computational <span class="vocab-glow" data-vocab="bottleneck">bottleneck</span> with respect to sequence length.</span> <span class="clue-sent" data-clue="ai-c0b"><span class="dissect-glow" data-dissect="ai-d1">Although static sparse attention patterns reduce memory overhead, they frequently discard semantically critical tokens that appear at unpredictable positions.</span></span>`,
          `<span class="clue-sent" data-clue="ai-c1">To address this limitation, we propose Adaptive Attention Pruning (AAP), a lightweight scoring module that dynamically retains high-salience key-value pairs during inference without retraining the backbone model.</span> <span class="clue-sent" data-clue="ai-c0c">Across three long-document benchmarks, AAP achieves a 62% reduction in decoding <span class="vocab-glow" data-vocab="latency">latency</span> while preserving 98.7% of full-attention accuracy.</span>`
        ],
        zhScroll: '【1F 白話翻譯捲軸】大型語言模型越來越常處理長文件，但標準自注意力會隨長度產生平方級運算瓶頸。雖然靜態稀疏注意力能省記憶體，但常丟掉位置不可預測的關鍵詞。為解決此限制，我們提出免重訓的輕量模組 AAP，在推論時動態保留重要鍵值對。在三項基準測試中，AAP 降低 62% 解碼延遲並保留 98.7% 準確度。',
        crystal: '【1F 結晶】提出免重訓的 AAP 動態注意力剪枝，降低 62% 延遲且保留 98.7% 準確度。',
        questions: [
          {
            q: '斬殺考驗 1/2：根據 1F 摘要，現有「靜態稀疏注意力」最大的毛病是什麼？',
            options: [
              '完全無法減少任何記憶體使用',
              '容易把出現在不可預測位置的關鍵語意詞元誤刪掉',
              '只能處理中文文件'
            ],
            answer: 1,
            explain: '正確！摘要第二句點出靜態模式雖然省記憶體，但會 discard semantically critical tokens！'
          },
          {
            q: '斬殺考驗 2/2：AAP 在實驗中達成了哪一組關鍵量化成果？',
            options: [
              '降低 62% 解碼延遲，同時保留 98.7% 完整注意力準確度',
              '訓練時間減少 10%，但準確度掉到 50%',
              '記憶體增加 2 倍但速度不變'
            ],
            answer: 0,
            explain: '暴擊命中！讀摘要最後一句永遠要抓出這組「省多少成本＋保多少準度」的核心數字！'
          }
        ]
      },
      {
        floorNum: '2F',
        section: '1. Introduction（緒論）',
        monsterName: '文獻迷宮守衛',
        monsterTitle: '2F 守衛 · 找出前人研究缺口（Research Gap）',
        monsterType: 'guardian',
        maxHp: 120,
        shieldMission: '🛡️ 破盾任務：在左側緒論中，點擊「點出本文核心洞見（our key insight...）」的那一句！',
        shieldHint: '提示：找第二段開頭有 "In contrast, our key insight is that..." 的那一句！',
        targetClueId: 'ai-c2',
        paragraphs: [
          `<span class="clue-sent" data-clue="ai-c2a">Recent applications such as legal contract review and multi-paper synthesis require context windows exceeding 32,000 tokens. Prior acceleration methods typically enforce fixed sliding windows or predetermined sink tokens.</span>`,
          `<span class="clue-sent" data-clue="ai-c2b">However, <span class="dissect-glow" data-dissect="ai-d2">empirical analysis reveals that token importance <span class="vocab-glow" data-vocab="fluctuates">fluctuates</span> substantially depending on the specific user query, rendering static eviction policies suboptimal for multi-hop reasoning.</span></span> <span class="clue-sent" data-clue="ai-c2">In contrast, our key insight is that shallow transformer layers already expose reliable attention entropy signals that predict which tokens remain relevant in deeper layers.</span>`
        ],
        zhScroll: '【2F 白話翻譯捲軸】法律合約審查與多篇論文綜合分析需要超過 32,000 詞元的視窗。先前方法多採固定滑動視窗。然而實證分析顯示，詞元重要性會隨使用者查詢劇烈波動，使靜態淘汰在多跳推理表現欠佳。相對地，我們的核心洞見是：淺層 Transformer 就已能提供可靠的注意力熵訊號，預測哪些詞元在深層依然重要。',
        crystal: '【2F 結晶】痛點是詞元重要性隨查詢波動；核心洞見是「淺層注意力訊號就能預測深層重要詞元」。',
        questions: [
          {
            q: '斬殺考驗 1/2：為什麼「固定滑動視窗（static eviction）」在多跳推理任務表現不佳？',
            options: [
              '因為詞元的重要性會隨使用者的具體查詢而大幅波動',
              '因為滑動視窗無法讀取英文標點符號',
              '因為多跳推理只需要看最後 5 個字'
            ],
            answer: 0,
            explain: '精準破防！緒論用 However + fluctuates 點出「動態查詢需求 vs 靜態規則」的根本矛盾。'
          },
          {
            q: '斬殺考驗 2/2：作者提出的核心洞見（Key Insight）依靠模型的哪個部分來預測重要詞元？',
            options: [
              '最後一層輸出完再倒回去重算',
              '淺層（shallow）Transformer 層暴露的注意力熵訊號',
              '人工手動標註每個句子'
            ],
            answer: 1,
            explain: '答對了！抓住論文的 "key insight" 比背公式重要十倍！'
          }
        ]
      },
      {
        floorNum: '3F',
        section: '3. Methodology（研究方法）',
        monsterName: '架構魔像',
        monsterTitle: '3F 精英怪 · 看懂模組直覺與輸入輸出',
        monsterType: 'golem',
        maxHp: 140,
        shieldMission: '🛡️ 破盾任務：點擊說明「AAP 可以免重訓（zero-shot）直接部署」的那一句！',
        shieldHint: '提示：找第二段含有 "zero-shot manner" 的最後一句！',
        targetClueId: 'ai-c3',
        paragraphs: [
          `<span class="clue-sent" data-clue="ai-c3a">AAP operates as a plug-and-play layer inserted after the fourth transformer block. At each decoding step, the module computes an exponential moving average of cross-head attention weights to estimate token <span class="vocab-glow" data-vocab="salience">salience</span>.</span>`,
          `<span class="clue-sent" data-clue="ai-c3b">Given a user-specified memory budget B, only the top-B key-value entries are retained in the cache, while low-scoring entries are evicted permanently.</span> <span class="clue-sent" data-clue="ai-c3">Crucially, because the scoring rule requires no learnable parameters, AAP can be deployed in a <span class="vocab-glow" data-vocab="zero-shot">zero-shot</span> manner on existing pretrained checkpoints.</span>`
        ],
        zhScroll: '【3F 白話翻譯捲軸】AAP 以即插即用層的形式插在第 4 個 Transformer 區塊後。每步解碼時，它計算跨注意力頭權重的指數移動平均來估計詞元顯著性。給定記憶體預算 B，快取只保留最高分的 B 個鍵值項目，其餘永久淘汰。關鍵在於此規則無需可學習參數，能以零樣本方式直接套用在現有預訓練模型上。',
        crystal: '【3F 結晶】插在第 4 層後，用跨頭指數移動平均算顯著性並保留 Top-B，零可學習參數、免重訓即插即用。',
        questions: [
          {
            q: '斬殺考驗 1/2：AAP 插入在模型的哪個位置，並用什麼方式決定保留哪些詞元？',
            options: [
              '插在第 4 層之後，計算跨頭注意力權重的指數移動平均並保留 Top-B',
              '插在輸入文字之前，隨機丟掉一半的單字',
              '只插在最後一層，且必須重新訓練 3 天'
            ],
            answer: 0,
            explain: '命中要害！讀 Method 抓住「插在哪裡、算什麼分數、留下誰」這三件事就夠了！'
          },
          {
            q: '斬殺考驗 2/2：文中提到被淘汰的低分詞元會怎麼處理？',
            options: [
              '會被永久淘汰（evicted permanently）離開快取',
              '會先壓縮存進硬碟再隨時讀回來',
              '其實不會被刪掉，只是隱藏起來'
            ],
            answer: 0,
            explain: '好眼力！這個「永久淘汰」的設計細節，就是 5F 大魔王戰的伏筆！'
          }
        ]
      },
      {
        floorNum: '4F',
        section: '4. Experiments（實驗與消融）',
        monsterName: '數據審判官',
        monsterTitle: '4F 精英怪 · 檢驗 Baseline 與消融實驗',
        monsterType: 'warden',
        maxHp: 150,
        shieldMission: '🛡️ 破盾任務：點擊「呈現消融實驗（ablation study）結果」的那一句！',
        shieldHint: '提示：點擊第二段畫有橘黃底線的長難句（包含 ablation study 與 4.6-point drop）！',
        targetClueId: 'ai-c4',
        paragraphs: [
          `<span class="clue-sent" data-clue="ai-c4a">We evaluate AAP on LongBench and Needle-in-a-Haystack using Llama-3-8B as the backbone. Under a strict 20% KV-cache budget, AAP <span class="vocab-glow" data-vocab="outperforms">outperforms</span> the strongest static baseline (StreamingLLM) by 11.4 F1 points on multi-document QA.</span>`,
          `<span class="clue-sent" data-clue="ai-c4"><span class="dissect-glow" data-dissect="ai-d3">To verify the contribution of each design choice, our <span class="vocab-glow" data-vocab="ablation">ablation</span> study removes cross-head averaging and observes a 4.6-point drop in recall, confirming that aggregating diverse attention heads mitigates single-head noise.</span></span>`
        ],
        zhScroll: '【4F 白話翻譯捲軸】我們以 Llama-3-8B 為主幹在 LongBench 與大海撈針任務上評估 AAP。在嚴格 20% 快取預算下，AAP 在多文件問答比最強靜態對照組 StreamingLLM 高出 11.4 個 F1 分數。為驗證每個設計的貢獻，消融實驗移除跨頭平均後召回率掉了 4.6 分，證實整合多元注意力頭能降低單頭雜訊。',
        crystal: '【4F 結晶】20% 快取下贏 StreamingLLM 11.4 F1；消融實驗證實拿掉跨頭平均會掉 4.6 分。',
        questions: [
          {
            q: '斬殺考驗 1/2：在 20% 快取預算下，AAP 與最強靜態對手 StreamingLLM 相比表現如何？',
            options: [
              '在多文件問答任務上高出 11.4 個 F1 分數',
              '分數完全一樣，但速度慢了 2 倍',
              '沒有跟任何 Baseline 比較'
            ],
            answer: 0,
            explain: '正確！記住看實驗一定要同時記下「測試條件（20% budget）」和「贏過誰多少（+11.4 F1）」。'
          },
          {
            q: '斬殺考驗 2/2：消融實驗（Ablation Study）移除「跨頭平均」後掉分 4.6，這說明了什麼？',
            options: [
              '單一注意力頭容易有雜訊，跨頭平均確實是提升穩定度的有效設計',
              '模型不應該使用多個注意力頭',
              '消融實驗沒有任何意義'
            ],
            answer: 0,
            explain: '漂亮！你已經完全看懂論文裡最核心的實驗驗證邏輯！'
          }
        ]
      },
      {
        floorNum: '5F',
        section: '5. Limitations & Boss（魔王殿）',
        monsterName: '審稿人巨龍 Reviewer #2',
        monsterTitle: '5F 最終大魔王 · 找出限制並延伸你的研究！',
        monsterType: 'dragon',
        maxHp: 180,
        shieldMission: '🛡️ 最終破盾：點擊「點出 AAP 在多輪對話中的致命限制（trade-off）」那一句！',
        shieldHint: '提示：點擊第一句包含 "trade-off in multi-turn conversations" 的句子！',
        targetClueId: 'ai-c5',
        paragraphs: [
          `<span class="clue-sent" data-clue="ai-c5">Despite strong single-turn efficiency, AAP exhibits a notable <span class="vocab-glow" data-vocab="trade-off">trade-off</span> in multi-turn conversations: because evicted tokens cannot be recovered, sudden topic shifts toward previously pruned passages can degrade answer fidelity.</span>`,
          `<span class="clue-sent" data-clue="ai-c5b">Future work could explore offloading evicted states to CPU RAM rather than permanent deletion. Overall, AAP demonstrates that lightweight, query-aware pruning offers a practical path toward scalable long-context inference.</span>`
        ],
        zhScroll: '【5F 白話翻譯捲軸】儘管單輪效率優異，AAP 在多輪對話有明顯權衡限制：由於被淘汰的詞元無法復原，若話題突然轉回先前被剪枝的段落，回答忠實度會下降。未來研究可探索將淘汰狀態卸載到 CPU 記憶體而非永久刪除。',
        crystal: '【5F 結晶】弱點是多輪對話話題回跳時無法復原已刪詞元；延伸點子：CPU Offloading＋按需檢索喚回！',
        questions: [
          {
            q: '魔王考驗 1/2：為什麼 Reviewer #2 會質疑 AAP 不適合「長達 20 輪的客服多輪對話」？',
            options: [
              '因為被淘汰的詞元無法復原，使用者若追問前面被刪的細節，回答品質會下降',
              '因為它只能處理 10 個字以內的對話',
              '因為它需要連網才能運作'
            ],
            answer: 0,
            explain: '超強批判力！你成功把 3F 看到的「永久淘汰」跟 5F 的「多輪對話限制」串在一起了！'
          },
          {
            q: '魔王考驗 2/2：如果要拿這篇當跳板延伸成你的「專題或碩論題目」，哪個點子最有價值？',
            options: [
              '把被淘汰的鍵值狀態卸載到 CPU RAM 並設計按需檢索喚回機制，解決多輪遺忘',
              '只改論文標題的字體大小',
              '把評估指標全部刪掉'
            ],
            answer: 0,
            explain: '🐉 屠龍成功！！你不只完整讀完一整篇英文論文，還學會從 Limitations 挖出自己的研究題目！'
          }
        ]
      }
    ]
  },
  {
    id: 'bio-dungeon',
    badge: '理工／生醫實驗 · 5 層完整論文副本',
    title: 'Microplastic Filtration Efficiency of Bio-Inspired Porous Membranes',
    subtitle: '環境工程／生醫材料 · 完整 5 章節實驗論文攻略',
    desc: '專為理工與生醫實驗室設計！完整走過「工程兩難 → 仿生製程參數 → SEM 驗證 → p < 0.01 統計檢定 → 真實水體生物堵塞 Boss 戰」。',
    vocab: {
      fouling: { word: 'fouling', pos: 'n.', meaning: '（濾膜／管壁的）堵塞、積垢', usage: '薄膜與水處理論文最核心痛點詞。' },
      permeability: { word: 'permeability', pos: 'n.', meaning: '通透性、滲透率', usage: '流體穿過濾膜的難易程度，常與截留率形成權衡。' },
      delamination: { word: 'delamination', pos: 'n.', meaning: '分層剝離', usage: '多層複合材料最怕出現的結構缺陷，without delamination 代表結構穩固。' },
      significant: { word: 'p < 0.01', pos: 'stat.', meaning: '具高度統計顯著性', usage: '證明實驗組與對照組差距不是隨機誤差（巧合機率 < 1%）。' },
      biofouling: { word: 'biological fouling', pos: 'n.', meaning: '生物堵塞（微生物生物膜）', usage: '真實環境水體相較於實驗室純水最大的挑戰。' }
    },
    dissections: {
      'bio-d1': {
        html: '<span class="clause-m">Inspired by the multi-layered gill rakers of filter-feeding fish,</span> <span class="clause-s">we</span> <span class="clause-v">fabricated</span> <span class="clause-o">a gradient-porosity cellulose membrane</span> <span class="clause-m">that separates particles by size before they reach the dense selective layer.</span>',
        zh: '受濾食性魚類多層鰓耙啟發，我們製備了一種漸進孔徑纖維素膜，能在微粒抵達緻密層前先依尺寸分級攔截。',
        tip: '開頭 Inspired by... 是靈感來源，主句核心只有 we fabricated a gradient-porosity cellulose membrane。'
      }
    },
    floors: [
      {
        floorNum: '1F',
        section: 'Abstract（摘要）',
        monsterName: '微塑膠迷霧靈',
        monsterTitle: '1F 入口小怪 · 抓出材料痛點與成果',
        monsterType: 'wisp',
        maxHp: 100,
        shieldMission: '🛡️ 破盾任務：在左側摘要中，點擊「介紹仿生漸進孔徑膜設計」的那一句！',
        shieldHint: '提示：點擊畫有橘黃底線、以 "Inspired by..." 開頭的句子！',
        targetClueId: 'bio-c1',
        paragraphs: [
          `<span class="clue-sent" data-clue="bio-c0">Synthetic microplastics pose a persistent threat to freshwater ecosystems, yet conventional polymer filtration membranes rapidly suffer from pore <span class="vocab-glow" data-vocab="fouling">fouling</span> and severe pressure drops under high flow rates.</span>`,
          `<span class="clue-sent" data-clue="bio-c1"><span class="dissect-glow" data-dissect="bio-d1">Inspired by the multi-layered gill rakers of filter-feeding fish, we fabricated a gradient-porosity cellulose membrane that separates particles by size before they reach the dense selective layer.</span></span> <span class="clue-sent" data-clue="bio-c0b">Across variable flow velocities (0.5–3.0 L/min), it achieved a 96.4% capture efficiency while extending lifespan before clogging by 2.8-fold compared to commercial PTFE filters.</span>`
        ],
        zhScroll: '【1F 白話翻譯捲軸】微塑膠威脅淡水生態，但傳統高分子濾膜在高流速下易孔洞堵塞與壓降過高。受濾食性魚類多層鰓耙啟發，我們製備了漸進孔徑纖維素膜，能先依尺寸分級攔截顆粒。在變動流速下達到 96.4% 截留率，堵塞壽命比商用 PTFE 濾膜延長 2.8 倍。',
        crystal: '【1F 結晶】仿魚類鰓耙做出漸進孔徑纖維素膜，截留率 96.4%、堵塞壽命延長 2.8 倍。',
        questions: [
          {
            q: '斬殺考驗 1/2：這款仿生膜是受什麼生物結構啟發？',
            options: ['濾食性魚類的多層鰓耙（gill rakers）', '蜘蛛絲', '荷葉表面'],
            answer: 0,
            explain: '正確！Inspired by the multi-layered gill rakers of filter-feeding fish。'
          }
        ]
      },
      {
        floorNum: '2F',
        section: '1. Introduction（緒論）',
        monsterName: '濾餅守衛者',
        monsterTitle: '2F 守衛 · 看懂工程兩難權衡',
        monsterType: 'guardian',
        maxHp: 110,
        shieldMission: '🛡️ 破盾任務：點擊說明「市政水廠面臨的兩難選擇（Consequently...）」那一句！',
        shieldHint: '提示：找 "Consequently, municipal treatment facilities..."！',
        targetClueId: 'bio-c2',
        paragraphs: [
          `<span class="clue-sent" data-clue="bio-c2a">Achieving simultaneous high <span class="vocab-glow" data-vocab="permeability">permeability</span> and fine-particle retention remains a central challenge in membrane engineering. Uniform micro-porous filters trap debris primarily at the top surface, forming an impermeable cake layer within hours.</span>`,
          `<span class="clue-sent" data-clue="bio-c2">Consequently, municipal treatment facilities must choose between frequent chemical backwashing, which accelerates membrane degradation, or operating at impractically low flux rates.</span>`
        ],
        zhScroll: '【2F 白話翻譯捲軸】同時達成高通透性與細微顆粒截留是一大挑戰。均勻微孔濾膜會在表層快速形成不透水濾餅層，因此市政水廠不得不在「頻繁化學反沖洗（加速劣化）」與「極低通量運作」間做取捨。',
        crystal: '【2F 結晶】均勻濾膜易在表層結濾餅層，導致化學反沖洗劣化或通量過低的兩難。',
        questions: [
          {
            q: '斬殺考驗 1/1：傳統均勻微孔濾膜為什麼很快就會堵塞？',
            options: ['雜質全堆在表層，幾小時內就形成不透水的濾餅層（cake layer）', '濾膜遇水會融化', '水流太慢導致結冰'],
            answer: 0,
            explain: '精準命中！這就是為什麼 3F 要設計「上鬆下密」的漸進孔徑！'
          }
        ]
      },
      {
        floorNum: '3F',
        section: '2. Fabrication（材料製程）',
        monsterName: '冷凍鑄造魔像',
        monsterTitle: '3F 精英怪 · 抓出關鍵製程參數',
        monsterType: 'golem',
        maxHp: 130,
        shieldMission: '🛡️ 破盾任務：點擊說明「如何調控降溫速率做出 45→0.8 μm 梯度」的那一句！',
        shieldHint: '提示：找含有 "modulating the thermal cooling rate" 的句子！',
        targetClueId: 'bio-c3',
        paragraphs: [
          `<span class="clue-sent" data-clue="bio-c3a">We synthesized the gradient membrane using a two-step directional freeze-casting process with bacterial cellulose nanofibers.</span> <span class="clue-sent" data-clue="bio-c3">By modulating the thermal cooling rate from 2 °C/min to 15 °C/min, we produced a continuous pore gradient transitioning from 45 μm at the feed surface to 0.8 μm at the permeate side.</span>`,
          `<span class="clue-sent" data-clue="bio-c3b">Scanning electron microscopy (SEM) confirmed open, interconnected channels without <span class="vocab-glow" data-vocab="delamination">delamination</span> between layers.</span>`
        ],
        zhScroll: '【3F 白話翻譯捲軸】使用細菌纖維素奈米纖維搭配兩步驟定向冷凍鑄造，將降溫速率從 2 調控到 15 °C/min，製造出進水側 45 微米漸變到出水側 0.8 微米的連續孔徑梯度，並經 SEM 證實無分層剝離。',
        crystal: '【3F 結晶】調控冷凍降溫速率（2→15 °C/min）做出 45→0.8 μm 漸進孔徑，SEM 確認無剝離。',
        questions: [
          {
            q: '斬殺考驗 1/1：作者透過調整哪個製程參數來控制孔徑梯度？',
            options: ['定向冷凍鑄造的降溫速率（2 °C/min 至 15 °C/min）', '水的酸鹼值', '紫外光照射時間'],
            answer: 0,
            explain: '正確！讀材料製程段，抓準「調控變數 → 產生結構」的對應關係就對了！'
          }
        ]
      },
      {
        floorNum: '4F',
        section: '3. Results（實驗結果）',
        monsterName: '統計審判官',
        monsterTitle: '4F 精英怪 · 檢驗 p 值與能耗數據',
        monsterType: 'warden',
        maxHp: 140,
        shieldMission: '🛡️ 破盾任務：點擊包含「能耗降低 41%」證據的那一句！',
        shieldHint: '提示：點擊第二段 "Moreover, energy consumption..."！',
        targetClueId: 'bio-c4',
        paragraphs: [
          `<span class="clue-sent" data-clue="bio-c4a">At the peak flow rate of 3.0 L/min, commercial PTFE membranes experienced a 74% decline in flux within 120 minutes, whereas the gradient cellulose membrane maintained 81% of its initial flux (<span class="vocab-glow" data-vocab="significant">p &lt; 0.01</span>, n = 5 replicates).</span>`,
          `<span class="clue-sent" data-clue="bio-c4">Moreover, energy consumption estimated from transmembrane pressure measurements was reduced by 41%, indicating that graded depth filtration effectively distributes particle accumulation throughout the membrane volume.</span>`
        ],
        zhScroll: '【4F 白話翻譯捲軸】在 3.0 L/min 高流速下運作 120 分鐘，商用 PTFE 濾膜通量暴跌 74%，本文漸進膜仍維持 81% 初始通量（p < 0.01，五組重複）。此外，跨膜壓差推估之能耗降低 41%，顯示分級深度過濾有效分散顆粒堆積。',
        crystal: '【4F 結晶】高流速 120 分鐘維持 81% 通量（對照組掉 74%，p < 0.01），能耗降低 41%。',
        questions: [
          {
            q: '斬殺考驗 1/1：文中的 "(p < 0.01, n = 5 replicates)" 代表什麼意義？',
            options: [
              '進行了 5 組重複實驗，且兩組差距具高度統計顯著性（非隨機誤差）',
              '實驗只做了一次而且失敗率 99%',
              '濾膜厚度只有 0.01 公分'
            ],
            answer: 0,
            explain: '滿分判讀！統計顯著性與重複組數是實驗論文說服力的基石！'
          }
        ]
      },
      {
        floorNum: '5F',
        section: '4. Limitations & Boss（魔王殿）',
        monsterName: '審稿人巨龍 Reviewer #2',
        monsterTitle: '5F 最終大魔王 · 真實場景落差考驗',
        monsterType: 'dragon',
        maxHp: 170,
        shieldMission: '🛡️ 最終破盾：點擊指出「真實河水含微生物可能導致生物堵塞」的那一句！',
        shieldHint: '提示：點擊第一句包含 "biological fouling" 的句子！',
        targetClueId: 'bio-c5',
        paragraphs: [
          `<span class="clue-sent" data-clue="bio-c5">While laboratory trials with deionized water and standardized polystyrene beads confirm structural durability, real river water contains dissolved organic matter and microbial communities that may induce <span class="vocab-glow" data-vocab="biofouling">biological fouling</span> over multi-week operation.</span>`,
          `<span class="clue-sent" data-clue="bio-c5b">Future pilot-scale testing in natural wastewater streams is necessary to validate long-term chemical stability and regeneration protocols.</span>`
        ],
        zhScroll: '【5F 白話翻譯捲軸】雖然去離子水配標準微球的實驗室測試證實了結構耐用性，但真實河水含有溶解性有機物與微生物，多週運作可能引發生物堵塞。未來需於真實廢水進行中試與再生清洗驗證。',
        crystal: '【5F 結晶】實驗室純水與真實河水有落差（缺生物堵塞驗證）；可延伸開發抗菌塗層＋長期再生測試！',
        questions: [
          {
            q: '魔王考驗 1/1：如果你想把這篇延伸成畢業專題，最該解決哪一個還沒驗證的真實問題？',
            options: [
              '導入抗菌塗層並在真實河水樣本進行長期抗生物堵塞（biofouling）與再生測試',
              '用同一批去離子水再測一次 10 分鐘',
              '把纖維素膜染成紅色'
            ],
            answer: 0,
            explain: '🐉 屠龍成功！你已經完整打穿這篇實驗論文的 5 層地下城！'
          }
        ]
      }
    ]
  }
];

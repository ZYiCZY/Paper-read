/* ==========================================================================
   PaperCraft — 結構化教學內容、互動論文文本、長難句拆解與測驗題庫
   ========================================================================== */

const THREE_PASS_DATA = [
  {
    id: 'pass1',
    badge: 'PASS 1',
    duration: '5–10 分鐘',
    title: '第一遍：鳥瞰篩選（決定值不值得讀）',
    shortDesc: '快速掌握論文大意、定位與價值，避免把時間浪費在不相關的文獻上。',
    goal: '目標：用最短時間回答「5C 問題」——類型（Category）、背景（Context）、正確性（Correctness）、貢獻（Contributions）、清晰度（Clarity）。',
    tips: [
      '絕對不要從第一頁逐字查單字讀到最後一頁！這是最容易讀到想睡覺的原因。',
      '只讀：標題（Title）→ 摘要（Abstract）→ 緒論最後一段 → 各節小標題 → 關鍵圖表 → 結論（Conclusion）。',
      '掃一眼 References，看看裡面有沒有你已經讀過或領域內必讀的經典論文。',
      '讀完如果發現這篇跟你的研究無關、假設不成立或寫得太混亂，果斷放棄，這才是高效讀論文的開始。'
    ],
    checklist: [
      { id: 'p1_1', text: '讀完 Title 與 Abstract，能用一句中文說出這篇在做什麼' },
      { id: 'p1_2', text: '找到 Introduction 的最後 1–2 段，圈出作者宣稱的 2–3 個核心貢獻' },
      { id: 'p1_3', text: '只看所有章節標題（Headings）與主要架構圖（Figure 1），建立全貌地圖' },
      { id: 'p1_4', text: '快速讀完 Conclusion，確認實驗結論與 Abstract 宣稱一致' },
      { id: 'p1_5', text: '做出決策：放棄 / 僅引用 / 進入第二遍精讀' }
    ]
  },
  {
    id: 'pass2',
    badge: 'PASS 2',
    duration: '45–60 分鐘',
    title: '第二遍：掌握脈絡與證據（能向別人報告）',
    shortDesc: '仔細看懂方法設計、圖表數據與實驗對比，忽略繁瑣的數學證明細節。',
    goal: '目標：讀完後你能夠不看論文，在 3 分鐘內向指導教授或實驗室同學講清楚「這篇怎麼做、比別人好在哪、好多少」。',
    tips: [
      '把注意力集中在圖表（Figures & Tables）：看清楚 X 軸、Y 軸、誤差棒（Error bars）與對照組（Baselines）。',
      '遇到看不懂的專有名詞或推導公式，先做記號跳過，不要卡在單一細節超過 3 分鐘。',
      '在頁邊空白處寫下你的疑問（例如：「為什麼不用 XX 資料集？」「計算成本有變高嗎？」）。',
      '標記 Related Work 中作者提到最相關的 2–3 篇前置文獻，作為延伸閱讀清單。'
    ],
    checklist: [
      { id: 'p2_1', text: '看懂核心方法流程圖（Method / Architecture），能畫出輸入與輸出' },
      { id: 'p2_2', text: '解讀主要實驗表格，找出本文方法與最強 Baseline 的具體差距' },
      { id: 'p2_3', text: '檢查消融實驗（Ablation Study），確認每個模組是否真的有效' },
      { id: 'p2_4', text: '記錄至少 2 個你看不懂或覺得可疑的疑問點' },
      { id: 'p2_5', text: '用自己的話寫下 5C 筆記（可使用下方「5C 筆記產生器」）' }
    ]
  },
  {
    id: 'pass3',
    badge: 'PASS 3',
    duration: '3–5 小時',
    title: '第三遍：虛擬重現與批判（達到精熟境界）',
    shortDesc: '假設自己是作者或審稿人，從頭推演每個假設與設計選擇，找出突破口。',
    goal: '目標：真正「內化」這篇論文——能指出它的隱藏假設與限制（Limitations），甚至延伸出你自己專題或碩論的研究題目。',
    tips: [
      '核心心法是「虛擬重現（Virtually Re-implement）」：看著作者的假設，思考「如果換作是我，我會怎麼設計這個方法？」再跟作者的實作比對。',
      '逐一檢驗每個宣稱（Claim）是否有足夠的實驗數據支撐，留意作者刻意淡化或沒測的邊界條件。',
      '如果該論文有開源程式碼（GitHub），對照 Method 章節與關鍵函式，常會發現論文沒寫出來的實作細節（Tricks）。',
      '思考遷移性：這個方法的核心洞見（Insight），能不能套用到我的資料集或問題場景？'
    ],
    checklist: [
      { id: 'p3_1', text: '逐條列出論文的核心假設（Assumptions），並思考「什麼情況下會失效？」' },
      { id: 'p3_2', text: '能向他人解釋關鍵公式或實驗裝置背後的物理／數學直覺' },
      { id: 'p3_3', text: '找出至少 1 個作者未提及或未解決的限制（Limitation）' },
      { id: 'p3_4', text: '寫下 1 個可以延伸到自己研究的改進點子（Future Work / Idea）' }
    ]
  }
];

const IMRAD_DATA = [
  {
    id: 'abstract',
    name: 'Title & Abstract',
    zhName: '標題與摘要',
    tag: 'Pass 1 必讀',
    purpose: '整篇論文的「濃縮預告片」，通常只有 150–250 字，但包含了「背景問題 → 現有痛點 → 本文方法 → 關鍵數據結果」四個完整要素。',
    questions: [
      '這篇研究想解決的具體問題是什麼？',
      '作者提出了什麼新方法、新模型或新發現？',
      '最重要的量化成果是什麼（例如提升 X%、降低 Y 倍延遲）？'
    ],
    signposts: [
      { en: 'However, existing approaches suffer from...', zh: '【抓痛點】轉折詞後面接的幾乎都是現有方法的致命缺點。' },
      { en: 'To address this issue, we propose / introduce...', zh: '【抓核心】這句話就是整篇論文最主要的貢獻。' },
      { en: 'Extensive experiments demonstrate that...', zh: '【抓成果】後面跟著最亮眼的實驗數字。' }
    ]
  },
  {
    id: 'intro',
    name: 'Introduction',
    zhName: '緒論（動機與貢獻）',
    tag: 'Pass 1 & 2',
    purpose: '採用「倒三角形（漏斗狀）」結構：從宏觀領域重要性切入 → 縮小到具體研究缺口（Research Gap）→ 說明為何這個缺口很難解 → 提出本文解法與貢獻清單。',
    questions: [
      '為什麼這個問題值得花時間解決（Motivation）？',
      '過去的方法卡在哪裡（Gap）？本文切入角度有何不同？',
      '作者在最後一段條列了哪幾點主要貢獻（Contributions）？'
    ],
    signposts: [
      { en: 'Despite recent advances, a key challenge remains...', zh: '【研究缺口】點出目前學界還沒解決的核心難題。' },
      { en: 'In this paper, we make the following contributions:', zh: '【重點整理】通常會用 bullet points 條列，讀完就懂 60%。' },
      { en: 'Unlike prior work that relies on..., our method...', zh: '【差異化】說明本文和前人研究最本質的區別。' }
    ]
  },
  {
    id: 'related',
    name: 'Related Work',
    zhName: '文獻探討',
    tag: 'Pass 2 跳讀',
    purpose: '將前人研究分類並建立座標系，證明作者熟悉該領域，並凸顯本文的獨特定位。新手讀第一遍時可先跳過，等你熟悉領域後這裡是找延伸閱讀的寶庫。',
    questions: [
      '作者將這個領域的現有方法分成哪幾大流派？',
      '哪 1–2 篇論文與本文最接近？本文如何超越它們？'
    ],
    signposts: [
      { en: 'Existing studies can be broadly categorized into...', zh: '【領域地圖】幫你快速建立該主題的分類架構。' },
      { en: 'Closest to our work is [X], which...', zh: '【最大競爭者】這篇通常是實驗裡最關鍵的 Baseline。' }
    ]
  },
  {
    id: 'method',
    name: 'Methodology',
    zhName: '研究方法／架構設計',
    tag: 'Pass 2 & 3 核心',
    purpose: '詳細交代「怎麼做」。讀這節最忌諱一開始就鑽進公式符號，應該先看架構圖（Overview Figure），搞懂資料流向與每個模組的直覺，再回頭看數學定義。',
    questions: [
      '系統的輸入（Input）與輸出（Output）分別是什麼？',
      '整個方法由哪幾個核心模組組成？每個模組解決哪個子問題？',
      '這個設計背後有哪些隱含假設（Assumptions）？'
    ],
    signposts: [
      { en: 'Figure 2 illustrates the overall architecture of...', zh: '【看圖先讀】立刻搭配這張圖一起看，效率翻倍。' },
      { en: 'Intuitively, this mechanism encourages the model to...', zh: '【白話直覺】作者用人話解釋公式的段落，一定要精讀！' },
      { en: 'Formally, given an input X, we define...', zh: '【數學定義】Pass 2 可先看懂符號意義，Pass 3 再細推。' }
    ]
  },
  {
    id: 'results',
    name: 'Experiments & Results',
    zhName: '實驗設計與結果',
    tag: 'Pass 2 必讀',
    purpose: '用證據說話。包含實驗設定（資料集、評估指標、對照組）、主實驗結果、以及證明「每個設計都不可或缺」的消融實驗（Ablation Study）。',
    questions: [
      '用了哪些資料集與評估指標？這些指標公平嗎？',
      '與最強的 Baseline 相比，贏在哪裡？有沒有某些情境其實沒贏？',
      '消融實驗（Ablation）中，拿掉哪個元件效能掉最多？'
    ],
    signposts: [
      { en: 'Table 1 summarizes the main comparison against...', zh: '【主戰場】整篇論文最重要的成績單。' },
      { en: 'To isolate the effect of each component, we conduct an ablation study...', zh: '【驗證設計】確認作者不是靠運氣或堆參數量贏的。' },
      { en: 'Notably / Surprisingly, we observe that...', zh: '【額外洞見】常常藏著很有趣的實驗現象與討論點。' }
    ]
  },
  {
    id: 'discussion',
    name: 'Discussion & Limitations',
    zhName: '討論與研究限制',
    tag: 'Pass 3 寶庫',
    purpose: '解釋「為什麼會出現這些結果」，並誠實交代方法的盲點、失敗案例（Failure Cases）與適用邊界。這裡往往藏著你下一篇專題或碩論的絕佳題目！',
    questions: [
      '這個方法在什麼條件下會失效或表現變差？',
      '是否有時間、記憶體、樣本數或環境條件的額外代價（Trade-off）？',
      '作者認為未來還可以怎麼改進？'
    ],
    signposts: [
      { en: 'One limitation of our approach is that...', zh: '【你的機會】作者承認的弱點，就是你可以切入改進的方向。' },
      { en: 'A possible explanation for this phenomenon is...', zh: '【深度詮釋】作者對實驗現象的推論，值得批判思考。' }
    ]
  },
  {
    id: 'conclusion',
    name: 'Conclusion',
    zhName: '結論與未來展望',
    tag: 'Pass 1 必讀',
    purpose: '收束全文，重申核心貢獻與實務影響力，並指出未來研究方向（Future Work）。注意：好的結論不會只複製摘要，而是強調「意義與影響」。',
    questions: [
      '作者最希望讀者帶走的一句話（Takeaway）是什麼？',
      '結論提到的成果，是否有超出實驗數據能證明的範圍（Overclaim）？'
    ],
    signposts: [
      { en: 'In summary, we have demonstrated that...', zh: '【全文總結】確認是否與你讀完後的理解一致。' },
      { en: 'In future work, we plan to extend this framework to...', zh: '【延伸方向】適合當作專題或論文後續研究的靈感。' }
    ]
  }
];

const PAPERS_DATA = [
  {
    id: 'ai-pruning',
    shortLabel: 'AI / CS 論文實戰',
    field: 'Computer Science · Natural Language Processing',
    venue: 'Simulated Conference Paper · 2025',
    title: 'Adaptive Attention Pruning for Efficient Long-Context Transformers',
    authors: 'L. Chen, M. Patel, and S. K. Takahashi',
    paragraphs: [
      {
        id: 'ai-p1',
        section: 'Abstract',
        passTag: 'Pass 1 · 必讀起點',
        guideTitle: '用 4 句話結構拆解摘要',
        guideText: '讀摘要時不要逐字翻，直接找四個定位點：①背景（長文本需求）、②痛點（quadratic complexity）、③方法（Adaptive Attention Pruning）、④結果（減少 62% 計算量且保留 98.7% 準確度）。試著點擊畫線的長難句與點線詞彙！',
        html: `Large language models increasingly rely on processing extended documents, yet standard self-attention incurs a <span class="vocab-term" data-vocab="quadratic">quadratic</span> computational <span class="vocab-term" data-vocab="bottleneck">bottleneck</span> with respect to sequence length. <span class="dissect-trigger" data-dissect="ai-s1">Although static sparse attention patterns reduce memory overhead, they frequently discard semantically critical tokens that appear at unpredictable positions.</span> To address this limitation, we propose Adaptive Attention Pruning (AAP), a lightweight scoring module that dynamically retains high-salience key-value pairs during inference without retraining the backbone model. Across three long-document benchmarks, AAP achieves a 62% reduction in decoding <span class="vocab-term" data-vocab="latency">latency</span> while preserving 98.7% of full-attention accuracy.`,
        zh: '大型語言模型越來越仰賴處理長文件，但標準的自注意力機制會隨著序列長度產生平方級的運算瓶頸。儘管靜態稀疏注意力模式能降低記憶體開銷，但它們經常丟棄出現在不可預測位置的語意關鍵詞元。為了解決這個限制，我們提出自適應注意力剪枝（AAP）——一種輕量級評分模組，能在推論階段動態保留高顯著性的鍵值對，且無需重新訓練主幹模型。在三項長文件基準測試中，AAP 降低了 62% 的解碼延遲，同時保留了完整注意力 98.7% 的準確度。'
      },
      {
        id: 'ai-p2',
        section: '1. Introduction',
        passTag: 'Pass 1 · 找研究缺口',
        guideTitle: '抓住「However」前後的對比',
        guideText: '緒論最重要的任務是讓你明白「前人為什麼做不好」。注意這裡的訊號詞 "However" 和 "In contrast"：前者指出前人方法的缺陷（對不同查詢用固定規則），後者引出本文的核心洞見（注意力分佈高度依賴當前問題）。',
        html: `Recent applications such as legal contract review and multi-paper synthesis require context windows exceeding 32,000 tokens. Prior acceleration methods typically enforce fixed sliding windows or predetermined sink tokens. However, <span class="dissect-trigger" data-dissect="ai-s2">empirical analysis reveals that token importance fluctuates substantially depending on the specific user query, rendering static eviction policies suboptimal for multi-hop reasoning.</span> In contrast, our key insight is that shallow transformer layers already expose reliable attention entropy signals that predict which tokens remain relevant in deeper layers.`,
        zh: '近期的應用（如法律合約審查與多篇論文綜合分析）需要超過 32,000 個詞元的上下文視窗。先前的加速方法通常採用固定的滑動視窗或預設的匯聚詞元。然而，實證分析顯示，詞元的重要性會隨著使用者的具體查詢而大幅波動，導致靜態淘汰策略在多跳推理任務中表現不佳。相對地，我們的核心洞見在於：淺層 Transformer 已經能提供可靠的注意力熵訊號，用來預測哪些詞元在更深層中仍然重要。'
      },
      {
        id: 'ai-p3',
        section: '3. Methodology',
        passTag: 'Pass 2 · 抓方法直覺',
        guideTitle: '跳過複雜符號，先看輸入、機制與輸出',
        guideText: '讀 Method 時，先問：「AAP 到底插入在哪裡？怎麼決定刪誰留誰？」這段清楚說明了兩個步驟：①在第 4 層計算注意力分數的指數移動平均；②依預設預算 B 保留 Top-B 詞元，其餘淘汰。完全不需要重訓（training-free）是很大的實用亮點。',
        html: `AAP operates as a plug-and-play layer inserted after the fourth transformer block. At each decoding step, the module computes an exponential moving average of cross-head attention weights to estimate token <span class="vocab-term" data-vocab="salience">salience</span>. Given a user-specified memory budget <em>B</em>, only the top-<em>B</em> key-value entries are retained in the cache, while low-scoring entries are evicted permanently. Crucially, because the scoring rule requires no learnable parameters, AAP can be deployed in a <span class="vocab-term" data-vocab="zero-shot">zero-shot</span> manner on existing pretrained checkpoints.`,
        zh: 'AAP 以即插即用的方式插入在第四個 Transformer 區塊之後。在每個解碼步驟中，該模組計算跨注意力頭權重的指數移動平均，藉此估計詞元的顯著性。給定使用者指定的記憶體預算 B，快取中僅保留分數最高的 B 個鍵值項目，低分項目則被永久淘汰。關鍵在於，由於此評分規則不需要可學習參數，AAP 能以零樣本方式直接部署在現有的預訓練模型權重上。'
      },
      {
        id: 'ai-p4',
        section: '4. Experiments & Ablation',
        passTag: 'Pass 2 · 檢驗數據與消融',
        guideTitle: '看懂 Baseline 比較與 Ablation Study',
        guideText: '這段呈現了兩個關鍵證據：①在 20% 快取預算下，AAP 比最強靜態基準（StreamingLLM）高出 11.4 分；②消融實驗（Ablation）證明拿掉「跨頭平均」會掉 4.6 分。讀實驗時一定要注意「是用什麼條件比的」（這裡是 20% budget）。',
        html: `We evaluate AAP on LongBench and Needle-in-a-Haystack using Llama-3-8B as the backbone. Under a strict 20% KV-cache budget, AAP <span class="vocab-term" data-vocab="outperform">outperforms</span> the strongest static <span class="vocab-term" data-vocab="baseline">baseline</span> (StreamingLLM) by 11.4 F1 points on multi-document QA. <span class="dissect-trigger" data-dissect="ai-s3">To verify the contribution of each design choice, our ablation study removes cross-head averaging and observes a 4.6-point drop in recall, confirming that aggregating diverse attention heads mitigates single-head noise.</span>`,
        zh: '我們以 Llama-3-8B 為主幹模型，在 LongBench 與「大海撈針」任務上評估 AAP。在嚴格的 20% KV 快取預算下，AAP 在多文件問答任務中比最強的靜態基準方法（StreamingLLM）高出 11.4 個 F1 分數。為了驗證每項設計選擇的貢獻，我們的消融實驗移除了跨注意力頭平均機制，結果觀察到召回率下降了 4.6 分，這證實了整合多元注意力頭能有效減緩單一注意力頭的雜訊。'
      },
      {
        id: 'ai-p5',
        section: '5. Limitations & Conclusion',
        passTag: 'Pass 3 · 批判思考與找題目',
        guideTitle: '從 Limitations 挖掘你自己的研究靈感',
        guideText: '讀到這裡要切換成「審稿人思維」：既然被淘汰的詞元是「永久刪除（evicted permanently）」，那多輪對話中如果使用者突然問回前面被刪掉的細節怎麼辦？作者在這裡誠實承認了這個弱點——這就是很好的碩論/專題延伸切入點！',
        html: `Despite strong single-turn efficiency, AAP exhibits a notable <span class="vocab-term" data-vocab="trade-off">trade-off</span> in multi-turn conversations: because evicted tokens cannot be recovered, sudden topic shifts toward previously pruned passages can degrade answer fidelity. Future work could explore offloading evicted states to CPU RAM rather than permanent deletion. Overall, AAP demonstrates that lightweight, query-aware pruning offers a practical path toward scalable long-context inference.`,
        zh: '儘管在單輪對話中效率優異，AAP 在多輪對話中仍存在明顯的權衡限制：由於被淘汰的詞元無法復原，若話題突然轉回先前被剪枝的段落，回答的忠實度便會下降。未來研究可探索將被淘汰的狀態卸載至 CPU 記憶體，而非永久刪除。整體而言，AAP 證明了輕量且具查詢感知能力的剪枝方法，為可擴展的長文本推論提供了一條務實路徑。'
      }
    ],
    vocab: {
      quadratic: {
        word: 'quadratic',
        pos: 'adj.',
        meaning: '平方級的（O(n²)）',
        usage: '在演算法與工程論文中常用來形容「輸入變長 2 倍，運算量變 4 倍」的效能痛點。'
      },
      bottleneck: {
        word: 'bottleneck',
        pos: 'n.',
        meaning: '瓶頸、限制整體效能的關鍵環節',
        usage: '論文緒論極常見詞彙，看到它就知道作者正在點出「非解不可的痛點」。'
      },
      latency: {
        word: 'latency',
        pos: 'n.',
        meaning: '延遲時間（從輸入到產出結果的耗時）',
        usage: '系統類論文核心指標，常與 throughput（吞吐量）一起出現。'
      },
      salience: {
        word: 'salience',
        pos: 'n.',
        meaning: '顯著性、重要程度',
        usage: '常用於描述「哪些特徵／詞元／區域最值得模型關注」。'
      },
      'zero-shot': {
        word: 'zero-shot',
        pos: 'adj.',
        meaning: '零樣本的（不需額外針對該任務微調或訓練）',
        usage: '強調方法的即插即用與低部署成本。'
      },
      outperform: {
        word: 'outperform',
        pos: 'v.',
        meaning: '表現優於、勝過',
        usage: '實驗章節最高頻動詞，後面通常緊接被超越的對象與具體進步幅度。'
      },
      baseline: {
        word: 'baseline',
        pos: 'n.',
        meaning: '基準方法、對照組模型',
        usage: '用來衡量新方法是否真的有進步的比較標準。'
      },
      'trade-off': {
        word: 'trade-off',
        pos: 'n.',
        meaning: '權衡、取捨（顧此失彼的關係）',
        usage: '例如「速度變快但準確率略降」，在討論與限制章節極常見。'
      }
    },
    dissections: {
      'ai-s1': {
        annotatedHtml: `<span class="clause-m">Although static sparse attention patterns reduce memory overhead,</span> <span class="clause-s">they</span> <span class="clause-v">frequently discard</span> <span class="clause-o">semantically critical tokens</span> <span class="clause-m">that appear at unpredictable positions.</span>`,
        translation: '雖然靜態稀疏注意力模式能降低記憶體開銷，但它們常會丟棄「出現在不可預測位置的」語意關鍵詞元。',
        takeaway: '經典「讓步轉折句型（Although A, B）」：重心永遠在逗號後半句 B！看到 Although / While 開頭，掃過去就好，真正的痛點在主句（they frequently discard...）。'
      },
      'ai-s2': {
        annotatedHtml: `<span class="clause-s">empirical analysis</span> <span class="clause-v">reveals</span> <span class="clause-o">that token importance fluctuates substantially depending on the specific user query,</span> <span class="clause-m">rendering static eviction policies suboptimal for multi-hop reasoning.</span>`,
        translation: '實證分析顯示，詞元重要性會依特定使用者查詢大幅波動，因而使靜態淘汰策略在多跳推理上表現欠佳。',
        takeaway: '注意逗號後的「分詞構句（rendering X suboptimal）」：render 在學術英文裡幾乎等於 make，用來補充說明前面現象所導致的「負面結果」。'
      },
      'ai-s3': {
        annotatedHtml: `<span class="clause-m">To verify the contribution of each design choice,</span> <span class="clause-s">our ablation study</span> <span class="clause-v">removes cross-head averaging and observes</span> <span class="clause-o">a 4.6-point drop in recall,</span> <span class="clause-m">confirming that aggregating diverse attention heads mitigates single-head noise.</span>`,
        translation: '為了驗證每個設計選擇的貢獻，我們的消融實驗移除了跨頭平均，並觀察到召回率下降 4.6 分，證實了整合多元注意力頭能減緩單頭雜訊。',
        takeaway: '學術實驗標準三段式長句：「不定詞表目的（To verify...）→ 主句報數據（removes... and observes...）→ 分詞表結論（confirming that...）」。抓準這三塊就能秒讀長句！'
      }
    },
    quiz: [
      {
        level: 'Level 1 · Pass 1 基礎理解',
        skill: 'structure',
        question: '根據本文，作者提出 AAP（Adaptive Attention Pruning）主要是為了解決現有「靜態稀疏注意力」的哪一個核心痛點？',
        options: [
          '靜態方法需要昂貴的 GPU 叢集重新訓練主幹模型',
          '靜態方法容易誤刪出現在不可預測位置的關鍵語意詞元，對多跳推理不利',
          '靜態方法完全無法降低任何記憶體開銷',
          '靜態方法只能處理少於 512 個詞元的短文本'
        ],
        answer: 1,
        explanation: '正確！Abstract 與 Introduction 都指出，靜態稀疏注意力雖然能省記憶體，但因為詞元重要性隨查詢變化，固定規則會把重要詞元丟掉。',
        sourceParaId: 'ai-p1'
      },
      {
        level: 'Level 1 · Pass 1 基礎理解',
        skill: 'vocab',
        question: '文中提到 AAP 可以以 "zero-shot manner" 部署在現有模型上，這代表什麼實務優勢？',
        options: [
          '模型在推理時完全不需要任何記憶體空間',
          '不需要重新訓練或微調模型參數，即可直接套用在現有的預訓練權重上',
          '準確度完全不會受到快取預算減少的影響',
          '只適用於沒有經過預訓練的隨機初始化模型'
        ],
        answer: 1,
        explanation: '正確！第 3 節說明因為評分規則「requires no learnable parameters（無需可學習參數）」，所以能直接即插即用，省下龐大訓練成本。',
        sourceParaId: 'ai-p3'
      },
      {
        level: 'Level 2 · Pass 2 深度剖析',
        skill: 'experiment',
        question: '在消融實驗（Ablation Study）中，作者移除「跨注意力頭平均（cross-head averaging）」後發現召回率下降 4.6 分，這證明了什麼？',
        options: [
          '單一注意力頭的雜訊較大，整合多個注意力頭能更穩定地判斷詞元重要性',
          '模型應該減少注意力頭的數量以加速推論',
          'Llama-3-8B 不適合執行長文件問答任務',
          '20% 的快取預算太小，應該提高到 80%'
        ],
        answer: 0,
        explanation: '正確！消融實驗的核心目的就是「拔掉某個元件看效能掉多少」，藉此證明該設計不是多餘的。這裡證實跨頭平均能減緩單頭雜訊（mitigates single-head noise）。',
        sourceParaId: 'ai-p4'
      },
      {
        level: 'Level 2 · Pass 2 深度剖析',
        skill: 'structure',
        question: 'AAP 決定保留哪些詞元的核心依據是什麼？',
        options: [
          '只保留整份文件的開頭 100 個字與結尾 100 個字',
          '在第 4 層之後計算跨注意力頭權重的指數移動平均，依預算保留 Top-B 高分詞元',
          '透過額外訓練一個大型 BERT 分類器來挑選句子',
          '隨機淘汰 80% 的詞元以節省計算時間'
        ],
        answer: 1,
        explanation: '正確！第 3 節清楚說明 AAP 插在第 4 個 Transformer 區塊後，透過指數移動平均估計詞元顯著性，保留前 B 個高分鍵值對。',
        sourceParaId: 'ai-p3'
      },
      {
        level: 'Level 3 · Pass 3 批判思考',
        skill: 'critical',
        question: '假設你要把 AAP 應用在「長達 20 輪的客服多輪對話系統」，最可能遇到什麼風險？為什麼？',
        options: [
          '第一輪就會因為記憶體爆掉而當機',
          '如果第 15 輪使用者突然追問第 2 輪提過的細節，因該段詞元已被永久淘汰，回答準確度會大幅下降',
          '每次對話都需要重新訓練主幹模型 10 小時',
          '模型輸出會變成亂碼，完全無法生成英文'
        ],
        answer: 1,
        explanation: '漂亮的批判閱讀！第 5 節明確指出 AAP 的最大權衡限制：由於淘汰是「永久性（permanent）」的，多輪對話一旦切換回先前話題，失去的資訊無法找回。',
        sourceParaId: 'ai-p5'
      },
      {
        level: 'Level 3 · Pass 3 批判思考',
        skill: 'critical',
        question: '如果要以這篇論文為基礎延伸一個「專題或碩士論文改進點子」，哪一個方向最直接對應本文的 Limitation？',
        options: [
          '設計「分層快取卸載機制」，將低分詞元先移至 CPU RAM 並搭配檢索引擎按需喚回，解決多輪話題跳轉問題',
          '把模型名字從 AAP 改成更酷的縮寫',
          '只在 100 字的短句上測試並宣稱速度更快',
          '把評分規則改成完全隨機抽樣'
        ],
        answer: 0,
        explanation: '完全正確！直接針對原論文第 5 節指出的「永久刪除無法復原」痛點，結合 CPU Offloading + 按需喚回，就是一個具體、有價值的延伸研究題目。',
        sourceParaId: 'ai-p5'
      }
    ]
  },
  {
    id: 'bio-membrane',
    shortLabel: '工程 / 生醫材料實戰',
    field: 'Environmental Engineering · Biomaterials',
    venue: 'Simulated Journal Article · 2025',
    title: 'Microplastic Filtration Efficiency of Bio-Inspired Porous Membranes under Variable Flow',
    authors: 'Y.-H. Lin, R. Alvarez, and D. Okafor',
    paragraphs: [
      {
        id: 'bio-p1',
        section: 'Abstract',
        passTag: 'Pass 1 · 必讀起點',
        guideTitle: '工程實驗類論文的摘要公式',
        guideText: '工程與生醫論文的摘要非常規律：環境/臨床背景 → 現有材料缺點（易堵塞、壓降高）→ 新材料設計（仿生漸進孔徑膜）→ 關鍵量化數據（截留率 96.4%、堵塞延遲 2.8 倍）。',
        html: `Synthetic microplastics pose a persistent threat to freshwater ecosystems, yet conventional polymer filtration membranes rapidly suffer from pore <span class="vocab-term" data-vocab="fouling">fouling</span> and severe pressure drops under high flow rates. <span class="dissect-trigger" data-dissect="bio-s1">Inspired by the multi-layered gill rakers of filter-feeding fish, we fabricated a gradient-porosity cellulose membrane that separates particles by size before they reach the dense selective layer.</span> Across variable flow velocities (0.5–3.0 L/min), the bio-inspired membrane achieved a 96.4% capture efficiency for 1–10 μm microplastics while extending operational lifespan before clogging by 2.8-fold compared to commercial PTFE filters.`,
        zh: '合成微塑膠對淡水生態系統構成持續威脅，但傳統高分子過濾膜在高流速下會迅速發生孔洞堵塞與嚴重的壓力降。受濾食性魚類多層鰓耙結構的啟發，我們製備了一種漸進孔徑纖維素膜，能在微粒抵達緻密選擇層前先依尺寸分級攔截。在 0.5–3.0 L/min 的變動流速下，此仿生膜對 1–10 微米微塑膠達到 96.4% 的截留效率，並將堵塞前的運作壽命較商用 PTFE 濾膜延長了 2.8 倍。'
      },
      {
        id: 'bio-p2',
        section: '1. Introduction',
        passTag: 'Pass 1 · 抓核心矛盾',
        guideTitle: '辨識工程領域常見的「兩難權衡」',
        guideText: '工程論文最愛解決「魚與熊掌不可兼得」的矛盾：孔洞太小會很快堵塞、孔洞太大又濾不乾淨。注意作者如何用 "Consequently" 總結傳統濾膜的困境。',
        html: `Achieving simultaneous high <span class="vocab-term" data-vocab="permeability">permeability</span> and fine-particle retention remains a central challenge in membrane engineering. Uniform micro-porous filters trap debris primarily at the top surface, forming an impermeable cake layer within hours. <span class="dissect-trigger" data-dissect="bio-s2">Consequently, municipal treatment facilities must choose between frequent chemical backwashing, which accelerates membrane degradation, or operating at impractically low flux rates.</span>`,
        zh: '在薄膜工程中，同時實現高通透性與細微顆粒截留仍是一大核心挑戰。均勻微孔濾膜主要在表層攔截雜質，數小時內便會形成不透水的濾餅層。因此，市政水處理廠不得不在「頻繁化學反沖洗（會加速薄膜劣化）」與「在極低通量下運作」之間做痛苦取捨。'
      },
      {
        id: 'bio-p3',
        section: '2. Materials & Fabrication',
        passTag: 'Pass 2 · 掌握製程邏輯',
        guideTitle: '抓出關鍵製程參數與結構驗證',
        guideText: '看實驗方法時，重點是抓住「設計參數」：這裡用兩步驟冷凍乾燥製造出「上鬆下密」的漸進孔徑（上層 45 μm → 下層 0.8 μm），這直接對應到摘要說的「先依尺寸分級攔截」。',
        html: `We synthesized the gradient membrane using a two-step directional freeze-casting process with bacterial cellulose nanofibers. By modulating the thermal cooling rate from 2 °C/min to 15 °C/min, we produced a continuous pore gradient transitioning from 45 μm at the feed surface to 0.8 μm at the permeate side. Scanning electron microscopy (SEM) confirmed open, interconnected channels without delamination between layers.`,
        zh: '我們使用細菌纖維素奈米纖維，透過兩步驟定向冷凍鑄造法合成此漸進孔徑薄膜。藉由將降溫速率從 2 °C/min 調控至 15 °C/min，我們製造出從進水側 45 微米連續過渡到出水側 0.8 微米的孔徑梯度。掃描式電子顯微鏡（SEM）證實各層間呈現開放連通的孔道，且無分層剝離現象。'
      },
      {
        id: 'bio-p4',
        section: '3. Results & Statistical Analysis',
        passTag: 'Pass 2 · 數據判讀與統計檢定',
        guideTitle: '確認統計顯著性與能耗對比',
        guideText: '實驗科學非常看重「統計顯著性（p < 0.01）」與「變動條件下的穩定度」。這裡同時報告了截留率與能源代價（transmembrane pressure），證明它在高流速下依然省能且有效。',
        html: `At the peak flow rate of 3.0 L/min, commercial PTFE membranes experienced a 74% decline in flux within 120 minutes, whereas the gradient cellulose membrane maintained 81% of its initial flux (<span class="vocab-term" data-vocab="significant">p &lt; 0.01</span>, n = 5 replicates). <span class="dissect-trigger" data-dissect="bio-s3">Moreover, energy consumption estimated from transmembrane pressure measurements was reduced by 41%, indicating that graded depth filtration effectively distributes particle accumulation throughout the membrane volume.</span>`,
        zh: '在 3.0 L/min 的最高流速下，商用 PTFE 濾膜在 120 分鐘內通量暴跌 74%，而漸進孔徑纖維素膜仍維持了 81% 的初始通量（p < 0.01，五組重複實驗）。此外，由跨膜壓差推估的能耗降低了 41%，顯示分級深度過濾能有效將顆粒堆積分散至整層薄膜體積中。'
      },
      {
        id: 'bio-p5',
        section: '4. Discussion & Limitations',
        passTag: 'Pass 3 · 評估真實場景落差',
        guideTitle: '檢驗實驗室條件與真實世界的差距',
        guideText: '實驗室結果很美，但真實環境呢？這段直接點出「實驗室用的是純水配標準微塑膠，真實河水還有有機質與細菌生物膜（biofilm）」——讀實驗論文永遠要檢查：實驗條件和真實世界差了什麼？',
        html: `While laboratory trials with deionized water and standardized polystyrene beads confirm structural durability, real river water contains dissolved organic matter and microbial communities that may induce biological fouling over multi-week operation. Future pilot-scale testing in natural wastewater streams is necessary to validate long-term chemical stability and regeneration protocols.`,
        zh: '雖然以去離子水搭配標準聚苯乙烯微球進行的實驗室測試證實了結構耐用性，但真實河水含有溶解性有機物與微生物群落，在長達數週的運作中可能引發生物堵塞。未來仍需在真實廢水水流中進行中試規模測試，以驗證長期的化學穩定性與再生清洗流程。'
      }
    ],
    vocab: {
      fouling: {
        word: 'fouling',
        pos: 'n.',
        meaning: '（濾膜／管壁的）堵塞、積垢',
        usage: '薄膜與環工領域最關鍵的痛點詞彙，分為顆粒堵塞與生物堵塞（biofouling）。'
      },
      permeability: {
        word: 'permeability',
        pos: 'n.',
        meaning: '通透性、滲透率',
        usage: '衡量流體穿過薄膜的難易程度，常與 selectivity（選擇性／截留率）形成權衡。'
      },
      significant: {
        word: 'p < 0.01 (statistically significant)',
        pos: 'stat.',
        meaning: '具高度統計顯著性（隨機巧合機率小於 1%）',
        usage: '實驗科學論文中用來證明「實驗組與對照組的差異不是誤差造成的」。'
      }
    },
    dissections: {
      'bio-s1': {
        annotatedHtml: `<span class="clause-m">Inspired by the multi-layered gill rakers of filter-feeding fish,</span> <span class="clause-s">we</span> <span class="clause-v">fabricated</span> <span class="clause-o">a gradient-porosity cellulose membrane</span> <span class="clause-m">that separates particles by size before they reach the dense selective layer.</span>`,
        translation: '受濾食性魚類多層鰓耙的啟發，我們製備了一種漸進孔徑纖維素膜，能在微粒抵達緻密選擇層前先依尺寸分離。',
        takeaway: '開頭「過去分詞片語（Inspired by...）」用來點出靈感來源，主句直接交代核心產出（we fabricated...），後面的關係子句（that separates...）解釋運作原理。'
      },
      'bio-s2': {
        annotatedHtml: `<span class="clause-m">Consequently,</span> <span class="clause-s">municipal treatment facilities</span> <span class="clause-v">must choose between</span> <span class="clause-o">frequent chemical backwashing,</span> <span class="clause-m">which accelerates membrane degradation,</span> <span class="clause-o">or operating at impractically low flux rates.</span>`,
        translation: '因此，市政水處理廠必須在「頻繁化學反沖洗（會加速薄膜劣化）」或「在極低通量下運作」之間做出選擇。',
        takeaway: '注意夾在兩個逗號之間的非限定關係子句（, which accelerates...,），閱讀時可以先跳過它，把 "choose between A or B" 的主骨幹看懂，再回頭補細節。'
      },
      'bio-s3': {
        annotatedHtml: `<span class="clause-m">Moreover,</span> <span class="clause-s">energy consumption estimated from transmembrane pressure measurements</span> <span class="clause-v">was reduced by</span> <span class="clause-o">41%,</span> <span class="clause-m">indicating that graded depth filtration effectively distributes particle accumulation throughout the membrane volume.</span>`,
        translation: '此外，由跨膜壓差量測推估的能耗降低了 41%，這顯示分級深度過濾能有效將顆粒堆積分散到整層薄膜體積中。',
        takeaway: '主詞很長時別慌！先找核心名詞（energy consumption），後面的 "estimated from..." 只是修飾語，直接跳到動詞（was reduced by 41%）就能秒懂重點。'
      }
    },
    quiz: [
      {
        level: 'Level 1 · Pass 1 基礎理解',
        skill: 'structure',
        question: '這款仿生纖維素膜之所以能大幅延緩堵塞，其核心結構設計是什麼？',
        options: [
          '整層都採用 0.8 微米的均勻超微孔',
          '從進水側 45 μm 漸變到出水側 0.8 μm 的漸進孔徑，讓顆粒先依尺寸分級攔截',
          '在薄膜表面塗上高強度化學溶劑溶解微塑膠',
          '完全取消緻密選擇層，只留下大孔洞'
        ],
        answer: 1,
        explanation: '正確！摘要與第 2 節皆強調，漸進孔徑（gradient-porosity）能讓大顆粒先在上層被攔截，避免所有雜質都堆在表面形成不透水濾餅層。',
        sourceParaId: 'bio-p3'
      },
      {
        level: 'Level 1 · Pass 1 基礎理解',
        skill: 'vocab',
        question: '文中提到傳統濾膜在高流速下會遭遇 "pore fouling"，在薄膜工程中這是指什麼問題？',
        options: [
          '薄膜顏色變黃',
          '孔洞被雜質堵塞積垢，導致水流變慢與壓差升高',
          '薄膜溶於水中完全消失',
          '過濾後的水溫大幅上升'
        ],
        answer: 1,
        explanation: '正確！Fouling 是過濾膜領域最核心的痛點，直接影響壽命與能耗。',
        sourceParaId: 'bio-p1'
      },
      {
        level: 'Level 2 · Pass 2 深度剖析',
        skill: 'experiment',
        question: '在 3.0 L/min 高流速測試 120 分鐘後，本文薄膜與商用 PTFE 濾膜的通量維持表現相比如何？',
        options: [
          '兩者通量都下降了約 74%，沒有顯著差異',
          '商用 PTFE 下降 74%，而本文薄膜仍維持 81% 初始通量，且達統計顯著性（p < 0.01）',
          '商用 PTFE 表現較佳，但能耗較高',
          '本文薄膜未進行重複實驗，無法判斷顯著性'
        ],
        answer: 1,
        explanation: '正確！第 3 節明確給出五組重複實驗（n = 5）的對比結果，且達到 p < 0.01 的統計顯著差異。',
        sourceParaId: 'bio-p4'
      },
      {
        level: 'Level 2 · Pass 2 深度剖析',
        skill: 'structure',
        question: '作者在製程中是透過調整哪一個關鍵參數來製造出連續的孔徑梯度？',
        options: [
          '改變水流的酸鹼值（pH）',
          '調控定向冷凍鑄造的降溫速率（從 2 °C/min 到 15 °C/min）',
          '用雷射逐一在薄膜上鑽孔',
          '把十張不同市售濾紙黏在一起'
        ],
        answer: 1,
        explanation: '正確！第 2 節指出作者透過控制降溫速率來形成連續孔徑梯度，並用 SEM 確認沒有分層剝離。',
        sourceParaId: 'bio-p3'
      },
      {
        level: 'Level 3 · Pass 3 批判思考',
        skill: 'critical',
        question: '如果你是這篇論文的審稿人，針對實驗設計與真實應用的落差，你最應該提出哪一個質疑？',
        options: [
          '實驗僅使用「去離子水＋標準聚苯乙烯微球」，缺乏真實河水中的有機質與微生物生物膜（biofouling）長期測試',
          '論文沒有使用深度學習模型來預測過濾結果',
          '魚類的鰓耙構造不應該被拿來當作仿生靈感',
          '120 分鐘的實驗已經足夠代表 5 年的市政水廠運作'
        ],
        answer: 0,
        explanation: '非常精準的審稿人視角！實驗室理想溶液與真實水體的複雜成分（有機物、微生物）落差，正是材料工程論文最關鍵的驗證缺口。',
        sourceParaId: 'bio-p5'
      },
      {
        level: 'Level 3 · Pass 3 批判思考',
        skill: 'critical',
        question: '若你想延伸這篇研究做畢業專題，哪一個後續實驗最有學術價值？',
        options: [
          '在纖維素膜表面引入抗菌奈米塗層，並於真實河水樣本中進行 14 天抗生物堵塞（anti-biofouling）與再生清洗測試',
          '重複一模一樣的去離子水 120 分鐘測試',
          '把原本的 SEM 圖片換成彩色濾鏡',
          '只測試 0.1 L/min 的極低流速以讓數據更好看'
        ],
        answer: 0,
        explanation: '完全切中要害！把原論文第 4 節點出的「生物堵塞」與「再生清洗」變成你的新研究問題，這就是從讀論文走向做研究的標準路徑。',
        sourceParaId: 'bio-p5'
      }
    ]
  }
];

const SIGNPOSTS_DATA = [
  {
    category: 'gap',
    categoryLabel: '研究缺口 (Research Gap)',
    phrase: 'However, existing methods suffer from...',
    meaning: '然而，現有方法受限於……',
    tip: '看到這句立刻拿螢光筆畫起來！後面緊接的就是這篇論文要打的「核心痛點」。'
  },
  {
    category: 'gap',
    categoryLabel: '研究缺口 (Research Gap)',
    phrase: 'Little attention has been paid to...',
    meaning: '過去極少有研究關注……',
    tip: '作者正在圈地，指出一個被學界忽略的空白領域。'
  },
  {
    category: 'gap',
    categoryLabel: '研究缺口 (Research Gap)',
    phrase: 'Despite recent advances, it remains challenging to...',
    meaning: '儘管近期已有進展，要達成……仍具挑戰性。',
    tip: '標準漏斗式緒論轉折，前半句禮貌肯定前人，後半句才是真正問題。'
  },
  {
    category: 'method',
    categoryLabel: '提出方法 (Proposed Method)',
    phrase: 'To address this limitation, we propose...',
    meaning: '為了解決此限制，我們提出……',
    tip: '全文最關鍵的定位句！把這句抄進你的 5C 筆記的「Contributions」。'
  },
  {
    category: 'method',
    categoryLabel: '提出方法 (Proposed Method)',
    phrase: 'Our key insight is that...',
    meaning: '我們的核心洞見在於……',
    tip: '比公式更重要的一句話，直接道出作者靈光乍現的直覺。'
  },
  {
    category: 'method',
    categoryLabel: '提出方法 (Proposed Method)',
    phrase: 'Intuitively, this encourages / enforces...',
    meaning: '直覺上來說，這會促使／強制……',
    tip: '救星句型！看不懂上面那堆數學式時，往下找 "Intuitively" 就有白話解釋。'
  },
  {
    category: 'contrast',
    categoryLabel: '對比差異 (Contrast)',
    phrase: 'Unlike prior work that relies on..., our approach...',
    meaning: '與仰賴……的前人研究不同，我們的方法……',
    tip: '組會被問「你這篇跟某某論文差在哪？」時，答案就藏在這句話裡。'
  },
  {
    category: 'contrast',
    categoryLabel: '對比差異 (Contrast)',
    phrase: 'Whereas X achieves..., Y exhibits...',
    meaning: '相較於 X 達成……，Y 則呈現……',
    tip: '實驗分析常用對照句型，用來拉開本文方法與對照組的差距。'
  },
  {
    category: 'contrast',
    categoryLabel: '對比差異 (Contrast)',
    phrase: 'In contrast to..., we observe...',
    meaning: '與……相反，我們觀察到……',
    tip: '通常用來引出反直覺或推翻既有認知的實驗發現。'
  },
  {
    category: 'result',
    categoryLabel: '實驗結果 (Results & Evidence)',
    phrase: 'Extensive experiments demonstrate that...',
    meaning: '大量實驗證明了……',
    tip: '準備迎接核心量化成績單，注意後面跟著的百分比與比較基準。'
  },
  {
    category: 'result',
    categoryLabel: '實驗結果 (Results & Evidence)',
    phrase: 'To isolate the effect of..., we conduct an ablation study...',
    meaning: '為了獨立驗證……的效果，我們進行了消融實驗……',
    tip: '檢驗作者設計是否真的每個零件都有用，而非只是運氣好。'
  },
  {
    category: 'result',
    categoryLabel: '實驗結果 (Results & Evidence)',
    phrase: 'Notably / Consistently, our method outperforms...',
    meaning: '值得注意的是／一致地，我們的方法勝過……',
    tip: 'Consistently 強調「不只在單一資料集贏，而是在多個場景都穩定勝出」。'
  },
  {
    category: 'limit',
    categoryLabel: '限制與反思 (Limitations)',
    phrase: 'One notable limitation / trade-off is that...',
    meaning: '一個顯著的限制／權衡在於……',
    tip: '找專題或碩論研究題目的黃金礦脈！直接看作者還沒解決什麼。'
  },
  {
    category: 'limit',
    categoryLabel: '限制與反思 (Limitations)',
    phrase: 'We leave ... for future work.',
    meaning: '我們將……留待未來研究探討。',
    tip: '作者幫你列好的延伸研究方向清單。'
  },
  {
    category: 'limit',
    categoryLabel: '限制與反思 (Limitations)',
    phrase: 'Under the assumption that..., our bound holds.',
    meaning: '在假設……的前提下，我們的理論邊界成立。',
    tip: 'Pass 3 批判閱讀必抓：如果真實世界不滿足這個假設，方法還有效嗎？'
  }
];

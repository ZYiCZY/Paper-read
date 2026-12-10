/* ==========================================================================
   PaperQuest — 內建互動教學關卡資料（一步步帶你玩著學會抓論文重點）
   ========================================================================== */

const BUILTIN_CAMPAIGNS = [
  {
    id: 'ai-tutorial',
    badge: '新手村必玩 · 3 分鐘學會抓重點',
    title: 'AI 長文本加速論文（Adaptive Attention Pruning）',
    desc: '完全沒讀過英文論文也沒關係！透過「摘要偵探 → 長難句拆彈 → 看圖打怪 → 審稿人 Boss 戰」，直接學會讀 paper 的 4 大必殺技。',
    cheatsheet: {
      problem: '標準 Self-Attention 算力呈平方暴增；現有「靜態稀疏」方法容易誤刪不可預測位置的關鍵詞。',
      method: '提出免重訓（zero-shot）的 AAP 輕量評分模組，動態保留高重要性鍵值對。',
      result: '解碼延遲降低 62%，仍保留 98.7% 準確度；在 20% 快取預算下贏過最強 Baseline 11.4 分。',
      limit: '淘汰是永久性的，多輪對話若話題跳回先前被刪段落會失準（可延伸成 CPU 卸載＋按需喚回）。'
    },
    steps: [
      {
        type: 'click-sentence',
        stageTag: '第 1 關｜摘要偵探（抓痛點）',
        mentorText: '讀英文論文第一招：<strong>千萬不要從頭逐字翻！</strong>直接掃描轉折詞（如 <strong>yet / However / Although</strong>），作者想解決的「痛點」幾乎都藏在後面。',
        missionTitle: '👆 請點擊下面「哪一句」在說現有方法的缺點（痛點）？',
        hint: '提示：找找看哪一句用了 "Although ... frequently discard ..."（雖然省記憶體，但常常丟掉關鍵詞）！',
        sentences: [
          {
            en: 'Large language models increasingly rely on processing extended documents for legal and academic tasks.',
            zh: '大型語言模型越來越常處理法律與學術等長文件任務。（這是背景介紹）'
          },
          {
            en: '<span class="signal-word">Although</span> static sparse attention patterns reduce memory overhead, they frequently discard semantically critical tokens at unpredictable positions.',
            zh: '雖然靜態稀疏注意力能省記憶體，但它們常會丟棄出現在不可預測位置的關鍵語意詞元。（這就是痛點！）'
          },
          {
            en: 'To address this limitation, we propose Adaptive Attention Pruning (AAP), a lightweight module that dynamically retains key tokens without retraining.',
            zh: '為了解決此限制，我們提出自適應注意力剪枝（AAP），免重訓即可動態保留關鍵詞元。（這是解法）'
          }
        ],
        answerIndex: 1,
        successMsg: '答對了！記住這個超實用技巧：以後看摘要，眼睛直接找 <strong>Although / However / Yet</strong>，3 秒就能抓出前人方法爛在哪裡！',
        wrongMsg: '這句還不是痛點喔！再瞄一眼：找開頭有 <strong>Although</strong>（雖然…但是…）在抱怨現有方法缺點的那一句！'
      },
      {
        type: 'click-sentence',
        stageTag: '第 2 關｜摘要偵探（抓核心解法）',
        mentorText: '太順手了！抓完痛點後，馬上找 <strong>"To address this, we propose..."</strong> 或 <strong>"we introduce..."</strong>，這句就是整篇論文最值錢的核心貢獻！',
        missionTitle: '👆 請點擊「作者提出的新方法」是哪一句？',
        hint: '提示：直接用眼睛掃描 "we propose" 四個字！',
        sentences: [
          {
            en: 'Prior acceleration methods typically enforce fixed sliding windows or predetermined sink tokens.',
            zh: '先前的加速方法通常採用固定的滑動視窗或預設詞元。（前人做法）'
          },
          {
            en: '<span class="signal-word">To address this limitation, we propose</span> Adaptive Attention Pruning (AAP), a lightweight scoring module that dynamically retains high-salience key-value pairs without retraining.',
            zh: '為了解決此限制，我們提出免重訓的輕量評分模組 AAP，可動態保留高重要性鍵值對。（本文核心貢獻！）'
          },
          {
            en: 'Across three long-document benchmarks, AAP reduces decoding latency by 62% while preserving 98.7% accuracy.',
            zh: '在三項長文件測試中，AAP 降低 62% 延遲並保留 98.7% 準確度。（實驗成績）'
          }
        ],
        answerIndex: 1,
        successMsg: '完美命中！現在你已經學會 <strong>Pass 1（5 分鐘掃讀法）</strong> 最關鍵的一步：看到 <strong>we propose</strong> 直接畫線，這句就是你報組會時要講的主角！',
        wrongMsg: '差一點！提示：作者介紹自己新方法時，最愛用 <strong>"we propose..."</strong>，點點看那一句！'
      },
      {
        type: 'bomb-defusal',
        stageTag: '第 3 關｜長難句拆彈專家',
        mentorText: '看到 30 個字的英文長句就頭暈？玩<strong>「拆彈」</strong>就對了！英文論文常在開頭和結尾塞一堆修飾語，把多餘的修飾積木砍掉，核心句意瞬間變超短！',
        missionTitle: '✂️ 點掉「2 個修飾子句積木（開頭目的＋結尾補充）」，只留下中間的核心主句！',
        hint: '提示：開頭 "To verify..."（為了驗證…）和結尾 "confirming that..."（證實了…）都是修飾語，點它們兩塊就可以拆彈！',
        blocks: [
          {
            text: 'To verify the contribution of each design choice,',
            role: 'modifier',
            zh: '【修飾：目的】為了驗證每個設計的貢獻，'
          },
          {
            text: 'our ablation study removes cross-head averaging and observes a 4.6-point drop in recall,',
            role: 'core',
            zh: '【核心主句】消融實驗移除「跨頭平均」後，召回率掉了 4.6 分。'
          },
          {
            text: 'confirming that aggregating diverse attention heads mitigates single-head noise.',
            role: 'modifier',
            zh: '【修飾：結論補充】證實整合多頭能減緩單頭雜訊。'
          }
        ],
        successMsg: '拆彈成功！💥 原來 30 個字的超長句，核心主幹只是<strong>「拿掉跨頭平均 → 分數掉 4.6 分」</strong>！以後遇到長難句，先砍掉開頭 <strong>To ... / Although ...</strong> 和逗號後的 <strong>V-ing</strong> 就秒懂！',
        wrongMsg: '小心！這塊是「核心主句（有主詞＋動詞＋關鍵數據）」，不能剪掉喔！請點掉開頭或結尾的修飾子句！'
      },
      {
        type: 'chart-quiz',
        stageTag: '第 4 關｜實驗數據鑑定師',
        mentorText: '讀實驗段不要被一堆文字嚇到，<strong>直接看圖表對比！</strong>這張圖比較了「本文方法 AAP」、「拿掉跨頭平均（消融實驗）」與「最強對手 Baseline」在 20% 記憶體預算下的成績。',
        missionTitle: '📊 看完這張對比圖，請問「消融實驗（拿掉跨頭平均）」證明了什麼？',
        hint: '提示：對比第一條（AAP 完整版 84.2）和第二條（拿掉跨頭平均 79.6），分數發生了什麼變化？',
        chartTitle: 'LongBench 多文件問答 F1 分數對比（20% KV-Cache 預算）',
        bars: [
          { label: '本文方法 AAP（完整版）', value: '84.2 F1', pct: 84, highlight: true },
          { label: 'AAP 拿掉「跨頭平均」（消融組）', value: '79.6 F1 (-4.6)', pct: 79, highlight: false },
          { label: '最強靜態對手 StreamingLLM (Baseline)', value: '72.8 F1', pct: 73, highlight: false }
        ],
        options: [
          '跨頭平均是多餘的，拿掉反而分數變高',
          '跨頭平均確實有用（拿掉後分數掉了 4.6 分），且完整版大幅贏過對手 Baseline',
          'StreamingLLM 比本文方法表現更好'
        ],
        answerIndex: 1,
        successMsg: '太神了！你剛才已經掌握 <strong>Pass 2 精讀精髓</strong>：看實驗永遠只抓兩件事——① 贏過對手（Baseline）多少？② 消融實驗（Ablation）拿掉零件會不會變差？',
        wrongMsg: '再看一次長條圖喔！AAP 完整版是 84.2，拿掉跨頭平均掉到 79.6，而對手 StreamingLLM 只有 72.8。'
      },
      {
        type: 'choice',
        stageTag: '第 5 關｜審稿人找碴 Boss 戰',
        mentorText: '來到最後一關！讀 paper 達到<strong>「精熟（Pass 3）」</strong>的秘密，就是像審稿人一樣問：「這方法在什麼情況下會翻車？」——這往往就是你專題或碩論的新題目！',
        missionTitle: '👾 讀下面這段限制說明，抓出 AAP 在哪種真實場景最容易翻車？',
        hint: '提示：注意看 "evicted tokens cannot be recovered"（被刪掉的詞元無法復原）和 "multi-turn conversations"（多輪對話）。',
        excerpt: 'Despite strong single-turn efficiency, AAP exhibits a notable <span class="signal-word">trade-off</span> in multi-turn conversations: because <span class="signal-word">evicted tokens cannot be recovered</span>, sudden topic shifts toward previously pruned passages can degrade answer fidelity.',
        options: [
          '只問一個簡單問題的單輪問答',
          '聊了 20 輪的客服對話，使用者突然追問第 2 輪提過的細節（因為該段已被永久刪除）',
          '只輸入 50 個字的極短句子'
        ],
        answerIndex: 1,
        successMsg: '🏆 BOSS 擊破！你完全掌握了從 Pass 1 掃讀 → Pass 2 實驗 → Pass 3 批判找研究缺口的完整流程！點擊下方領取你的「組會報告小抄」！',
        wrongMsg: '再瞄一眼英文裡的亮燈字：被淘汰的詞元「無法復原（cannot be recovered）」，所以在多輪對話突然回頭問舊話題就會失準喔！'
      }
    ]
  },
  {
    id: 'bio-tutorial',
    badge: '實戰演練 · 實驗科學／材料工程',
    title: '仿生微塑膠過濾膜（Bio-Inspired Porous Membrane）',
    desc: '如果你讀的是生醫、環工、材料或理工實驗類論文，這關帶你練習抓「工程權衡痛點」、「製程參數」與「統計顯著性 p < 0.01」！',
    cheatsheet: {
      problem: '傳統均勻微孔濾膜在高流速下表層易形成不透水濾餅層，迅速堵塞且壓降高。',
      method: '受魚類鰓耙啟發，用兩步驟定向冷凍鑄造調控降溫速率，做出 45→0.8 μm 漸進孔徑纖維素膜。',
      result: '微塑膠截留率 96.4%、堵塞壽命延長 2.8 倍、能耗降低 41%（p < 0.01, n=5）。',
      limit: '實驗僅用純水配標準微球，真實河水的有機物與微生物生物膜（biofouling）尚未驗證。'
    },
    steps: [
      {
        type: 'click-sentence',
        stageTag: '第 1 關｜摘要偵探（抓工程痛點）',
        mentorText: '工程實驗論文超好讀！幾乎每一篇都在解決「魚與熊掌不可兼得」的痛點。找找看轉折詞 <strong>yet</strong> 後面的問題！',
        missionTitle: '👆 點出「傳統濾膜面臨什麼痛點」的那一句！',
        hint: '提示：找含有 "yet conventional ... rapidly suffer from" 的句子！',
        sentences: [
          {
            en: 'Synthetic microplastics pose a threat to freshwater, <span class="signal-word">yet</span> conventional polymer membranes rapidly suffer from pore fouling and severe pressure drops under high flow rates.',
            zh: '微塑膠威脅淡水，但傳統濾膜在高流速下會迅速堵塞並產生嚴重壓降。（痛點！）'
          },
          {
            en: 'Inspired by filter-feeding fish gill rakers, we fabricated a gradient-porosity cellulose membrane.',
            zh: '受濾食性魚類鰓耙啟發，我們製備了漸進孔徑纖維素膜。（新方法）'
          },
          {
            en: 'The bio-inspired membrane achieved 96.4% capture efficiency and extended lifespan by 2.8-fold.',
            zh: '仿生膜達到 96.4% 截留率，並將壽命延長 2.8 倍。（成果）'
          }
        ],
        answerIndex: 0,
        successMsg: '秒抓痛點！看到 <strong>yet ... suffer from ...</strong> 就知道這篇要解決「容易堵塞（fouling）＋壓降高」的老問題！',
        wrongMsg: '再找找看！哪一句有轉折詞 <strong>yet</strong> 並提到傳統濾膜（conventional）的毛病？'
      },
      {
        type: 'bomb-defusal',
        stageTag: '第 2 關｜長難句拆彈專家',
        mentorText: '理工論文超愛在句首放「受某某啟發（Inspired by...）」，句尾放「that 說明原理」。砍掉頭尾修飾語，立刻抓出核心動作！',
        missionTitle: '✂️ 點掉「2 個修飾積木」，只留作者做了什麼核心產出！',
        hint: '提示：開頭 "Inspired by..." 和結尾 "that separates..." 都是修飾語，點掉它們！',
        blocks: [
          {
            text: 'Inspired by the multi-layered gill rakers of filter-feeding fish,',
            role: 'modifier',
            zh: '【修飾：靈感來源】受濾食性魚類多層鰓耙啟發，'
          },
          {
            text: 'we fabricated a gradient-porosity cellulose membrane',
            role: 'core',
            zh: '【核心主句】我們製備了一種漸進孔徑纖維素膜。'
          },
          {
            text: 'that separates particles by size before they reach the dense selective layer.',
            role: 'modifier',
            zh: '【修飾：原理補充】它能在微粒抵達緻密層前依尺寸分級攔截。'
          }
        ],
        successMsg: '拆彈成功！💥 一整句超長英文，主幹只有 7 個字：<strong>we fabricated a gradient-porosity cellulose membrane</strong>！',
        wrongMsg: '這塊是核心主句（we fabricated...）喔！請點掉開頭或結尾的修飾積木！'
      },
      {
        type: 'chart-quiz',
        stageTag: '第 3 關｜實驗數據鑑定師',
        mentorText: '實驗科學最重視「對照組差距」與「統計顯著性（<strong>p < 0.01</strong> 代表不是巧合）」。看圖回答下面問題！',
        missionTitle: '📊 在高流速 3.0 L/min 運作 2 小時後，這款仿生膜與商用濾膜相比表現如何？',
        hint: '提示：商用 PTFE 剩 26% 通量（暴跌 74%），本文仿生膜維持 81% 通量。',
        chartTitle: '高流速（3.0 L/min）運作 120 分鐘後「剩餘初始通量比例」（n=5, p < 0.01）',
        bars: [
          { label: '本文仿生漸進孔徑膜', value: '維持 81% 通量', pct: 81, highlight: true },
          { label: '商用 PTFE 濾膜（對照組）', value: '僅剩 26%（暴跌 74%）', pct: 26, highlight: false }
        ],
        options: [
          '兩者都嚴重堵塞，沒有顯著差異',
          '本文仿生膜維持 81% 通量，顯著優於暴跌 74% 的商用 PTFE 濾膜（p < 0.01）',
          '商用 PTFE 濾膜表現遠勝過本文材料'
        ],
        answerIndex: 1,
        successMsg: '精準判讀！記住：看到 <strong>p < 0.01, n = 5</strong> 代表經過 5 次重複實驗且具高度統計顯著性，這數據很紮實！',
        wrongMsg: '再看一次長條圖喔！深藍色長條（本文仿生膜）高達 81%，商用對照組只剩 26%。'
      },
      {
        type: 'choice',
        stageTag: '第 4 關｜審稿人找碴 Boss 戰',
        mentorText: '最後一關！讀實驗論文永遠要問一個殺手級問題：<strong>「實驗室條件跟真實世界差了什麼？」</strong>',
        missionTitle: '👾 讀這段討論，如果你想延伸這篇做畢業專題，最該切入哪個真實場景缺口？',
        hint: '提示：看看作者承認真實河水（real river water）裡面多了什麼東西！',
        excerpt: 'While laboratory trials with deionized water confirm durability, <span class="signal-word">real river water contains dissolved organic matter and microbial communities</span> that may induce <span class="signal-word">biological fouling</span> over multi-week operation.',
        options: [
          '把去離子水換成蒸餾水再測一次 10 分鐘',
          '針對真實河水中的微生物生物堵塞（biofouling）開發抗菌塗層並做長期測試',
          '只改變薄膜的顏色讓照片更好看'
        ],
        answerIndex: 1,
        successMsg: '🏆 BOSS 擊破！你已經學會從實驗論文的 Limitations 直接挖出超有價值的專題／碩論題目！',
        wrongMsg: '瞄一眼英文亮燈區：真實河水有微生物會造成「生物堵塞（biological fouling）」，針對這個痛點做改進就對了！'
      }
    ]
  }
];

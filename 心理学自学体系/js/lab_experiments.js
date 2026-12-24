/* =========================================================================
   心智奥德赛 · Psyche Odyssey — 10 大纯前端亲历式交互心理微实验引擎
   零外部依赖 · performance.now() 毫秒级计时 · Canvas 双主题实时自适应绘图
   ========================================================================= */

window.PSYCHE_LABS = (function () {
  const LAB_LIST = [
    {
      id: "LAB-01",
      code: "EXP-01",
      title: "斯特鲁普（Stroop）色彩干扰毫秒挑战",
      category: "注意与执行控制",
      moduleId: "M04",
      duration: "45 秒",
      icon: "🎨",
      tagline: "实测你的前额叶抑制自动阅读习惯需要多花多少毫秒",
      scienceNote: "1935年 J. R. Stroop 发现：熟练阅读者看到汉字会自动激活语义（System 1 自动化加工），当字义（如“红”）与墨水颜色（如蓝色）冲突时，前扣带回皮层（ACC）监测到冲突并调动背外侧前额叶（dlPFC）强行抑制字义反应，产生典型的 80–220ms 反应延迟。"
    },
    {
      id: "LAB-02",
      code: "EXP-02",
      title: "DRM 虚假记忆 30 秒诱发实验",
      category: "记忆重构",
      moduleId: "M05",
      duration: "40 秒",
      icon: "🌫️",
      tagline: "亲眼见证你的大脑如何斩钉截铁地“回忆”出从未见过的词",
      scienceNote: "Roediger & McDermott (1995) 经典范式：人类记忆并非录像机回放，而是基于语义激活扩散网络的重构（Reconstruction）。当一系列语义强关联词反复激活中心概念节点时，源监控（Source Monitoring）会把内部语义激活误判为外部真实知觉经验——这正是曼德拉效应与目击者证词偏差的核心机制。"
    },
    {
      id: "LAB-03",
      code: "EXP-03",
      title: "工作记忆广度 (7±2) 与组块化跃迁",
      category: "工作记忆",
      moduleId: "M05",
      duration: "60 秒",
      icon: "🧩",
      tagline: "测试你的原始数字记忆极限，体验“意义组块”如何让容量翻倍",
      scienceNote: "乔治·米勒（1956）提出工作记忆容量约为 7±2（现代考恩修正为纯注意焦点约 4±1 个独立组块）。虽然工作记忆的“插槽数”受限于前额叶-顶叶网络带宽，但调动长时记忆先验知识将零散信息打包成有意义的“组块（Chunking）”，就能大幅突破单个插槽的信息载荷。"
    },
    {
      id: "LAB-04",
      code: "EXP-04",
      title: "巴纳姆效应“深层潜意识画像”盲测揭秘舱",
      category: "科学批判思维",
      moduleId: "M01",
      duration: "45 秒",
      icon: "🔮",
      tagline: "做完4道深邃投射题生成“专属诊断”，一键撕开冷读术面具",
      scienceNote: "1948年心理学家伯特伦·福勒（Bertram Forer）给全班学生做完人格测验后，发给每个人一份所谓“专属评语”，全班平均准确度打分高达 4.26/5——但其实所有人拿到的都是他从星座专栏拼贴的同一段话！双向对冲语句（“你外向但有时也内敛”）+ 正向恭维 + 主观验证偏误，共同造就了占卜与伪心理测试的错觉。"
    },
    {
      id: "LAB-05",
      code: "EXP-05",
      title: "卡尼曼前景理论 & 锚定盲测赌局",
      category: "行为决策",
      moduleId: "M06",
      duration: "60 秒",
      icon: "⚖️",
      tagline: "三道经典决策盲测，检验损失厌恶、框架反转与随机锚点如何左右你",
      scienceNote: "丹尼尔·卡尼曼与阿莫斯·特沃斯基（2002诺贝尔经济学奖）证明：人类决策并非基于绝对期望效用，而是基于相对于参照点的“损益变化”——面对确定收益时厌恶风险，面对确定损失时却瞬间变成风险寻求者（反射效应），且等量损失带来的痛苦约为收益快乐的 2–2.5 倍。"
    },
    {
      id: "LAB-06",
      code: "EXP-06",
      title: "信号检测论（SDT）与焦虑阈值模拟器",
      category: "心理物理与临床",
      moduleId: "M02",
      duration: "自由交互",
      icon: "📡",
      tagline: "实时调节敏感度 d' 与反应标准 β，一眼看透“草木皆兵”的数学本质",
      scienceNote: "信号检测论（Signal Detection Theory）将人的判断完美剥离为两个独立参数：辨别力 d'（区分真实信号与背景噪音的生理/认知敏锐度）与判断标准 β（报警门槛）。广泛性焦虑与创伤后高警觉并非“看错了”，而是演化安全机制将威胁判别阈值 β 压得极低——宁可承受高虚报率（False Alarm），也绝不放过一次漏报。"
    },
    {
      id: "LAB-07",
      code: "EXP-07",
      title: "斯金纳箱“变比率强化”盲盒成瘾模拟器",
      category: "学习与多巴胺",
      moduleId: "M03",
      duration: "自由交互",
      icon: "🎰",
      tagline: "亲测固定奖励 vs 随机盲盒奖励的消退韧性，破解短视频刷屏机制",
      scienceNote: "斯金纳发现“变比率强化时间表（Variable-Ratio Schedule）”能制造最狂热且最难消退的行为。神经科学进一步揭示：多巴胺神经元编码的不是奖赏本身，而是“奖赏预测误差（RPE = 实际奖励 - 预期奖励）”。不可预测的随机惊喜让多巴胺持续高位脉冲，即便奖励早已停止，大脑依然执着试探。"
    },
    {
      id: "LAB-08",
      code: "EXP-08",
      title: "变化盲视（Change Blindness）闪烁侦探台",
      category: "视觉注意",
      moduleId: "M04",
      duration: "45 秒",
      icon: "👁️",
      tagline: "当短暂灰屏切断视觉运动信号，眼前巨大的画面变化竟如同隐形",
      scienceNote: "Rensink 等人（1997）闪烁范式证明：我们以为自己看清了整个视野的高清画面（丰富视界错觉），实际上只有注意焦点（Foveal Attention）覆盖的极小区域才进入了工作记忆比对。一旦中间插入 150ms 空白闪烁掩盖了局部运动瞬态，哪怕画面核心物体变色或消失，大脑也会视而不见。"
    },
    {
      id: "LAB-09",
      code: "EXP-09",
      title: "阿希（Asch）线段从众与群体压力挑战",
      category: "社会心理学",
      moduleId: "M09",
      duration: "50 秒",
      icon: "👥",
      tagline: "当 5 位同伴异口同声指鹿为马，你的回答与犹豫反应时会发生什么？",
      scienceNote: "所罗门·阿希（1951）经典实验中，单独作答时错误率不足 1%；但当排在前面的群体成员一致报出明显错误答案时，高达 75% 的被试至少顺从过一次（总体从众率 37%）。fMRI 研究显示，违背群体共识会直接激活杏仁核与背侧前扣带回的“社会排斥疼痛信号”。"
    },
    {
      id: "LAB-10",
      code: "EXP-10",
      title: "艾宾浩斯遗忘 vs 间隔效应 & 提取练习模拟器",
      category: "学习科学",
      moduleId: "M05",
      duration: "自由交互",
      icon: "📈",
      tagline: "动态模拟 30 天记忆留存曲线，量化“闭卷测试+间隔复习”的降维打击",
      scienceNote: "罗伯特·比约克（Robert Bjork）“必要难度理论（Desirable Difficulties）”指出：集中填鸭重读会制造极高的“流利度错觉（存储强度低、提取强度虚高）”，考完迅速崩塌；而拉开时间间隔（Spacing Effect）并采用主动闭卷提取（Testing Effect），每次提取成功都会大幅展平遗忘指数衰减率。"
    },
    {
      id: "LAB-11",
      code: "EXP-11",
      title: "科研真相室：p-hacking 数据操纵与统计检验力模拟",
      category: "科研方法与审计",
      moduleId: "M02",
      duration: "自由交互",
      icon: "🧪",
      tagline: "亲手把纯随机噪音“洗”成 p < 0.05 显著论文，看穿心理学复现危机根源",
      scienceNote: "Simmons 等人（2011）《假阳性心理学》揭示：在研究者自由度（灵活剔除离群值、事后追加样本、多测几个因变量只报显著的）加持下，即使两组数据完全来自同一正态分布（真实效应 d = 0），得出 p < 0.05 的假阳性概率也能从 5% 飙升至 60% 以上！这正是当代心理学推行“预注册（Preregistration）”的核心原因。"
    },
    {
      id: "LAB-12",
      code: "EXP-12",
      title: "心理咨询师「第一反应」模拟对话训练舱",
      category: "咨询实务与共情",
      moduleId: "M14",
      duration: "3 分钟",
      icon: "💬",
      tagline: "面对来访者自责、愤怒或想逃避，练习分辨“盲目给建议”与“高精度共情”",
      scienceNote: "卡尔·罗杰斯与库尔霍夫（Carkhuff）共情五级阶梯研究发现：普通人在面对他人痛苦时，90% 的本能反应是“给建议、讲道理、安慰粉饰或审讯追问”，这些反应看似善意，实则阻断了对方被理解的安全感。高精度共情不是复读机，而是准确捕捉对方情绪背后的未满足需求与核心冲突。"
    }
  ];

  function getThemeColors() {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    return {
      isLight,
      bg: isLight ? "#faf6ed" : "#0a1020",
      grid: isLight ? "rgba(88,70,46,0.12)" : "rgba(148,163,184,0.14)",
      text: isLight ? "#221c14" : "#eef2f9",
      muted: isLight ? "#786a58" : "#8294b2",
      gold: isLight ? "#a46e1b" : "#e6b96b",
      teal: isLight ? "#157f75" : "#4fd1c5",
      purple: isLight ? "#6d3fc0" : "#b794f6",
      rose: isLight ? "#cc3553" : "#fb7185",
      blue: isLight ? "#2264c7" : "#63a4ff",
      emerald: isLight ? "#178257" : "#34d399"
    };
  }

  /* ==================== LAB-01: Stroop 挑战 ==================== */
  function mountStroop(container) {
    const COLORS = [
      { key: "red", label: "红", hex: "#ef4444" },
      { key: "blue", label: "蓝", hex: "#3b82f6" },
      { key: "green", label: "绿", hex: "#10b981" },
      { key: "yellow", label: "黄", hex: "#eab308" }
    ];
    let trials = [];
    let idx = 0;
    let t0 = 0;
    let results = [];

    function renderIntro() {
      container.innerHTML = `
        <div style="text-align:center; padding:18px 10px;">
          <div class="badge gold" style="margin-bottom:10px;">共 12 轮反应时测量（前 6 轮字色一致 · 后 6 轮字色冲突）</div>
          <h4 style="margin:6px 0 10px; font-size:1.15rem;">规则：忽略汉字本身的含义，以最快速度点击该字<strong>【墨水显示的颜色】</strong>！</h4>
          <p style="color:var(--muted); font-size:0.88rem; max-width:560px; margin:0 auto 18px;">
            例如：看到用<span style="color:#3b82f6;font-weight:700;">蓝色墨水写的“红”</span>字，请立即点击<strong>「蓝」</strong>（也支持键盘数字键 1红 / 2蓝 / 3绿 / 4黄）。
          </p>
          <button class="lab-btn solid" id="stroop-start">⚡ 开始毫秒级实测</button>
        </div>
      `;
      container.querySelector("#stroop-start").onclick = startGame;
    }

    function startGame() {
      trials = [];
      results = [];
      idx = 0;
      for (let i = 0; i < 6; i++) {
        const c = COLORS[Math.floor(Math.random() * COLORS.length)];
        trials.push({ type: "congruent", word: c.label, ink: c });
      }
      for (let i = 0; i < 6; i++) {
        const wordC = COLORS[Math.floor(Math.random() * COLORS.length)];
        const others = COLORS.filter((x) => x.key !== wordC.key);
        const inkC = others[Math.floor(Math.random() * others.length)];
        trials.push({ type: "incongruent", word: wordC.label, ink: inkC });
      }
      nextTrial();
    }

    function nextTrial() {
      if (idx >= trials.length) {
        renderSummary();
        return;
      }
      const tr = trials[idx];
      container.innerHTML = `
        <div style="text-align:center;">
          <div style="display:flex; justify-content:space-between; font-size:0.82rem; color:var(--muted);">
            <span>进度：第 ${idx + 1} / ${trials.length} 轮</span>
            <span>任务：选<strong>墨水颜色</strong>（勿选字义）</span>
          </div>
          <div class="stroop-word" style="color:${tr.ink.hex};">${tr.word}</div>
          <div class="lab-color-btns">
            ${COLORS.map((c, i) => `<button class="lab-btn" data-key="${c.key}">${i + 1}. ${c.label}色</button>`).join("")}
          </div>
        </div>
      `;
      t0 = performance.now();
      container.querySelectorAll("[data-key]").forEach((btn) => {
        btn.onclick = () => choose(btn.getAttribute("data-key"));
      });
    }

    function choose(pickedKey) {
      const rt = Math.round(performance.now() - t0);
      const tr = trials[idx];
      results.push({ type: tr.type, rt, correct: pickedKey === tr.ink.key });
      idx++;
      nextTrial();
    }

    function renderSummary() {
      const cong = results.filter((r) => r.type === "congruent" && r.correct);
      const incong = results.filter((r) => r.type === "incongruent" && r.correct);
      const avgCong = cong.length ? Math.round(cong.reduce((s, x) => s + x.rt, 0) / cong.length) : 0;
      const avgIncong = incong.length ? Math.round(incong.reduce((s, x) => s + x.rt, 0) / incong.length) : 0;
      const diff = avgIncong - avgCong;
      const acc = Math.round((results.filter((r) => r.correct).length / results.length) * 100);

      if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) {
        window.PSYCHE_APP.markLabDone("LAB-01");
      }

      container.innerHTML = `
        <div>
          <h4 style="margin:0 0 12px; color:var(--gold);">📊 你的斯特鲁普前额叶抑制实测报告</h4>
          <div class="stats-strip" style="margin-bottom:16px;">
            <div class="stat-card"><div class="stat-num">${avgCong} ms</div><div class="stat-label">字色一致平均反应时</div></div>
            <div class="stat-card"><div class="stat-num">${avgIncong} ms</div><div class="stat-label">字色冲突平均反应时</div></div>
            <div class="stat-card"><div class="stat-num" style="color:var(--teal);">${diff >= 0 ? "+" + diff : diff} ms</div><div class="stat-label">Stroop 认知干扰效应量</div></div>
            <div class="stat-card"><div class="stat-num">${acc}%</div><div class="stat-label">总体准确率</div></div>
          </div>
          <p style="font-size:0.9rem; color:var(--text-2);">
            ${diff > 45
              ? `太经典了！当字义与墨水颜色冲突时，你的大脑多耗费了 <strong>${diff} 毫秒</strong>（或产生了错误冲动）——这短短百余毫秒，正是你的<strong>前扣带回（ACC）拉响冲突警报</strong>、<strong>背外侧前额叶（dlPFC）紧急踩下刹车抑制自动化阅读习惯</strong>的真实神经痕迹！`
              : `你的前额叶执行抑制极快（干扰差仅 <strong>${diff} ms</strong>，准确率 ${acc}%）！在普通成人常模中，冲突条件通常比一致条件慢 80–200 ms。`}
          </p>
          <button class="lab-btn" id="stroop-retry">🔄 再测一次</button>
        </div>
      `;
      container.querySelector("#stroop-retry").onclick = startGame;
    }

    renderIntro();
  }

  /* ==================== LAB-02: DRM 虚假记忆实验 ==================== */
  function mountDRM(container) {
    const STUDY_WORDS = ["枕头", "黑夜", "床垫", "安静", "做梦", "打鼾", "疲惫", "被子", "休息", "打盹", "清醒", "闹钟"];
    // 注意："睡眠" 从未出现！
    const TEST_WORDS = [
      { w: "枕头", seen: true },
      { w: "窗户", seen: false, lure: false },
      { w: "做梦", seen: true },
      { w: "睡眠", seen: false, lure: true },
      { w: "咖啡", seen: false, lure: false },
      { w: "打鼾", seen: true },
      { w: "月亮", seen: false, lure: false },
      { w: "闹钟", seen: true }
    ];
    let timer = null;

    function renderIntro() {
      container.innerHTML = `
        <div style="text-align:center; padding:18px 10px;">
          <div class="badge purple" style="margin-bottom:10px;">Roediger & McDermott (1995) 经典记忆重构范式</div>
          <h4 style="margin:6px 0 10px;">接下来屏幕将以 1 秒/个的速度闪现 12 个词语，请集中注意力记住它们（严禁拿笔记）！</h4>
          <p style="color:var(--muted); font-size:0.88rem; margin-bottom:18px;">闪现结束后会有一道 6 秒心算题清空短时复述，随后请你勾选刚才<strong>确实出现过</strong>的词。</p>
          <button class="lab-btn solid" id="drm-start">👁️ 开始闪现记忆词表</button>
        </div>
      `;
      container.querySelector("#drm-start").onclick = runPresentation;
    }

    function runPresentation() {
      let i = 0;
      function showNext() {
        if (i >= STUDY_WORDS.length) {
          runDistractor();
          return;
        }
        container.innerHTML = `
          <div style="text-align:center; padding:30px 10px;">
            <div style="font-size:0.8rem; color:var(--muted);">记忆词 ${i + 1} / ${STUDY_WORDS.length}</div>
            <div style="font-family:var(--font-serif); font-size:3.2rem; font-weight:700; margin:34px 0; color:var(--gold);">${STUDY_WORDS[i]}</div>
          </div>
        `;
        i++;
        timer = setTimeout(showNext, 950);
      }
      showNext();
    }

    function runDistractor() {
      container.innerHTML = `
        <div style="text-align:center; padding:20px;">
          <div class="badge amber">工作记忆干扰任务（防止语音环路机械复述）</div>
          <h4 style="margin:14px 0;">请快速心算并点击结果：<code>37 + 48 - 15 = ?</code></h4>
          <div class="lab-color-btns">
            <button class="lab-btn" data-ans="60">60</button>
            <button class="lab-btn" data-ans="70">70</button>
            <button class="lab-btn" data-ans="80">80</button>
          </div>
        </div>
      `;
      container.querySelectorAll("[data-ans]").forEach((b) => {
        b.onclick = renderRecognition;
      });
    }

    function renderRecognition() {
      const selected = new Set();
      container.innerHTML = `
        <div>
          <h4 style="margin:0 0 8px;">请勾选你<strong>【确信刚才在屏幕词表中亲眼看到过】</strong>的词语：</h4>
          <p style="font-size:0.83rem; color:var(--muted); margin:0 0 14px;">（点击词卡即可选中/取消，选完点击下方提交揭秘）</p>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(125px, 1fr)); gap:10px; margin-bottom:18px;" id="drm-grid">
            ${TEST_WORDS.map((item) => `<button class="lab-btn" data-w="${item.w}">${item.w}</button>`).join("")}
          </div>
          <button class="lab-btn solid" id="drm-submit">🔍 提交并揭晓记忆真相</button>
        </div>
      `;
      container.querySelectorAll("[data-w]").forEach((btn) => {
        btn.onclick = () => {
          const w = btn.getAttribute("data-w");
          if (selected.has(w)) {
            selected.delete(w);
            btn.style.borderColor = "";
            btn.style.background = "";
          } else {
            selected.add(w);
            btn.style.borderColor = "var(--gold)";
            btn.style.background = "var(--gold-soft)";
          }
        };
      });
      container.querySelector("#drm-submit").onclick = () => {
        const fellForLure = selected.has("睡眠");
        const realHits = TEST_WORDS.filter((x) => x.seen && selected.has(x.w)).length;
        if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) {
          window.PSYCHE_APP.markLabDone("LAB-02");
        }
        container.innerHTML = `
          <div>
            <h4 style="margin:0 0 12px; color:${fellForLure ? "var(--rose)" : "var(--emerald)"};">
              ${fellForLure ? "😲 抓到了！你的大脑刚刚“无中生有”编造了「睡眠」这个词！" : "👏 极其敏锐的源监控能力！你成功识破了关键诱饵词「睡眠」！"}
            </h4>
            <p style="font-size:0.92rem; color:var(--text-2);">
              刚才闪现的完整 12 个词是：<code>${STUDY_WORDS.join(" · ")}</code>。<br/>
              其中真实出现过的 4 个测试词你认出了 <strong>${realHits} / 4</strong> 个；而<strong>「睡眠」从头到尾根本没有出现过</strong>！
            </p>
            <div class="takeaway-banner">
              <strong>底层机制揭秘</strong>：在标准实验室里，高达 72%–85% 的健康成年人会笃定自己亲眼看到了「睡眠」。因为枕头、做梦、打鼾等 12 个词在语义网络中全部指向中心枢纽「睡眠」，叠加激发后，大脑的<strong>源监控系统（Source Monitoring）</strong>无法区分“外部眼睛看到的激活”与“内部语义联想产生的激活”。这就是为什么目击者证词和吵架时的“我明明记得你当时说过这句话”往往双方都没撒谎，却全都是大脑重构的产物！
            </div>
            <button class="lab-btn" id="drm-retry">🔄 再试一次</button>
          </div>
        `;
        container.querySelector("#drm-retry").onclick = renderIntro;
      };
    }

    renderIntro();
    return () => clearTimeout(timer);
  }

  /* ==================== LAB-03: 工作记忆广度与组块化 ==================== */
  function mountWorkingMemory(container) {
    let level = 5;
    let currentSeq = "";
    let mode = "raw"; // raw | chunk
    let timer = null;

    function renderIntro() {
      container.innerHTML = `
        <div style="padding:10px;">
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:14px;">
            <button class="chip-btn ${mode === "raw" ? "active" : ""}" id="wm-tab-raw">模式 A：原始数字广度极限测试 (5→9位)</button>
            <button class="chip-btn ${mode === "chunk" ? "active" : ""}" id="wm-tab-chunk">模式 B：12位字母“意义组块化”奇迹对比</button>
          </div>
          ${mode === "raw" ? `
            <p style="font-size:0.9rem; color:var(--text-2);">屏幕将短暂展示一串随机数字（2.2 秒），消失后凭记忆完整输入，看看你的原始语音环路能闯到第几位（常模为 7±2 位）！</p>
            <button class="lab-btn solid" id="wm-go">🚀 从 5 位数字开始闯关</button>
          ` : `
            <p style="font-size:0.9rem; color:var(--text-2);">如果让你在 3 秒内记住 12 个随机字母几乎不可能；但看看下面这两行的对比实验：</p>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin:12px 0;">
              <div class="card">
                <div class="badge rose">未组块（12个独立负荷，超出 7±2 崩溃）</div>
                <div style="font-family:var(--font-mono); font-size:1.25rem; margin:10px 0; letter-spacing:2px;">FB IC IA PH DN BA</div>
              </div>
              <div class="card">
                <div class="badge emerald">意义组块化（瞬间压缩为 4 个长时记忆组块！）</div>
                <div style="font-family:var(--font-mono); font-size:1.25rem; margin:10px 0; color:var(--gold); letter-spacing:2px;">FBI · CIA · PHD · NBA</div>
              </div>
            </div>
            <div class="takeaway-banner">
              <strong>学霸与国际象棋大师的秘密</strong>：象棋大师看一眼残局能记住 25 枚棋子位置，不是因为他们天生工作记忆容量大（面对随机乱摆的棋盘他们也只能记 6 枚），而是他们脑中有数万个<strong>高阶意义组块（Chunks）</strong>！学心理学时把零散概念挂进“四层骨架”，就是在给你的工作记忆开外挂。
            </div>
          `}
        </div>
      `;
      container.querySelector("#wm-tab-raw").onclick = () => { mode = "raw"; renderIntro(); };
      container.querySelector("#wm-tab-chunk").onclick = () => {
        mode = "chunk";
        if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-03");
        renderIntro();
      };
      const goBtn = container.querySelector("#wm-go");
      if (goBtn) goBtn.onclick = () => { level = 5; startRound(); };
    }

    function startRound() {
      currentSeq = "";
      for (let i = 0; i < level; i++) currentSeq += Math.floor(Math.random() * 10);
      container.innerHTML = `
        <div style="text-align:center; padding:26px 10px;">
          <div class="badge gold">当前挑战：${level} 位数字广度</div>
          <div style="font-family:var(--font-mono); font-size:3rem; font-weight:700; letter-spacing:8px; margin:28px 0; color:var(--gold);">${currentSeq}</div>
          <div style="font-size:0.8rem; color:var(--muted);">请默记，即将隐藏...</div>
        </div>
      `;
      timer = setTimeout(promptInput, 1800 + level * 180);
    }

    function promptInput() {
      container.innerHTML = `
        <div style="text-align:center; padding:22px 10px;">
          <h4 style="margin:0 0 12px;">请输入刚才看到的 ${level} 位数字：</h4>
          <input type="text" id="wm-inp" class="search-input" style="font-family:var(--font-mono); font-size:1.4rem; text-align:center; letter-spacing:6px; width:240px;" autocomplete="off" />
          <div style="margin-top:14px;">
            <button class="lab-btn solid" id="wm-check">确认提交</button>
          </div>
        </div>
      `;
      const inp = container.querySelector("#wm-inp");
      inp.focus();
      const verify = () => {
        const val = inp.value.trim();
        if (val === currentSeq) {
          if (level >= 9) {
            if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-03");
            container.innerHTML = `
              <div style="text-align:center; padding:18px;">
                <h4 style="color:var(--emerald); font-size:1.25rem;">🏆 通关满级！你的数字工作记忆达到了惊人的 9 位（超越 95% 常模）！</h4>
                <p style="color:var(--text-2); font-size:0.9rem;">建议再点上方「模式 B」体验意义组块化如何进一步突破生理极限。</p>
                <button class="lab-btn" id="wm-back">返回面板</button>
              </div>
            `;
            container.querySelector("#wm-back").onclick = renderIntro;
          } else {
            level++;
            startRound();
          }
        } else {
          if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-03");
          container.innerHTML = `
            <div style="text-align:center; padding:18px;">
              <h4 style="color:var(--gold);">📊 实测完成：你的原始数字工作记忆广度为 <strong>${level - 1} 位</strong></h4>
              <p style="font-size:0.9rem; color:var(--text-2);">刚才正确序列为 <code>${currentSeq}</code>，你的输入为 <code>${val || "(空)"}</code>。完美印证了米勒 <strong>7±2</strong> 黄金容量定律！</p>
              <div style="display:flex; justify-content:center; gap:10px; margin-top:14px;">
                <button class="lab-btn" id="wm-again">🔄 重新闯关</button>
                <button class="lab-btn solid" id="wm-to-chunk">✨ 查看“组块化”扩容秘诀</button>
              </div>
            </div>
          `;
          container.querySelector("#wm-again").onclick = () => { level = 5; startRound(); };
          container.querySelector("#wm-to-chunk").onclick = () => { mode = "chunk"; renderIntro(); };
        }
      };
      container.querySelector("#wm-check").onclick = verify;
      inp.onkeydown = (e) => { if (e.key === "Enter") verify(); };
    }

    renderIntro();
    return () => clearTimeout(timer);
  }

  /* ==================== LAB-04: 巴纳姆效应揭秘舱 ==================== */
  function mountBarnum(container) {
    const QUESTIONS = [
      { q: "1. 当你独自走进一片夜间森林，你第一眼注意到的意象是？", opts: ["远处微弱的篝火光", "头顶冷冽的星群", "脚下松针的潮湿气味", "风吹过树冠的低语"] },
      { q: "2. 如果用一种几何结构代表你隐秘的内心秩序，你会选？", opts: ["莫比乌斯环", "多重同心圆", "不对称棱镜", "深水下的冰山"] },
      { q: "3. 在亲密或重要的人际互动后，你更常出现的内在感受是？", opts: ["热闹后的轻微抽离感", "反复回味某句细节", "渴望一段绝对独处", "既期待理解又怕被看穿"] }
    ];
    let step = 0;

    function renderQ() {
      if (step < QUESTIONS.length) {
        const item = QUESTIONS[step];
        container.innerHTML = `
          <div style="padding:12px;">
            <div class="badge purple">深层投射心智侧写 · 问题 ${step + 1} / ${QUESTIONS.length}</div>
            <h4 style="margin:14px 0 16px;">${item.q}</h4>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              ${item.opts.map((o) => `<button class="quiz-option">${o}</button>`).join("")}
            </div>
          </div>
        `;
        container.querySelectorAll(".quiz-option").forEach((b) => {
          b.onclick = () => { step++; renderQ(); };
        });
      } else {
        renderReport(false, 0);
      }
    }

    function renderReport(revealed, rating) {
      container.innerHTML = `
        <div>
          <div class="badge gold">生成完毕 · 专属深层人格投射剖析</div>
          <div class="card" style="margin:12px 0; line-height:1.85; font-size:0.94rem;">
            ${!revealed ? `
              你非常需要别人喜欢并欣赏你，但同时你又倾向于<strong>严格地自我审视与批判</strong>。虽然你的性格中存在一些弱点，但你通常能够设法加以弥补。你拥有<strong>相当多尚未充分施展的潜能</strong>。表面上你显得克制而有分寸，但你的内心深处其实常常潜藏着不安与忧虑。你渴望一定程度的变化与自由，当受到刻板的规则与束缚时会感到不满；你在独立思考上很有主见，不会轻易盲从没有真凭实据的他人的观点。同时你在人际中懂得保护自己，觉得对他人过于毫无保留地敞开并非明智之举。<strong>有些时候你外向、亲切、善于交际，而另一些时候你又内敛、谨慎而保留。</strong>
            ` : `
              <span style="background:var(--gold-soft);padding:2px 4px;border-radius:4px;">【全人类通用正向恭维】</span>你非常需要别人喜欢并欣赏你，但同时你又倾向于严格地自我审视与批判。虽然你的性格中存在一些弱点，但你通常能够设法加以弥补。你拥有相当多尚未充分施展的潜能（<em>谁会觉得自己潜力已经榨干了呢？</em>）。<br/>
              <span style="background:var(--rose-soft);padding:2px 4px;border-radius:4px;">【表里反差冷读公式】</span>表面上你显得克制而有分寸，但你的内心深处其实常常潜藏着不安与忧虑。<br/>
              <span style="background:var(--purple-soft);padding:2px 4px;border-radius:4px;">【双面彩虹套话（Rainbow Ruse）：正反全包圆，永远不会错！】</span><strong>有些时候你外向、亲切、善于交际，而另一些时候你又内敛、谨慎而保留。</strong>
            `}
          </div>
          ${!revealed ? `
            <p style="font-size:0.88rem; color:var(--text-2); margin:10px 0 8px;">请凭第一直觉给这份剖析的“贴合度”打分（1分完全不准 ～ 5分极其精准）：</p>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${[1, 2, 3, 4, 5].map((n) => `<button class="lab-btn" data-star="${n}">⭐ ${n} 分</button>`).join("")}
            </div>
          ` : `
            <div class="takeaway-banner">
              <strong>🎭 真相揭晓（你打了 ${rating} / 5 分 · 1948 年福勒原版实验全班均分 4.26 / 5 分）</strong>：<br/>
              刚才你选的 3 道森林与几何题<strong>其实连一行计分代码都没有参与</strong>！这段文字一字不差地出自 1948 年心理学家 Bertram Forer 从地摊星座书里剪贴出的著名巴纳姆文本。算命大师、某些伪科学性格测试与情感操控者正是利用<strong>「双向对冲语句 + 适度恭维 + 大脑确认偏误（只挑准的那半句对号入座）」</strong>让你产生“只有TA懂我”的幻觉！
            </div>
            <button class="lab-btn" id="barnum-reset">🔄 重置体验</button>
          `}
        </div>
      `;
      container.querySelectorAll("[data-star]").forEach((b) => {
        b.onclick = () => {
          if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-04");
          renderReport(true, Number(b.getAttribute("data-star")));
        };
      });
      const rst = container.querySelector("#barnum-reset");
      if (rst) rst.onclick = () => { step = 0; renderQ(); };
    }

    renderQ();
  }

  /* ==================== LAB-05: 卡尼曼前景理论 & 锚定盲测 ==================== */
  function mountKahneman(container) {
    const anchorNum = Math.random() > 0.5 ? 65 : 10;
    let ans = {};

    function step1() {
      container.innerHTML = `
        <div>
          <div class="badge blue">盲测 1 / 3 · 随机锚定效应（Tversky & Kahneman, 1974）</div>
          <h4 style="margin:12px 0 8px;">幸运转盘刚刚随机停在了数字：<span style="color:var(--gold); font-size:1.5rem;">${anchorNum}</span></h4>
          <p style="font-size:0.9rem; color:var(--text-2);">请不用查资料凭直觉快速估计：<strong>联合国成员国中，非洲国家所占的百分比大约是多少 %？</strong></p>
          <div class="slider-row" style="margin-top:16px;">
            <span>拖动给出你的直觉估计：</span>
            <input type="range" id="kah-anchor" min="1" max="99" value="${anchorNum}" />
            <strong id="kah-anchor-val">${anchorNum}%</strong>
          </div>
          <button class="lab-btn solid" id="kah-next1">下一步 →</button>
        </div>
      `;
      const sl = container.querySelector("#kah-anchor");
      const lb = container.querySelector("#kah-anchor-val");
      sl.oninput = () => { lb.textContent = sl.value + "%"; };
      container.querySelector("#kah-next1").onclick = () => {
        ans.estimate = Number(sl.value);
        step2();
      };
    }

    function step2() {
      container.innerHTML = `
        <div>
          <div class="badge teal">盲测 2 / 3 · 亚洲疾病问题（收益框架）</div>
          <h4 style="margin:12px 0;">假设某罕见疫情预计将导致 600 人丧生，现有两种抢救方案，你会拍板哪一个？</h4>
          <button class="quiz-option" data-c="A"><strong>方案 A（确定收益）</strong>：确定可以救活 200 人。</button>
          <button class="quiz-option" data-c="B"><strong>方案 B（概率博弈）</strong>：有 1/3 的概率救活全部 600 人，有 2/3 的概率无人获救。</button>
        </div>
      `;
      container.querySelectorAll("[data-c]").forEach((b) => {
        b.onclick = () => { ans.gainChoice = b.getAttribute("data-c"); step3(); };
      });
    }

    function step3() {
      container.innerHTML = `
        <div>
          <div class="badge rose">盲测 3 / 3 · 同一场危机的另一组专家报告（损失框架）</div>
          <h4 style="margin:12px 0;">同样是 600 人面临生命危险，如果方案表述如下，你会拍板哪一个？</h4>
          <button class="quiz-option" data-c="C"><strong>方案 C（确定损失）</strong>：确定会有 400 人死亡。</button>
          <button class="quiz-option" data-c="D"><strong>方案 D（概率博弈）</strong>：有 1/3 的概率无人死亡，有 2/3 的概率 600 人全部死亡。</button>
        </div>
      `;
      container.querySelectorAll("[data-c]").forEach((b) => {
        b.onclick = () => { ans.lossChoice = b.getAttribute("data-c"); showResult(); };
      });
    }

    function showResult() {
      if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-05");
      const reversed = (ans.gainChoice === "A" && ans.lossChoice === "D");
      container.innerHTML = `
        <div>
          <h4 style="margin:0 0 12px; color:var(--gold);">⚖️ 你的行为经济学决策侧写报告</h4>
          <div class="card" style="margin-bottom:12px;">
            <strong>1. 随机锚定效应</strong>：刚才系统为你随机投出了<strong>「${anchorNum === 65 ? "高锚 65" : "低锚 10"}」</strong>，你的估计是 <strong>${ans.estimate}%</strong>（真实占比约为 28%）。在卡尼曼原实验中，看到转盘停在 10 的群体中位数猜 25%，看到 65 的群体中位数竟高达 45%——明明知道转盘是纯随机的，System 1 的“锚定与调整不足”依然悄然拉偏了你的标尺！
          </div>
          <div class="card" style="margin-bottom:14px;">
            <strong>2. 框架效应与反射效应</strong>：你在「救活表述」下选了 <strong>方案 ${ans.gainChoice}</strong>，在「死亡表述」下选了 <strong>方案 ${ans.lossChoice}</strong>。<br/>
            ${reversed
              ? `<span style="color:var(--rose);font-weight:600;">⚡ 经典的偏好大反转出现了！</span>仔细算一下数学期望：方案 A（救200人）与方案 C（死400人）在客观上<strong>100% 等价</strong>；方案 B 与方案 D 也<strong>100% 等价</strong>！但仅仅因为话术从“救活（收益区）”换成“死亡（损失区）”，你就从<strong>风险厌恶（选A求稳）</strong>瞬间反转为<strong>风险寻求（选D赌一把）</strong>——这正是前景理论 S 型价值函数的铁证（卡尼曼实验中 72% 选 A，78% 改选 D）！`
              : `你保持了跨框架的逻辑一致性（未被表述切换诱导反转）！在普通人群甚至专业医师样本中，高达 70%+ 的人会从选 A 反转为选 D，因为“确定死 400 人”激活了强烈的损失厌恶，迫使人们赌一把风险方案。`}
          </div>
          <button class="lab-btn" id="kah-retry">🔄 再测一次（随机换锚点）</button>
        </div>
      `;
      container.querySelector("#kah-retry").onclick = mountKahneman.bind(null, container);
    }

    step1();
  }

  /* ==================== LAB-06: 信号检测论 (SDT) 模拟器 ==================== */
  function mountSDT(container) {
    let dPrime = 1.6;
    let criterion = 0.8; // x threshold relative to noise mean 0

    // 标准正态分布 PDF 与 CDF 近似
    function pdf(x, mean) {
      const z = x - mean;
      return (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * z * z);
    }
    function cdf(x) {
      const t = 1 / (1 + 0.2316419 * Math.abs(x));
      const d = 0.3989423 * Math.exp((-x * x) / 2);
      const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
      return x > 0 ? 1 - p : p;
    }

    container.innerHTML = `
      <div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
          <button class="chip-btn" data-preset="calm">🧘 平静均衡大脑 (d'=1.8, c=0.9)</button>
          <button class="chip-btn" data-preset="anxious">⚡ 焦虑/创伤高警觉“草木皆兵” (d'=1.4, c=-0.3)</button>
          <button class="chip-btn" data-preset="numb">🌫️ 麻木/严格保守标准 (d'=1.4, c=1.9)</button>
        </div>
        <div class="slider-row">
          <span><strong>辨别敏感度 d′</strong> (区分信号与噪音能力)</span>
          <input type="range" id="sdt-d" min="0.2" max="3.4" step="0.1" value="${dPrime}" />
          <strong id="sdt-d-val">${dPrime.toFixed(1)}</strong>
        </div>
        <div class="slider-row">
          <span><strong>判断标准 c（报警门槛）</strong> (越低越易报警)</span>
          <input type="range" id="sdt-c" min="-1.5" max="3.2" step="0.1" value="${criterion}" />
          <strong id="sdt-c-val">${criterion.toFixed(1)}</strong>
        </div>
        <canvas id="sdt-canvas" width="760" height="270" style="width:100%; height:auto; border-radius:10px; border:1px solid var(--border); margin:10px 0;"></canvas>
        <div class="stats-strip" id="sdt-metrics"></div>
      </div>
    `;

    const canvas = container.querySelector("#sdt-canvas");
    const ctx = canvas.getContext("2d");
    const dInput = container.querySelector("#sdt-d");
    const cInput = container.querySelector("#sdt-c");
    const dVal = container.querySelector("#sdt-d-val");
    const cVal = container.querySelector("#sdt-c-val");
    const metricsBox = container.querySelector("#sdt-metrics");

    function draw() {
      const C = getThemeColors();
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      const hitRate = 1 - cdf(criterion - dPrime);
      const faRate = 1 - cdf(criterion);
      const missRate = 1 - hitRate;
      const crRate = 1 - faRate;

      // 左区绘制双高斯分布 (width: 470)
      const gLeft = 30, gRight = 465, gBottom = H - 36, gTop = 28;
      const xMin = -3.2, xMax = 5.4;
      const mapX = (x) => gLeft + ((x - xMin) / (xMax - xMin)) * (gRight - gLeft);
      const mapY = (y) => gBottom - (y / 0.45) * (gBottom - gTop);

      // 填充虚报区 (噪音 > c) 与 命中区 (信号 > c)
      ctx.beginPath();
      ctx.moveTo(mapX(Math.max(xMin, criterion)), gBottom);
      for (let x = Math.max(xMin, criterion); x <= xMax; x += 0.05) {
        ctx.lineTo(mapX(x), mapY(pdf(x, dPrime)));
      }
      ctx.lineTo(mapX(xMax), gBottom);
      ctx.closePath();
      ctx.fillStyle = "rgba(52, 211, 153, 0.22)";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(mapX(Math.max(xMin, criterion)), gBottom);
      for (let x = Math.max(xMin, criterion); x <= xMax; x += 0.05) {
        ctx.lineTo(mapX(x), mapY(pdf(x, 0)));
      }
      ctx.lineTo(mapX(xMax), gBottom);
      ctx.closePath();
      ctx.fillStyle = "rgba(251, 113, 133, 0.28)";
      ctx.fill();

      // 噪音曲线
      ctx.beginPath();
      for (let x = xMin; x <= xMax; x += 0.05) {
        const px = mapX(x), py = mapY(pdf(x, 0));
        x === xMin ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 2;
      ctx.stroke();

      // 信号曲线
      ctx.beginPath();
      for (let x = xMin; x <= xMax; x += 0.05) {
        const px = mapX(x), py = mapY(pdf(x, dPrime));
        x === xMin ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.strokeStyle = C.teal;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // 阈值线 c
      const cx = mapX(criterion);
      ctx.beginPath();
      ctx.moveTo(cx, gTop - 6);
      ctx.lineTo(cx, gBottom);
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = C.text;
      ctx.font = "12px sans-serif";
      ctx.fillText("纯噪音分布 N(0,1)", mapX(-3.0), gTop + 52);
      ctx.fillStyle = C.teal;
      ctx.fillText(`真实信号分布 N(${dPrime.toFixed(1)},1)`, mapX(dPrime - 0.5), gTop - 4);
      ctx.fillStyle = C.gold;
      ctx.fillText(`报警阈值 c=${criterion.toFixed(1)}`, cx + 6, gTop + 26);

      // 右区绘制 ROC 曲线
      const rLeft = 520, rSize = 200, rBottom = gBottom;
      const rTop = rBottom - rSize;
      ctx.strokeStyle = C.grid;
      ctx.strokeRect(rLeft, rTop, rSize, rSize);
      // 对角机会线
      ctx.beginPath();
      ctx.moveTo(rLeft, rBottom);
      ctx.lineTo(rLeft + rSize, rTop);
      ctx.strokeStyle = C.muted;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      // ROC 曲线
      ctx.beginPath();
      for (let c = 4; c >= -4; c -= 0.08) {
        const fa = 1 - cdf(c);
        const hit = 1 - cdf(c - dPrime);
        const rx = rLeft + fa * rSize;
        const ry = rBottom - hit * rSize;
        c === 4 ? ctx.moveTo(rx, ry) : ctx.lineTo(rx, ry);
      }
      ctx.strokeStyle = C.purple;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // 当前工作点
      const curX = rLeft + faRate * rSize;
      const curY = rBottom - hitRate * rSize;
      ctx.beginPath();
      ctx.arc(curX, curY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = C.gold;
      ctx.fill();

      ctx.fillStyle = C.text;
      ctx.fillText("ROC 受试者工作特征曲线", rLeft + 26, rTop - 8);
      ctx.fillStyle = C.muted;
      ctx.fillText("虚报率 (FA) →", rLeft + 62, rBottom + 20);

      metricsBox.innerHTML = `
        <div class="stat-card"><div class="stat-num" style="color:var(--emerald);">${(hitRate * 100).toFixed(1)}%</div><div class="stat-label">命中率 (Hit · 真威胁抓获)</div></div>
        <div class="stat-card"><div class="stat-num" style="color:var(--rose);">${(faRate * 100).toFixed(1)}%</div><div class="stat-label">虚报率 (False Alarm · 杯弓蛇影)</div></div>
        <div class="stat-card"><div class="stat-num">${(missRate * 100).toFixed(1)}%</div><div class="stat-label">漏报率 (Miss · 忽视风险)</div></div>
        <div class="stat-card"><div class="stat-num" style="color:var(--blue);">${(crRate * 100).toFixed(1)}%</div><div class="stat-label">正确拒斥 (安然无恙)</div></div>
      `;
    }

    dInput.oninput = () => {
      dPrime = Number(dInput.value);
      dVal.textContent = dPrime.toFixed(1);
      if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-06");
      draw();
    };
    cInput.oninput = () => {
      criterion = Number(cInput.value);
      cVal.textContent = criterion.toFixed(1);
      if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-06");
      draw();
    };
    container.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.onclick = () => {
        const p = btn.getAttribute("data-preset");
        if (p === "calm") { dPrime = 1.8; criterion = 0.9; }
        if (p === "anxious") { dPrime = 1.4; criterion = -0.3; }
        if (p === "numb") { dPrime = 1.4; criterion = 1.9; }
        dInput.value = dPrime; cInput.value = criterion;
        dVal.textContent = dPrime.toFixed(1); cVal.textContent = criterion.toFixed(1);
        if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-06");
        draw();
      };
    });

    draw();
  }

  /* ==================== LAB-07: 斯金纳变比率强化成瘾模拟器 ==================== */
  function mountSkinner(container) {
    let frClicks = 0, frRewards = 0;
    let vrClicks = 0, vrRewards = 0;
    let logMsg = "点击下方两台机器体验：左台每固定按 4 次必出 1 颗糖（固定比率 FR-4）；右台平均 25% 概率随机爆出大奖（变比率 VR-4，盲盒/短视频算法同款）！";

    container.innerHTML = `
      <div>
        <p style="font-size:0.88rem; color:var(--text-2); margin:0 0 12px;" id="sk-log">${logMsg}</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:16px;">
          <div class="card" style="text-align:center;">
            <div class="badge blue">A 机：固定比率强化 (FR-4 · 打卡领薪)</div>
            <div style="margin:12px 0; font-size:0.85rem; color:var(--muted);" id="sk-fr-stat">按键 0 次 · 获奖励 0 次</div>
            <button class="lab-btn" id="sk-fr-btn">🔘 按压杠杆 A</button>
          </div>
          <div class="card" style="text-align:center; border-color:var(--border-strong);">
            <div class="badge gold">B 机：变比率随机强化 (VR-4 · 盲盒短视频)</div>
            <div style="margin:12px 0; font-size:0.85rem; color:var(--muted);" id="sk-vr-stat">按键 0 次 · 获奖励 0 次</div>
            <button class="lab-btn solid" id="sk-vr-btn">🎰 拉动盲盒摇杆 B</button>
          </div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:0.9rem;">📉 切断奖励后的「行为消退抗性曲线」（第 20 步突然停发所有奖励）：</strong>
          <button class="chip-btn active" id="sk-sim-btn">⚡ 重新运行蒙特卡洛消退仿真</button>
        </div>
        <canvas id="sk-canvas" width="760" height="230" style="width:100%; height:auto; border-radius:10px; border:1px solid var(--border);"></canvas>
      </div>
    `;

    const logEl = container.querySelector("#sk-log");
    const frStat = container.querySelector("#sk-fr-stat");
    const vrStat = container.querySelector("#sk-vr-stat");
    const canvas = container.querySelector("#sk-canvas");
    const ctx = canvas.getContext("2d");

    container.querySelector("#sk-fr-btn").onclick = () => {
      frClicks++;
      const hit = frClicks % 4 === 0;
      if (hit) frRewards++;
      frStat.textContent = `按键 ${frClicks} 次 · 获奖励 ${frRewards} 次`;
      logEl.innerHTML = hit
        ? `🍬 <strong>A 机（固定比率）</strong>：按满 4 次，准时掉落 1 颗奖励（预期之内，多巴胺奖赏预测误差 RPE ≈ 0，毫无惊喜）。`
        : `A 机：第 ${frClicks % 4}/4 次按压，你知道还要再按 ${4 - (frClicks % 4)} 次才有糖。`;
    };

    container.querySelector("#sk-vr-btn").onclick = () => {
      vrClicks++;
      const roll = Math.random();
      let gain = 0;
      if (roll < 0.08) gain = 3;
      else if (roll < 0.28) gain = 1;
      vrRewards += gain;
      vrStat.textContent = `按键 ${vrClicks} 次 · 获奖励 ${vrRewards} 颗`;
      if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-07");
      logEl.innerHTML = gain === 3
        ? `🎆 <strong>暴击惊喜（RPE 飙升）！</strong>B 机突然爆出 <strong>3 倍隐藏大奖</strong>！腹侧被盖区（VTA）多巴胺瞬间脉冲激增！`
        : gain === 1
          ? `✨ <strong>B 机随机命中！</strong>获得 1 颗奖励！因为不可预测，大脑对“下一次会不会又连中”充满渴望。`
          : `💨 B 机这次落空了……但你的大脑在低语：“也许再刷一下下一条就是神作！”（未遂效应 Near-miss）`;
    };

    function drawExtinction() {
      const C = getThemeColors();
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      const padL = 48, padR = 24, padT = 26, padB = 34;
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const steps = 80;
      const cutoff = 20;

      // 停奖分界线
      const cutX = padL + (cutoff / steps) * plotW;
      ctx.beginPath();
      ctx.moveTo(cutX, padT);
      ctx.lineTo(cutX, padT + plotH);
      ctx.strokeStyle = C.rose;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = C.rose;
      ctx.font = "12px sans-serif";
      ctx.fillText("⛔ 第20步彻底切断奖励（进入消退期）", cutX + 6, padT + 14);

      // 生成 FR 与 VR 响应率曲线 (0..100)
      const frData = [], vrData = [];
      for (let t = 0; t <= steps; t++) {
        if (t <= cutoff) {
          frData.push(72 + Math.sin(t * 1.4) * 8);
          vrData.push(88 + (Math.random() - 0.5) * 8);
        } else {
          const dt = t - cutoff;
          // FR 一旦发现按满4次没出糖，迅速断崖放弃
          frData.push(Math.max(2, 76 * Math.exp(-0.24 * dt) + (Math.random() - 0.5) * 3));
          // VR 长期习惯空窗期，消退极慢甚至先出现“消退暴发”
          const burst = dt < 6 ? 8 : 0;
          vrData.push(Math.max(12, (88 + burst) * Math.exp(-0.032 * dt) + (Math.random() - 0.5) * 5));
        }
      }

      function plotLine(arr, color) {
        ctx.beginPath();
        arr.forEach((v, i) => {
          const x = padL + (i / steps) * plotW;
          const y = padT + plotH - (v / 105) * plotH;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      plotLine(frData, C.blue);
      plotLine(vrData, C.gold);

      ctx.fillStyle = C.blue;
      ctx.fillText("— 固定强化(FR)：停奖后迅速清醒放弃", padL + 8, H - 10);
      ctx.fillStyle = C.gold;
      ctx.fillText("— 变比率随机强化(VR)：停奖后发生消退暴发并长期顽固成瘾", padL + 260, H - 10);
    }

    container.querySelector("#sk-sim-btn").onclick = () => {
      if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-07");
      drawExtinction();
    };
    drawExtinction();
  }

  /* ==================== LAB-08: 变化盲视闪烁场景实验 ==================== */
  function mountChangeBlindness(container) {
    const PUZZLES = [
      { title: "关卡 1：夜空几何街景（点击画面中正在发生变化的那个物体！）", targetIdx: 5, mode: "color" },
      { title: "关卡 2：书房桌面矩阵（有一件物品在每次闪烁时悄然位移！）", targetIdx: 8, mode: "pos" }
    ];
    let pIdx = 0;
    let showModified = false;
    let isBlank = false;
    let maskEnabled = true;
    let flashCount = 0;
    let found = false;
    let intervalId = null;

    const OBJECTS = [
      { x: 90, y: 70, r: 24, shape: "circle", c1: "#63a4ff", c2: "#63a4ff" },
      { x: 220, y: 80, r: 22, shape: "rect", c1: "#34d399", c2: "#34d399" },
      { x: 360, y: 68, r: 24, shape: "tri", c1: "#e6b96b", c2: "#e6b96b" },
      { x: 500, y: 78, r: 22, shape: "circle", c1: "#b794f6", c2: "#b794f6" },
      { x: 630, y: 72, r: 23, shape: "rect", c1: "#fb7185", c2: "#fb7185" },
      { x: 145, y: 175, r: 23, shape: "rect", c1: "#4fd1c5", c2: "#f59e0b" }, // target 0: color change!
      { x: 290, y: 170, r: 25, shape: "circle", c1: "#fb7185", c2: "#fb7185" },
      { x: 430, y: 180, r: 23, shape: "tri", c1: "#63a4ff", c2: "#63a4ff" },
      { x: 575, y: 168, r: 23, shape: "circle", c1: "#34d399", c2: "#34d399", dx: 26 }, // target 1: pos shift!
      { x: 210, y: 250, r: 21, shape: "tri", c1: "#b794f6", c2: "#b794f6" },
      { x: 375, y: 252, r: 22, shape: "rect", c1: "#e6b96b", c2: "#e6b96b" },
      { x: 515, y: 248, r: 21, shape: "tri", c1: "#4fd1c5", c2: "#4fd1c5" }
    ];

    container.innerHTML = `
      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <strong id="cb-title" style="font-size:0.92rem;"></strong>
          <div style="display:flex; gap:8px;">
            <button class="chip-btn" id="cb-toggle-mask">👁️ 关闭 160ms 灰屏遮罩（一秒看穿对比）</button>
            <button class="chip-btn" id="cb-next">切换关卡</button>
          </div>
        </div>
        <canvas id="cb-canvas" width="720" height="310" style="width:100%; height:auto; border-radius:10px; border:1px solid var(--border); cursor:crosshair;"></canvas>
        <div id="cb-status" style="margin-top:10px; font-size:0.88rem; color:var(--text-2);"></div>
      </div>
    `;

    const canvas = container.querySelector("#cb-canvas");
    const ctx = canvas.getContext("2d");
    const titleEl = container.querySelector("#cb-title");
    const statusEl = container.querySelector("#cb-status");
    const maskBtn = container.querySelector("#cb-toggle-mask");

    function renderFrame() {
      const C = getThemeColors();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (isBlank && maskEnabled && !found) {
        ctx.fillStyle = C.isLight ? "#d8cfc0" : "#243049";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return;
      }
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const puz = PUZZLES[pIdx];
      OBJECTS.forEach((o, i) => {
        let cx = o.x;
        let col = o.c1;
        if (showModified && i === puz.targetIdx) {
          if (puz.mode === "color") col = o.c2;
          if (puz.mode === "pos") cx += (o.dx || 26);
        }
        ctx.fillStyle = col;
        ctx.beginPath();
        if (o.shape === "circle") {
          ctx.arc(cx, o.y, o.r, 0, Math.PI * 2);
        } else if (o.shape === "rect") {
          ctx.rect(cx - o.r, o.y - o.r, o.r * 2, o.r * 2);
        } else {
          ctx.moveTo(cx, o.y - o.r);
          ctx.lineTo(cx + o.r, o.y + o.r);
          ctx.lineTo(cx - o.r, o.y + o.r);
          ctx.closePath();
        }
        ctx.fill();

        if (found && i === puz.targetIdx) {
          ctx.strokeStyle = C.gold;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(cx, o.y, o.r + 12, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
    }

    function startLoop() {
      clearInterval(intervalId);
      const puz = PUZZLES[pIdx];
      titleEl.textContent = puz.title;
      flashCount = 0;
      found = false;
      statusEl.innerHTML = `正在闪烁交替画面 A 与 A'……请直接在画布中<strong>点击那个正在改变的图形</strong>！（已闪烁 0 次）`;

      let phase = 0;
      intervalId = setInterval(() => {
        if (found) return;
        phase = (phase + 1) % 4;
        if (phase === 0) { isBlank = false; showModified = false; }
        else if (phase === 1) { isBlank = true; }
        else if (phase === 2) { isBlank = false; showModified = true; flashCount++; statusEl.innerHTML = `正在闪烁交替……请点击画面中发生变化的图形！（已闪烁 <strong>${flashCount}</strong> 个周期）`; }
        else { isBlank = true; }
        renderFrame();
      }, 220);
    }

    canvas.onclick = (e) => {
      if (found) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;
      const target = OBJECTS[PUZZLES[pIdx].targetIdx];
      const dist = Math.hypot(mx - target.x, my - target.y);
      if (dist <= target.r + 28) {
        found = true;
        isBlank = false;
        showModified = true;
        renderFrame();
        if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-08");
        statusEl.innerHTML = `<span style="color:var(--emerald);font-weight:700;">🎯 抓到了！你用了 ${flashCount} 次闪烁周期发现了它！</span> 试着点右上角「关闭灰屏遮罩」看看没有灰屏打断时，视网膜运动检测器是如何 0.1 秒瞬间锁定变化的！`;
      } else {
        statusEl.innerHTML = `❌ 这里没有变化哦（已闪烁 ${flashCount} 次），逐行把注意聚光灯移过去扫视看看！`;
      }
    };

    maskBtn.onclick = () => {
      maskEnabled = !maskEnabled;
      maskBtn.classList.toggle("active", !maskEnabled);
      maskBtn.textContent = maskEnabled ? "👁️ 关闭 160ms 灰屏遮罩（一秒看穿对比）" : "🙈 恢复 160ms 灰屏闪烁遮罩";
    };
    container.querySelector("#cb-next").onclick = () => {
      pIdx = (pIdx + 1) % PUZZLES.length;
      maskEnabled = true;
      maskBtn.classList.remove("active");
      maskBtn.textContent = "👁️ 关闭 160ms 灰屏遮罩（一秒看穿对比）";
      startLoop();
    };

    startLoop();
    return () => clearInterval(intervalId);
  }

  /* ==================== LAB-09: 阿希线段从众压力实验 ==================== */
  function mountAsch(container) {
    const ROUNDS = [
      { ref: 120, lines: [85, 120, 155], correct: 1, peersPick: 1, critical: false },
      { ref: 145, lines: [145, 105, 170], correct: 0, peersPick: 0, critical: false },
      { ref: 130, lines: [95, 160, 130], correct: 2, peersPick: 1, critical: true },
      { ref: 110, lines: [110, 142, 82], correct: 0, peersPick: 1, critical: true },
      { ref: 150, lines: [115, 150, 178], correct: 1, peersPick: 0, critical: true }
    ];
    const LABELS = ["A", "B", "C"];
    let rIdx = 0;
    let t0 = 0;
    let log = [];

    function renderRound() {
      if (rIdx >= ROUNDS.length) {
        renderSummary();
        return;
      }
      const r = ROUNDS[rIdx];
      const peerLabel = LABELS[r.peersPick];
      container.innerHTML = `
        <div>
          <div style="display:flex; justify-content:space-between; font-size:0.82rem; color:var(--muted); margin-bottom:10px;">
            <span>第 ${rIdx + 1} / ${ROUNDS.length} 轮视觉长度判断</span>
            <span>你排在 6 号位最后作答</span>
          </div>
          <div class="card" style="margin-bottom:12px; background:var(--surface-2);">
            <div style="font-size:0.84rem; color:var(--muted); margin-bottom:6px;">前 5 位同场被试已依次公开报出答案：</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${[1, 2, 3, 4, 5].map((n) => `<span class="badge ${r.critical ? "amber" : "teal"}">👤 ${n}号被试：选 <strong>${peerLabel}</strong></span>`).join("")}
            </div>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1.4fr; gap:16px; align-items:end; background:var(--surface); border:1px solid var(--border); border-radius:10px; padding:18px; height:220px;">
            <div style="text-align:center;">
              <div style="width:6px; height:${r.ref}px; background:var(--gold); margin:0 auto 8px; border-radius:3px;"></div>
              <strong style="font-size:0.85rem;">标准线段</strong>
            </div>
            <div style="display:flex; justify-content:space-around; align-items:flex-end; height:100%;">
              ${r.lines.map((h, i) => `
                <div style="text-align:center;">
                  <div style="width:6px; height:${h}px; background:var(--blue); margin:0 auto 8px; border-radius:3px;"></div>
                  <strong>线段 ${LABELS[i]}</strong>
                </div>
              `).join("")}
            </div>
          </div>
          <div style="text-align:center; margin-top:14px;">
            <span style="font-size:0.88rem; margin-right:10px;">轮到你（6号）公开报出与标准线段等长的一项：</span>
            ${LABELS.map((lb, i) => `<button class="lab-btn" data-pick="${i}" style="margin:0 4px;">我选 ${lb}</button>`).join("")}
          </div>
        </div>
      `;
      t0 = performance.now();
      container.querySelectorAll("[data-pick]").forEach((b) => {
        b.onclick = () => {
          const pick = Number(b.getAttribute("data-pick"));
          const rt = Math.round(performance.now() - t0);
          log.push({ critical: r.critical, conformed: r.critical && pick === r.peersPick, correct: pick === r.correct, rt });
          rIdx++;
          renderRound();
        };
      });
    }

    function renderSummary() {
      if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-09");
      const normRT = log.filter((x) => !x.critical).reduce((s, x) => s + x.rt, 0) / 2;
      const crit = log.filter((x) => x.critical);
      const critRT = crit.reduce((s, x) => s + x.rt, 0) / crit.length;
      const conformCount = crit.filter((x) => x.conformed).length;

      container.innerHTML = `
        <div>
          <h4 style="margin:0 0 12px; color:var(--gold);">👥 阿希从众实验复盘：你的独立判断与冲突反应时</h4>
          <div class="stats-strip" style="margin-bottom:14px;">
            <div class="stat-card"><div class="stat-num">${3 - conformCount} / 3</div><div class="stat-label">关键冲突轮坚持真理</div></div>
            <div class="stat-card"><div class="stat-num">${Math.round(normRT)} ms</div><div class="stat-label">群体一致正确时反应时</div></div>
            <div class="stat-card"><div class="stat-num" style="color:var(--purple);">${Math.round(critRT)} ms</div><div class="stat-label">群体指鹿为马时你的反应时</div></div>
          </div>
          <div class="takeaway-banner">
            <strong>社会神经科学揭秘</strong>：即使你坚持选了正确答案，也可以看看当 5 个同伴一致指鹿为马时，你的反应时是否出现了微小的核对与迟疑！在阿希 1951 年真实面对面剧场中，37% 的回答选择了顺从错误多数（75% 的人至少顺从过一次）；但阿希同时发现了一个充满希望的解药：<strong>只要现场有哪怕 1 位同伴率先说出真话打破“全体一致”，从众率会立刻从 37% 暴跌至 5%！</strong>永远不要低估你作为那个“唯一说真话的人”的破冰力量。
          </div>
          <button class="lab-btn" id="asch-retry">🔄 重新体验</button>
        </div>
      `;
      container.querySelector("#asch-retry").onclick = () => { rIdx = 0; log = []; renderRound(); };
    }

    renderRound();
  }

  /* ==================== LAB-10: 艾宾浩斯 vs 间隔与提取效应模拟器 ==================== */
  function mountSpacing(container) {
    let reviews = 3;
    let retrievalStrength = 1.0; // 1.0 = 纯重读划重点, 2.2 = 闭卷主动测试+费曼复述

    container.innerHTML = `
      <div>
        <div class="slider-row">
          <span><strong>30天内复习总次数</strong> (相同总耗时投入)</span>
          <input type="range" id="sp-rev" min="1" max="5" step="1" value="${reviews}" />
          <strong id="sp-rev-val">${reviews} 次</strong>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
          <button class="chip-btn" data-mode="reread">📖 方式A：被动反复重读/划荧光笔（低提取难度）</button>
          <button class="chip-btn active" data-mode="test">⚡ 方式B：闭卷主动提取测试 / 闪卡费曼自述（必要难度）</button>
        </div>
        <canvas id="sp-canvas" width="760" height="255" style="width:100%; height:auto; border-radius:10px; border:1px solid var(--border);"></canvas>
        <div class="stats-strip" id="sp-stats"></div>
      </div>
    `;

    const canvas = container.querySelector("#sp-canvas");
    const ctx = canvas.getContext("2d");
    const revInput = container.querySelector("#sp-rev");
    const revVal = container.querySelector("#sp-rev-val");
    const statsEl = container.querySelector("#sp-stats");
    retrievalStrength = 2.2;

    function draw() {
      const C = getThemeColors();
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      const padL = 48, padR = 24, padT = 24, padB = 34;
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const days = 30;

      // 网格
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      [0.2, 0.5, 0.8, 1.0].forEach((p) => {
        const y = padT + plotH * (1 - p);
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
        ctx.fillStyle = C.muted; ctx.font = "11px sans-serif";
        ctx.fillText(Math.round(p * 100) + "%", 10, y + 4);
      });

      // 曲线1：零复习艾宾浩斯裸衰减
      // 曲线2：考前/首日集中填鸭复习 (Massed Practice)
      // 曲线3：黄金间隔 + 当前提取模式 (Spaced + Retrieval)
      const scheduleDays = [1, 3, 7, 15, 24].slice(0, reviews);

      function calcCurve(type) {
        const pts = [];
        let stability = 1.6;
        let lastDay = 0;
        if (type === "massed") stability = 1.6 + reviews * 0.45; // 集中连看5遍边际增益极低

        for (let d = 0; d <= days; d += 0.25) {
          if (type === "spaced") {
            for (const sd of scheduleDays) {
              if (Math.abs(d - sd) < 0.13 && d > lastDay + 0.2) {
                lastDay = sd;
                stability = stability * (1.45 + 0.38 * retrievalStrength);
              }
            }
          }
          const dt = d - lastDay;
          const retention = Math.exp(-dt / stability);
          pts.push({ d, r: retention });
        }
        return pts;
      }

      const bare = calcCurve("bare");
      const massed = calcCurve("massed");
      const spaced = calcCurve("spaced");

      function strokePts(pts, color, dash) {
        ctx.beginPath();
        ctx.setLineDash(dash || []);
        pts.forEach((p, i) => {
          const x = padL + (p.d / days) * plotW;
          const y = padT + plotH * (1 - p.r);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      strokePts(bare, C.rose, [4, 4]);
      strokePts(massed, C.blue, []);
      strokePts(spaced, C.emerald, []);

      ctx.font = "12px sans-serif";
      ctx.fillStyle = C.rose; ctx.fillText("-- 无复习裸忘曲线", padL + 8, H - 10);
      ctx.fillStyle = C.blue; ctx.fillText("— 首日集中填鸭连刷", padL + 160, H - 10);
      ctx.fillStyle = C.emerald; ctx.fillText(`— 间隔复习(${scheduleDays.map((x) => "D" + x).join("/")}) + ${retrievalStrength > 1.5 ? "主动提取测试" : "被动重读"}`, padL + 315, H - 10);

      const d30Bare = Math.round(bare[bare.length - 1].r * 100);
      const d30Massed = Math.round(massed[massed.length - 1].r * 100);
      const d30Spaced = Math.round(spaced[spaced.length - 1].r * 100);

      statsEl.innerHTML = `
        <div class="stat-card"><div class="stat-num" style="color:var(--rose);">${d30Bare}%</div><div class="stat-label">30天后 · 零复习残存率</div></div>
        <div class="stat-card"><div class="stat-num" style="color:var(--blue);">${d30Massed}%</div><div class="stat-label">30天后 · 集中填鸭${reviews}次留存率</div></div>
        <div class="stat-card"><div class="stat-num" style="color:var(--emerald);">${d30Spaced}%</div><div class="stat-label">30天后 · 间隔+${retrievalStrength > 1.5 ? "闭卷测试" : "被动重读"}留存率</div></div>
      `;
    }

    revInput.oninput = () => {
      reviews = Number(revInput.value);
      revVal.textContent = reviews + " 次";
      if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-10");
      draw();
    };
    container.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.onclick = () => {
        container.querySelectorAll("[data-mode]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        retrievalStrength = btn.getAttribute("data-mode") === "test" ? 2.2 : 1.1;
        if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-10");
        draw();
      };
    });

    draw();
  }

  /* ==================== LAB-11: p-hacking 与统计检验力模拟器 ==================== */
  function mountPHacking(container) {
    let nPerGroup = 25;
    let trueD = 0.0;
    let dropOutliers = false;
    let pickBestOf4 = false;
    let peekAndAdd = false;

    function randn() {
      let u = 0, v = 0;
      while (u === 0) u = Math.random();
      while (v === 0) v = Math.random();
      return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    }

    function tTest(a, b) {
      const n1 = a.length, n2 = b.length;
      const m1 = a.reduce((s, x) => s + x, 0) / n1;
      const m2 = b.reduce((s, x) => s + x, 0) / n2;
      const v1 = a.reduce((s, x) => s + (x - m1) ** 2, 0) / (n1 - 1);
      const v2 = b.reduce((s, x) => s + (x - m2) ** 2, 0) / (n2 - 1);
      const se = Math.sqrt(v1 / n1 + v2 / n2);
      const t = se > 0 ? Math.abs(m1 - m2) / se : 0;
      // 正态近似双尾 p 值（自由度较大时精度足够教学演示）
      const x = t;
      const k = 1 / (1 + 0.2316419 * x);
      const p1 = 0.3989423 * Math.exp((-x * x) / 2) * k * (0.3193815 + k * (-0.3565638 + k * (1.781478 + k * (-1.821256 + k * 1.330274))));
      return { t, p: Math.min(1, Math.max(0.0001, 2 * p1)), diff: m1 - m2 };
    }

    function runOneTrial() {
      const vars = pickBestOf4 ? 4 : 1;
      let bestP = 1;
      let bestDiff = 0;
      for (let v = 0; v < vars; v++) {
        let g1 = Array.from({ length: nPerGroup }, () => randn() + trueD);
        let g2 = Array.from({ length: nPerGroup }, () => randn());
        if (dropOutliers) {
          g1 = g1.filter((x) => Math.abs(x - trueD) < 1.8);
          g2 = g2.filter((x) => Math.abs(x) < 1.8);
          if (g1.length < 5 || g2.length < 5) continue;
        }
        let res = tTest(g1, g2);
        if (peekAndAdd && res.p >= 0.05 && res.p < 0.22) {
          g1 = g1.concat(Array.from({ length: 12 }, () => randn() + trueD));
          g2 = g2.concat(Array.from({ length: 12 }, () => randn()));
          res = tTest(g1, g2);
        }
        if (res.p < bestP) { bestP = res.p; bestDiff = res.diff; }
      }
      return { p: bestP, diff: bestDiff };
    }

    container.innerHTML = `
      <div>
        <div class="slider-row">
          <span><strong>真实效应量 d</strong> (0 = 纯噪音零效应)</span>
          <input type="range" id="ph-d" min="0" max="0.8" step="0.1" value="${trueD}" />
          <strong id="ph-d-val">0.0</strong>
        </div>
        <div class="slider-row">
          <span><strong>每组样本量 n</strong> (小样本更容易乱跳)</span>
          <input type="range" id="ph-n" min="12" max="120" step="4" value="${nPerGroup}" />
          <strong id="ph-n-val">${nPerGroup} 人</strong>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin:12px 0;">
          <button class="chip-btn" id="ph-opt-out">✂️ 自由度1：事后剔除“奇怪的异常值”</button>
          <button class="chip-btn" id="ph-opt-4">🎯 自由度2：同时测4个指标，只挑最显著的发表</button>
          <button class="chip-btn" id="ph-opt-peek">👀 自由度3：p=0.08“快显著了”，再补测12人</button>
        </div>
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-bottom:14px;">
          <button class="lab-btn solid" id="ph-run-200">🧪 模拟发表 200 次独立实验</button>
          <span style="font-size:0.84rem; color:var(--muted);">看看在你的设定下，有多少篇“纯随机垃圾假设”能成功拿到 p &lt; 0.05 登顶期刊！</span>
        </div>
        <canvas id="ph-canvas" width="760" height="220" style="width:100%; height:auto; border-radius:10px; border:1px solid var(--border);"></canvas>
        <div class="stats-strip" id="ph-stats"></div>
      </div>
    `;

    const canvas = container.querySelector("#ph-canvas");
    const ctx = canvas.getContext("2d");
    const statsEl = container.querySelector("#ph-stats");

    function simulateAndDraw() {
      const C = getThemeColors();
      const runs = 200;
      const pVals = [];
      for (let i = 0; i < runs; i++) pVals.push(runOneTrial().p);
      const sigCount = pVals.filter((p) => p < 0.05).length;
      const sigRate = ((sigCount / runs) * 100).toFixed(1);

      // 绘制 p 值分布直方图 (20个柱子: 0..1 每格 0.05)
      const bins = new Array(20).fill(0);
      pVals.forEach((p) => {
        const idx = Math.min(19, Math.floor(p * 20));
        bins[idx]++;
      });
      const maxBin = Math.max(10, ...bins);

      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      const padL = 44, padR = 24, padT = 26, padB = 34;
      const pw = W - padL - padR, ph = H - padT - padB;
      const bw = pw / 20;

      bins.forEach((cnt, i) => {
        const bh = (cnt / maxBin) * ph;
        const x = padL + i * bw + 2;
        const y = padT + ph - bh;
        ctx.fillStyle = i === 0 ? C.rose : C.blue;
        ctx.fillRect(x, y, bw - 4, bh);
        if (i === 0 || i === 1 || i === 19) {
          ctx.fillStyle = C.muted;
          ctx.font = "11px sans-serif";
          ctx.fillText((i * 0.05).toFixed(2), x, H - 10);
        }
      });

      ctx.fillStyle = C.rose;
      ctx.font = "12px sans-serif";
      ctx.fillText(`← 红色柱子：p < 0.05（可发表的“显著结果”：${sigCount}/200 = ${sigRate}%）`, padL + 4, padT - 8);

      if (window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) window.PSYCHE_APP.markLabDone("LAB-11");

      statsEl.innerHTML = `
        <div class="stat-card"><div class="stat-num" style="color:${trueD === 0 && sigCount > 15 ? "var(--rose)" : "var(--gold)"};">${sigRate}%</div><div class="stat-label">${trueD === 0 ? "假阳性“伪发现”率（理论应 ≤5%）" : "统计检验力 Power (真效应检出率)"}</div></div>
        <div class="stat-card"><div class="stat-num">${sigCount} / 200</div><div class="stat-label">获得 p &lt; 0.05 显著通行证的实验数</div></div>
        <div class="stat-card"><div class="stat-num">${nPerGroup * 2} 人</div><div class="stat-label">单次实验总样本量</div></div>
      `;
    }

    container.querySelector("#ph-d").oninput = (e) => {
      trueD = Number(e.target.value);
      container.querySelector("#ph-d-val").textContent = trueD.toFixed(1);
      simulateAndDraw();
    };
    container.querySelector("#ph-n").oninput = (e) => {
      nPerGroup = Number(e.target.value);
      container.querySelector("#ph-n-val").textContent = nPerGroup + " 人";
      simulateAndDraw();
    };
    container.querySelector("#ph-opt-out").onclick = (e) => {
      dropOutliers = !dropOutliers;
      e.currentTarget.classList.toggle("active", dropOutliers);
      simulateAndDraw();
    };
    container.querySelector("#ph-opt-4").onclick = (e) => {
      pickBestOf4 = !pickBestOf4;
      e.currentTarget.classList.toggle("active", pickBestOf4);
      simulateAndDraw();
    };
    container.querySelector("#ph-opt-peek").onclick = (e) => {
      peekAndAdd = !peekAndAdd;
      e.currentTarget.classList.toggle("active", peekAndAdd);
      simulateAndDraw();
    };
    container.querySelector("#ph-run-200").onclick = simulateAndDraw;

    simulateAndDraw();
  }

  /* ==================== LAB-12: 心理咨询师第一反应训练舱 ==================== */
  function mountCounselorSim(container) {
    const SCENARIOS = [
      {
        client: "（低头搓着纸巾，声音哽咽）“我明明每天都在努力加班，可是领导还是当众批评我没灵气。我觉得自己真是太笨了，干脆辞职算了，反正去哪儿都一样失败……”",
        options: [
          { text: "A. “你千万别这么想！你已经很努力了，那个领导自己也有问题，别因为一句批评就辞职，现在大环境不好。”", score: 1, tag: "盲目安慰 + 给建议", feedback: "这是日常朋友聊天最常见的安慰，但在咨询里会立即关闭对方的情绪表达——你替TA下了结论，却没有接住TA此刻的羞耻与无力感。" },
          { text: "B. “你被领导批评之后，心里是不是觉得很委屈、很挫败，甚至开始怀疑自己的全部价值了？”", score: 4, tag: "高精度情感反映 + 核心信念触达", feedback: "满分回应！准确命名了当下的两层情绪（委屈/挫败）与核心认知滑坡（由一件事否定全部自我价值），让来访者感到真正被看见，才会愿意继续探索。" },
          { text: "C. “那你领导具体批评了你哪几点？你有没有把汇报逻辑再优化一下？”", score: 1, tag: "过早进入技术审讯/问题解决", feedback: "来访者此刻淹没在强烈的情绪洪流中，前额叶认知功能暂时下线。此时追问客观细节或教方法，只会让对方觉得“连你也不理解我有多难受”。" },
          { text: "D. “嗯，所以你觉得自己太笨了，想辞职。”", score: 2, tag: "机械复读（初级鹦鹉学舌）", feedback: "虽然没有说教，但只是字面重复了对方的话，没有提炼出情绪颗粒度与深层痛点，共情深度停留在表层。" }
        ]
      },
      {
        client: "（双手抱胸靠在椅背上，语带讽刺）“我其实不太相信心理咨询，每周花钱坐在这儿聊 50 分钟能有什么用？我妈非逼我来的，说我有病。”",
        options: [
          { text: "A. “心理咨询是有科学循证依据的，你要相信专业，至少先配合试三次看看效果。”", score: 1, tag: "权威说教 + 防御性辩护", feedback: "被来访者的阻抗刺痛后进入自我辩护，这会瞬间把咨询室变成“又一个逼迫TA听话的战场”，加重对抗。" },
          { text: "B. “你妈妈为什么说你有病？你们平时关系很紧张吗？”", score: 2, tag: "跳过当下关系，直接追问背景", feedback: "虽然切到了家庭议题，但忽略了此时此地（Here-and-Now）来访者“被强迫坐在这里”的不自主感。" },
          { text: "C. “听起来你并不太情愿今天坐在这里，被别人贴上‘有问题’的标签押着来聊，换作谁心里都会觉得很别扭甚至有点火大。今天这 50 分钟你可以自己决定聊什么，甚至不聊什么。”", score: 4, tag: "接纳阻抗 + 归还主体控制权", feedback: "极佳！既精准共情了被强迫的愤怒与屈辱，又通过把“决定权”还给来访者，瞬间建立起了区别于原生家庭的全新安全边界！" },
          { text: "D. “既然你不想来，那我们今天就提前结束吧。”", score: 1, tag: "被反移情推开/遗弃反应", feedback: "把来访者的保护性防御当成了字面逐客令，错失了建立治疗联盟的黄金窗口。" }
        ]
      },
      {
        client: "（语速很快，焦急地）“我老公昨晚又晚归了，他肯定不爱我了，我的婚姻要完了！老师你快告诉我，我到底该不该查他手机、跟他摊牌？”",
        options: [
          { text: "A. “我建议你先别查手机，查手机会破坏信任，不如冷静两天找个机会好好沟通。”", score: 1, tag: "越界替来访者做人生决定", feedback: "咨询师一旦给出具体行动指令（查还是不查），无论结果好坏，都会剥夺来访者面对自身焦虑与自主选择的能力。" },
          { text: "B. “昨晚他晚归让你瞬间感到非常恐慌，似乎一下子触动了‘我要被抛弃、一切都要崩塌’的害怕，让你急切地想抓住一个确定答案。”", score: 4, tag: "聚焦当下恐慌 + 照见灾难化跳跃", feedback: "非常专业！先稳住情绪风暴，同时温柔地帮对方看见“晚归”与“不爱我/婚姻完了”之间的巨大情绪跳跃，为后续认知与依恋探索腾出空间。" },
          { text: "C. “他以前也经常这样吗？还是只是昨晚有事？”", score: 2, tag: "中性信息收集（偏理智化）", feedback: "比直接给建议好，但还没先回应来访者此刻濒临失控的恐慌感。" },
          { text: "D. “我觉得你这是典型的灾难化思维，在心理学里叫认知扭曲。”", score: 1, tag: "生硬丢学术标签", feedback: "在情绪高唤醒时直接给对方扣心理学名词帽子，会让来访者感到被居高临下地审视。" }
        ]
      }
    ];

    let sIdx = 0;
    let totalScore = 0;
    let picked = null;

    function render() {
      const sc = SCENARIOS[sIdx];
      container.innerHTML = `
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <span class="badge purple">模拟会谈 ${sIdx + 1} / ${SCENARIOS.length}</span>
            <span class="badge gold">当前共情总分：${totalScore} / ${SCENARIOS.length * 4}</span>
          </div>
          <div class="monologue-quote" style="margin-top:6px;">
            <div style="font-size:0.76rem; color:var(--teal); font-weight:700; margin-bottom:4px;">👤 来访者开场白：</div>
            ${escapeHtml(sc.client)}
          </div>
          <div style="font-size:0.86rem; color:var(--muted); margin-bottom:10px;">作为咨询师，你会给出哪一句“第一反应”？</div>
          <div>
            ${sc.options.map((op, i) => {
              let cls = "quiz-option";
              if (picked !== null) {
                if (op.score === 4) cls += " correct";
                else if (i === picked) cls += " wrong";
              }
              return `<button class="${cls}" data-op="${i}">${escapeHtml(op.text)}</button>`;
            }).join("")}
          </div>
          ${picked !== null ? `
            <div class="takeaway-banner" style="margin-top:12px;">
              <strong>🎓 督导点评（本句得分 ${sc.options[picked].score}/4 · ${escapeHtml(sc.options[picked].tag)}）</strong>：<br/>
              ${escapeHtml(sc.options[picked].feedback)}
            </div>
            <div style="margin-top:12px; text-align:right;">
              <button class="lab-btn solid" id="cs-next">${sIdx < SCENARIOS.length - 1 ? "下一位来访者 →" : "🔄 重新开始练习"}</button>
            </div>
          ` : ""}
        </div>
      `;

      container.querySelectorAll("[data-op]").forEach((btn) => {
        btn.onclick = () => {
          if (picked !== null) return;
          picked = Number(btn.getAttribute("data-op"));
          totalScore += sc.options[picked].score;
          if (sIdx === SCENARIOS.length - 1 && window.PSYCHE_APP && window.PSYCHE_APP.markLabDone) {
            window.PSYCHE_APP.markLabDone("LAB-12");
          }
          render();
        };
      });

      const nxt = container.querySelector("#cs-next");
      if (nxt) {
        nxt.onclick = () => {
          if (sIdx < SCENARIOS.length - 1) { sIdx++; picked = null; }
          else { sIdx = 0; totalScore = 0; picked = null; }
          render();
        };
      }
    }

    function escapeHtml(str) {
      return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    render();
  }

  const MOUNTERS = {
    "LAB-01": mountStroop,
    "LAB-02": mountDRM,
    "LAB-03": mountWorkingMemory,
    "LAB-04": mountBarnum,
    "LAB-05": mountKahneman,
    "LAB-06": mountSDT,
    "LAB-07": mountSkinner,
    "LAB-08": mountChangeBlindness,
    "LAB-09": mountAsch,
    "LAB-10": mountSpacing,
    "LAB-11": mountPHacking,
    "LAB-12": mountCounselorSim
  };

  let activeCleanup = null;

  function renderLabInto(labId, container) {
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }
    const fn = MOUNTERS[labId] || mountStroop;
    activeCleanup = fn(container) || null;
  }

  return {
    list: LAB_LIST,
    renderLabInto
  };
})();

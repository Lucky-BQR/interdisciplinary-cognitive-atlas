/* =========================================================================
   心智奥德赛 · Psyche Odyssey — 七大交互空间与活态学习闭环主引擎
   支持：纯本地 localStorage 状态持久化 · SM-2 间隔重复算法 · Canvas 可视化
   支持：纯前端零依赖 ZIP (CRC32) 导出 Obsidian 双链库 · Anki TSV · Markdown 报告
   ========================================================================= */

window.PSYCHE_APP = (function () {
  const STORAGE_KEY = "psyche_odyssey_state_v1";

  const LAYER_META = {
    1: { label: "1-基石假设", badge: "blue" },
    2: { label: "2-核心机制", badge: "teal" },
    3: { label: "3-研究与干预", badge: "purple" },
    4: { label: "4-模型与悖论", badge: "gold" }
  };

  const MASTERY_META = {
    0: { label: "未点亮", badge: "" },
    1: { label: "初识", badge: "blue" },
    2: { label: "理解", badge: "teal" },
    3: { label: "熟练", badge: "purple" },
    4: { label: "内化精通", badge: "gold" }
  };

  let state = loadState();
  let ui = {
    currentView: "overview",
    selectedSchoolId: "SCH-03",
    selectedTrack: "all",
    currentModuleId: "M01",
    quizAnswers: {},
    currentLabId: "LAB-01",
    roundtableTab: "cases", // cases | cross
    currentCaseId: "RC-01",
    currentLensId: "psychoanalysis",
    compareAllLenses: false,
    currentCrossId: "CD-01",
    effectsTab: "effects", // effects | studies
    effectCategory: "全部",
    effectQuery: "",
    flippedEffects: new Set(),
    studyTheme: "全部",
    studyAuditFilter: "全部",
    selfcareTab: "scales", // scales | emotions | cbt
    currentScaleId: "SCALE-OCEAN",
    scaleResponses: {},
    emotionFamily: "全部",
    selectedEmotionId: "EM-01",
    libraryTab: "concepts", // concepts | flashcards | books | export
    conceptModFilter: "全部",
    conceptLayerFilter: "全部",
    conceptMasteryFilter: "全部",
    conceptQuery: "",
    bookTierFilter: "全部",
    flashcardRevealed: false,
    currentFlashcardId: null
  };

  function defaultState() {
    return {
      mastery: {},        // { conceptId: 0..4 }
      notes: {},          // { conceptId: "个人费曼笔记" }
      sm2: {},            // { conceptId: { interval, ease, reps, due } }
      completedMods: {},  // { moduleId: true }
      completedLabs: {},  // { labId: true }
      collectedEffects: {}, // { effectId: true }
      scaleHistory: [],   // [{ scaleId, title, date, summary }]
      cbtLogs: []         // [{ id, date, event, emotionBefore, autoThought, distortions, balancedThought, emotionAfter }]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return Object.assign(defaultState(), JSON.parse(raw));
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById("psyche-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "psyche-toast";
      el.className = "psyche-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getD() {
    return window.PSYCHE_DATA || {};
  }

  /* ==================== 轻量行内公式与 Markdown 加粗渲染（零依赖） ==================== */
  const TEX_MAP = {
    "\\alpha": "α", "\\beta": "β", "\\gamma": "γ", "\\delta": "δ", "\\Delta": "Δ",
    "\\theta": "θ", "\\lambda": "λ", "\\mu": "μ", "\\sigma": "σ", "\\Sigma": "Σ",
    "\\rho": "ρ", "\\chi": "χ", "\\eta": "η", "\\epsilon": "ε", "\\varepsilon": "ε", "\\pi": "π", "\\omega": "ω",
    "\\pm": "±", "\\times": "×", "\\cdot": "·", "\\div": "÷",
    "\\leq": "≤", "\\le": "≤", "\\geq": "≥", "\\ge": "≥", "\\neq": "≠", "\\approx": "≈",
    "\\rightarrow": "→", "\\to": "→", "\\leftarrow": "←", "\\Rightarrow": "⇒", "\\infty": "∞",
    "\\sum": "∑", "\\sqrt": "√", "\\propto": "∝", "\\in": "∈", "\\%": "%", "\\,": " ", "\\;": " ", "\\ ": " "
  };

  function texToText(tex) {
    let s = tex;
    Object.keys(TEX_MAP).sort((a, b) => b.length - a.length).forEach((k) => {
      s = s.split(k).join(TEX_MAP[k]);
    });
    s = s.replace(/\\(?:text|mathrm|mathbf|mathit|operatorname)\{([^}]*)\}/g, "$1");
    s = s.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)");
    s = s.replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>").replace(/\^([A-Za-z0-9′'+\-])/g, "<sup>$1</sup>");
    s = s.replace(/_\{([^}]*)\}/g, "<sub>$1</sub>").replace(/_([A-Za-z0-9])/g, "<sub>$1</sub>");
    s = s.replace(/'/g, "′").replace(/[{}]/g, "").replace(/\\/g, "");
    return s;
  }

  function enhanceText(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentNode;
        if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT|CODE)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
        return /\$[^$]+\$|\*\*[^*]+\*\*/.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    const targets = [];
    while (walker.nextNode()) targets.push(walker.currentNode);
    targets.forEach((node) => {
      const safe = escapeHtml(node.nodeValue)
        .replace(/\$([^$]+)\$/g, (m, tex) => `<span class="math-inline">${texToText(tex)}</span>`)
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      const span = document.createElement("span");
      span.innerHTML = safe;
      node.parentNode.replaceChild(span, node);
    });
  }

  /* ==================== 视图路由切换 ==================== */
  function switchView(viewName) {
    ui.currentView = viewName;
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-view") === viewName);
    });
    document.querySelectorAll(".view-pane").forEach((pane) => {
      pane.classList.toggle("active", pane.id === "view-" + viewName);
    });
    renderActiveView();
    window.scrollTo(0, 0);
  }

  function renderActiveView() {
    switch (ui.currentView) {
      case "overview": renderOverview(); break;
      case "curriculum": renderCurriculum(); break;
      case "labs": renderLabs(); break;
      case "roundtable": renderRoundtable(); break;
      case "effects": renderEffectsAndStudies(); break;
      case "selfcare": renderSelfcare(); break;
      case "library": renderLibrary(); break;
    }
    const activePane = document.getElementById("view-" + ui.currentView);
    if (activePane) enhanceText(activePane);
  }

  // 各视图渲染后统一执行公式/加粗增强（通过 MutationObserver 自动捕获所有重绘）
  function installEnhancer() {
    const targets = Array.from(document.querySelectorAll(".view-pane")).concat([
      document.getElementById("concept-drawer-content"),
      document.getElementById("global-search-results")
    ]);
    let scheduled = false;
    const run = () => {
      scheduled = false;
      obs.disconnect();
      targets.forEach((t) => enhanceText(t));
      targets.forEach((t) => t && obs.observe(t, { childList: true, subtree: true }));
    };
    const obs = new MutationObserver(() => {
      if (!scheduled) { scheduled = true; requestAnimationFrame(run); }
    });
    run();
  }

  function syncHeaderHeight() {
    const h = document.querySelector(".top-header");
    if (h) document.documentElement.style.setProperty("--header-h", h.offsetHeight + "px");
  }

  /* ==================== 空间 1：寻路大厅 & 流派师承星图 ==================== */
  function renderOverview() {
    const D = getD();
    const stages = D.stages || [];
    const modules = D.modules || [];
    const concepts = D.concepts || [];
    const effects = D.effects || [];
    const studies = D.classicStudies || [];
    const cases = D.roundtableCases || [];
    const schools = D.schools || [];
    const thinkers = D.thinkers || [];

    const litConcepts = Object.values(state.mastery).filter((v) => v > 0).length;
    const doneMods = Object.keys(state.completedMods).length;
    const doneLabs = Object.keys(state.completedLabs).length;
    const seenEffects = Object.keys(state.collectedEffects).length;

    const TRACKS = {
      all: { label: "🌟 全景完整通关路线 (M01→M15)", mods: modules.map((m) => m.id), desc: "从科学证伪思维出发，历经脑与认知、毕生发展、社会博弈、精神分析、现代疗愈到病理鉴别与垂直应用。" },
      critical: { label: "🛡️ 科学防忽悠与理性决策特训", mods: ["M01", "M02", "M06", "M09", "M10", "M15"], desc: "专攻可证伪性、巴纳姆揭秘、统计直觉、卡尼曼启发式偏差、西奥迪尼反操纵与设计暗黑模式识别。" },
      brain_learn: { label: "⚡ 脑科学、高效记忆与元认知外挂", mods: ["M03", "M04", "M05", "M06"], desc: "打通多巴胺奖赏预测误差、预测编码大脑、工作记忆组块化、间隔效应与提取练习。" },
      relation_heal: { label: "🌱 亲密关系、情绪觉察与助人实务", mods: ["M07", "M08", "M10", "M12", "M13", "M14"], desc: "从成人依恋、大五人格、CBT 破局、情绪颗粒度到精神病理鉴别与高精度共情对话技术。" },
      depth_psycho: { label: "🛋️ 精神分析五代深潜 × 脑与唯识跨界", mods: ["M03", "M04", "M11", "M12"], desc: "专为深度思考者定制：贯通弗洛伊德、荣格、温尼科特客体关系、科胡特自体、拉康三界与弗里斯顿预测编码×唯识对话。" }
    };

    const activeTrack = TRACKS[ui.selectedTrack] || TRACKS.all;
    const el = document.getElementById("view-overview");

    el.innerHTML = `
      <div class="hero-banner">
        <div class="hero-eyebrow">✦ 融合你的 ima 17+ 座心理学知识库馆藏 · 科学实证 × 亲历实验 × 流派思辨</div>
        <h1 class="hero-title">心智奥德赛 · 心理学全景自学与交互实验殿堂</h1>
        <p class="hero-desc">
          拒绝碎片化鸡汤，也告别枯燥死板的教材堆砌。在这里，你可以循着<strong>七阶 ${modules.length} 门详实讲义</strong>建立学院派硬核骨架，在<strong>${window.PSYCHE_LABS.list.length} 大纯前端心理实验舱</strong>里实测自己的毫秒级反应时，在<strong>六大流派圆桌剧场</strong>里同屏看弗洛伊德、温尼科特、拉康、贝克与脑科学家会诊同一场人生困境。
        </p>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="lab-btn solid" id="ov-go-m01">🚀 开始第一课：像心理学家一样思考</button>
          <button class="lab-btn" id="ov-go-lab">🎛️ 先进实验舱玩 30 秒脑测试</button>
          <button class="lab-btn" id="ov-go-rt">🎭 进入六大流派同案会诊剧场</button>
        </div>
        <div class="stats-strip">
          <div class="stat-card"><div class="stat-num">${doneMods} / ${modules.length}</div><div class="stat-label">六阶核心模块通关</div></div>
          <div class="stat-card"><div class="stat-num">${litConcepts} / ${concepts.length}</div><div class="stat-label">四层心理学元概念点亮</div></div>
          <div class="stat-card"><div class="stat-num">${doneLabs} / ${window.PSYCHE_LABS.list.length}</div><div class="stat-label">亲历交互心理实验徽章</div></div>
          <div class="stat-card"><div class="stat-num">${seenEffects} / ${effects.length}</div><div class="stat-label">趣味心理效应卡牌解锁</div></div>
          <div class="stat-card"><div class="stat-num">${studies.length} 项</div><div class="stat-label">改变心理学的经典研究(带复现审计)</div></div>
          <div class="stat-card"><div class="stat-num">${cases.length} × 6</div><div class="stat-label">现实困境 × 六大流派圆桌会诊</div></div>
        </div>
      </div>

      <!-- 个性化自学起点导航器 -->
      <div class="section-head">
        <div>
          <h2 class="section-title">🧭 选择你的个性化自学航线（七阶 ${modules.length} 模块全景地图）</h2>
          <p class="section-sub">${escapeHtml(activeTrack.desc)}</p>
        </div>
      </div>
      <div class="filter-bar">
        ${Object.entries(TRACKS).map(([k, v]) => `
          <button class="chip-btn ${ui.selectedTrack === k ? "active" : ""}" data-track="${k}">${v.label}</button>
        `).join("")}
      </div>

      <div class="stage-roadmap-grid">
        ${stages.map((st) => {
          const stMods = modules.filter((m) => m.stageId === st.id);
          return `
            <div class="stage-card">
              <div class="stage-card-bar" style="background:${st.color || "var(--gold)"};"></div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="badge" style="color:${st.color}; border:1px solid ${st.color}; background:transparent;">${escapeHtml(st.code)}</span>
                <span style="font-size:1.3rem;">${st.icon || "📘"}</span>
              </div>
              <h3 style="margin:2px 0; font-family:var(--font-serif); font-size:1.12rem;">${escapeHtml(st.title)}</h3>
              <p style="margin:0; font-size:0.83rem; color:var(--muted);">${escapeHtml(st.summary)}</p>
              <div style="display:flex; flex-direction:column; gap:7px; margin-top:6px;">
                ${stMods.map((m) => {
                  const inTrack = activeTrack.mods.includes(m.id);
                  const isDone = !!state.completedMods[m.id];
                  return `
                    <button class="module-mini-btn" data-open-mod="${m.id}" style="${inTrack ? "border-color:var(--border-strong);" : "opacity:0.55;"}">
                      <span><strong>${m.code}</strong> · ${escapeHtml(m.title)}</span>
                      <span>${isDone ? "✅" : "→"}</span>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>
          `;
        }).join("")}
      </div>

      <!-- 百年心理学 10 大流派师承与反叛星图 -->
      <div class="section-head" style="margin-top:36px;">
        <div>
          <h2 class="section-title">🏛️ 百年心理学 10 大流派演进与师承星图 (1879–2026)</h2>
          <p class="section-sub">点击左侧星图中的任意流派节点，右侧同步展开其核心隐喻、历史贡献、局限性及代表心理学家轶事</p>
        </div>
      </div>

      <div class="school-graph-wrap">
        <div class="school-svg-box" id="school-svg-container"></div>
        <div class="card" id="school-detail-panel"></div>
      </div>
    `;

    el.querySelector("#ov-go-m01").onclick = () => { ui.currentModuleId = "M01"; switchView("curriculum"); };
    el.querySelector("#ov-go-lab").onclick = () => { switchView("labs"); };
    el.querySelector("#ov-go-rt").onclick = () => { switchView("roundtable"); };

    el.querySelectorAll("[data-track]").forEach((btn) => {
      btn.onclick = () => {
        ui.selectedTrack = btn.getAttribute("data-track");
        renderOverview();
      };
    });

    el.querySelectorAll("[data-open-mod]").forEach((btn) => {
      btn.onclick = () => {
        ui.currentModuleId = btn.getAttribute("data-open-mod");
        switchView("curriculum");
      };
    });

    renderSchoolGraph(schools, thinkers);
  }

  function renderSchoolGraph(schools, thinkers) {
    const svgBox = document.getElementById("school-svg-container");
    const detailBox = document.getElementById("school-detail-panel");
    if (!svgBox || !detailBox || !schools.length) return;

    // 为 10 大流派精心编排清晰的时间演化二维拓扑坐标 (viewBox 760 x 440)
    const POS = {
      "SCH-01": { x: 105, y: 215 },
      "SCH-02": { x: 265, y: 105 },
      "SCH-03": { x: 265, y: 315 },
      "SCH-04": { x: 430, y: 235 },
      "SCH-05": { x: 430, y: 325 },
      "SCH-06": { x: 430, y: 400 },
      "SCH-07": { x: 445, y: 145 },
      "SCH-08": { x: 455, y: 65 },
      "SCH-09": { x: 645, y: 120 },
      "SCH-10": { x: 645, y: 275 }
    };

    const byId = {};
    schools.forEach((s) => { byId[s.id] = s; });

    let edgesSvg = "";
    schools.forEach((s) => {
      const p2 = POS[s.id] || { x: 380, y: 220 };
      (s.parentIds || []).forEach((pid) => {
        const p1 = POS[pid];
        if (!p1) return;
        const isHi = s.id === ui.selectedSchoolId || pid === ui.selectedSchoolId;
        const mx = (p1.x + p2.x) / 2;
        edgesSvg += `<path d="M${p1.x},${p1.y} C${mx},${p1.y} ${mx},${p2.y} ${p2.x},${p2.y}" fill="none" stroke="${isHi ? "var(--gold)" : "var(--border)"}" stroke-width="${isHi ? 2.6 : 1.5}" stroke-dasharray="${isHi ? "" : "4 3"}" />`;
      });
    });

    const SHORT = {
      "SCH-01": "构造与机能主义", "SCH-02": "行为主义", "SCH-03": "古典精神分析", "SCH-04": "荣格与阿德勒",
      "SCH-05": "客体关系与自体", "SCH-06": "拉康结构派", "SCH-07": "人本与存在主义", "SCH-08": "认知革命与计算脑",
      "SCH-09": "社会·演化·积极", "SCH-10": "东方传统与第三代"
    };
    let nodesSvg = "";
    schools.forEach((s) => {
      const p = POS[s.id] || { x: 380, y: 220 };
      const selected = s.id === ui.selectedSchoolId;
      const shortName = SHORT[s.id] || s.name.slice(0, 8);
      nodesSvg += `
        <g class="school-node" data-sch="${s.id}" style="cursor:pointer;">
          ${selected ? `<circle cx="${p.x}" cy="${p.y}" r="27" fill="none" stroke="${s.color || "var(--gold)"}" stroke-width="2" opacity="0.55"/>` : ""}
          <circle cx="${p.x}" cy="${p.y}" r="${selected ? 20 : 16}" fill="var(--surface-2)" stroke="${s.color || "var(--gold)"}" stroke-width="${selected ? 3 : 2}"/>
          <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" fill="var(--text)" font-size="10" font-weight="700">${s.id.replace("SCH-", "")}</text>
          <text x="${p.x}" y="${p.y - 24}" text-anchor="middle" fill="${selected ? "var(--gold)" : "var(--text-2)"}" font-size="11.5" font-weight="${selected ? 700 : 500}">${escapeHtml(shortName)}</text>
        </g>
      `;
    });

    svgBox.innerHTML = `
      <svg viewBox="0 0 760 445" style="width:100%; height:100%; min-height:430px; display:block;">
        <text x="20" y="26" fill="var(--muted)" font-size="11">1879 实验室诞生 ──────────────► 20世纪流派裂变与认知革命 ──────────────► 当代脑科学与跨文化整全</text>
        ${edgesSvg}
        ${nodesSvg}
      </svg>
    `;

    svgBox.querySelectorAll("[data-sch]").forEach((g) => {
      g.onclick = () => {
        ui.selectedSchoolId = g.getAttribute("data-sch");
        renderSchoolGraph(schools, thinkers);
      };
    });

    const cur = byId[ui.selectedSchoolId] || schools[0];
    const relThinkers = thinkers.filter((t) => t.schoolId === cur.id);

    detailBox.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <span class="badge gold">${escapeHtml(cur.era)}</span>
        <span class="badge purple">${escapeHtml(cur.relationType || "流派演进")}</span>
      </div>
      <h3 style="font-family:var(--font-serif); margin:10px 0 4px; font-size:1.22rem;">${escapeHtml(cur.name)}</h3>
      <div style="font-size:0.8rem; color:var(--muted); margin-bottom:12px;">${escapeHtml(cur.en)}</div>
      <div class="takeaway-banner" style="margin-bottom:12px;">
        <strong>核心心智隐喻</strong>：${escapeHtml(cur.coreMetaphor)}
      </div>
      <p style="font-size:0.88rem; color:var(--text-2); margin:0 0 10px;"><strong>核心主张</strong>：${escapeHtml(cur.keyClaim)}</p>
      <p style="font-size:0.86rem; color:var(--text-2); margin:0 0 10px;"><strong>里程碑贡献</strong>：${escapeHtml(cur.contribution)}</p>
      <p style="font-size:0.86rem; color:var(--muted); margin:0 0 14px;"><strong>历史局限与超越</strong>：${escapeHtml(cur.limitation)}</p>
      <div style="border-top:1px solid var(--border); padding-top:12px;">
        <strong style="font-size:0.86rem;">👤 该流派轴心大师（点击查看生平与学界轶事）：</strong>
        <div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
          ${relThinkers.map((t) => `
            <details style="background:var(--surface-2); border:1px solid var(--border); border-radius:8px; padding:8px 12px; font-size:0.84rem;">
              <summary style="cursor:pointer; font-weight:600; color:var(--gold);">${escapeHtml(t.name)} <span style="color:var(--muted); font-weight:400;">(${escapeHtml(t.years)} · ${escapeHtml(t.title)})</span></summary>
              <p style="margin:8px 0 6px; color:var(--text-2);">${escapeHtml(t.bio)}</p>
              <p style="margin:0 0 6px; color:var(--teal);"><strong>🎭 学史轶事</strong>：${escapeHtml(t.anecdote)}</p>
              <em style="color:var(--muted);">“${escapeHtml(t.quote)}”</em>
            </details>
          `).join("")}
        </div>
      </div>
    `;
  }

  /* ==================== 空间 2：六阶 12 模块体系课程殿堂 ==================== */
  function renderCurriculum() {
    const D = getD();
    const stages = D.stages || [];
    const modules = D.modules || [];
    const concepts = D.concepts || [];
    const curMod = modules.find((m) => m.id === ui.currentModuleId) || modules[0];
    if (!curMod) return;

    const modConcepts = concepts.filter((c) => c.moduleId === curMod.id);
    const isModDone = !!state.completedMods[curMod.id];
    const el = document.getElementById("view-curriculum");

    el.innerHTML = `
      <div class="curriculum-layout">
        <aside class="module-sidebar">
          ${stages.map((st) => {
            const stMods = modules.filter((m) => m.stageId === st.id);
            return `
              <div class="sidebar-stage-label" style="color:${st.color};">${escapeHtml(st.code)} · ${escapeHtml(st.title)}</div>
              ${stMods.map((m) => `
                <button class="sidebar-mod-item ${m.id === curMod.id ? "active" : ""}" data-sel-mod="${m.id}">
                  <span>${m.icon || "📘"} <strong>${m.code}</strong> ${escapeHtml(m.title)}</span>
                  <span>${state.completedMods[m.id] ? "✅" : ""}</span>
                </button>
              `).join("")}
            `;
          }).join("")}
        </aside>

        <article class="lecture-reader">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap; margin-bottom:10px;">
            <div>
              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
                <span class="badge gold">${escapeHtml(curMod.code)} · 预计研学 ${escapeHtml(curMod.estimatedTime || "2.5 小时")}</span>
                <span class="badge purple">${escapeHtml(curMod.imaSource || "")}</span>
              </div>
              <h1 style="font-family:var(--font-serif); font-size:1.75rem; margin:0 0 4px;">${curMod.icon || ""} ${escapeHtml(curMod.title)}</h1>
              <div style="color:var(--muted); font-size:0.9rem;">${escapeHtml(curMod.enTitle)} — ${escapeHtml(curMod.subtitle)}</div>
            </div>
            <button class="pill-btn ${isModDone ? "primary" : ""}" id="btn-toggle-mod-done">
              ${isModDone ? "✅ 已标记通关（点击取消）" : "⭕ 标记本模块已完成"}
            </button>
          </div>

          <p style="background:var(--surface-2); padding:14px 18px; border-radius:10px; border:1px solid var(--border); color:var(--text-2); font-size:0.93rem; margin:16px 0 20px;">
            <strong>全景导读</strong>：${escapeHtml(curMod.overview)}
          </p>

          ${(curMod.linkedLabs && curMod.linkedLabs.length) ? `
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:22px; padding:12px 16px; border-radius:10px; background:var(--teal-soft); border:1px solid var(--teal);">
              <strong style="font-size:0.88rem; color:var(--teal);">🎛️ 本课配套亲历式微实验（强烈建议先玩实验再读原理）：</strong>
              ${curMod.linkedLabs.map((lid) => {
                const labObj = window.PSYCHE_LABS.list.find((x) => x.id === lid);
                return labObj ? `<button class="chip-btn active" data-jump-lab="${lid}">${labObj.icon} ${escapeHtml(labObj.title)} →</button>` : "";
              }).join("")}
            </div>
          ` : ""}

          <!-- 深度精读讲义章节 -->
          <h3 style="font-family:var(--font-serif); margin:24px 0 14px;">📖 深度机制精读讲义（共 ${(curMod.sections || []).length} 节）</h3>
          ${(curMod.sections || []).map((sec) => `
            <div class="lecture-section-card">
              <h3 class="lecture-section-title">${escapeHtml(sec.title)}</h3>
              <div class="takeaway-banner"><strong>✦ 核心洞察</strong>：${escapeHtml(sec.coreTakeaway)}</div>
              <div class="rich-prose">${sec.contentHtml}</div>
              ${sec.boundaryNote ? `<div class="boundary-box"><strong>🔬 科学边界与当代纠偏</strong>：${escapeHtml(sec.boundaryNote)}</div>` : ""}
            </div>
          `).join("")}

          <!-- 本模块挂载的四层元概念矩阵 -->
          <h3 style="font-family:var(--font-serif); margin:30px 0 10px;">🧬 本模块核心四层元概念锚点（${modConcepts.length} 词 · 点击词卡打开深度抽屉与费曼笔记）</h3>
          <div class="concepts-grid" style="margin-bottom:28px;">
            ${modConcepts.map((c) => renderConceptCardHtml(c)).join("")}
          </div>

          <!-- 苏格拉底情境闯关测验 -->
          <div class="card" style="background:var(--surface-2); margin-bottom:24px;">
            <h3 style="font-family:var(--font-serif); margin:0 0 6px;">🎯 苏格拉底情境思辨闯关（检验“测试效应”）</h3>
            <p style="font-size:0.84rem; color:var(--muted); margin:0 0 16px;">全部答对将自动为你点亮本模块通关徽章！</p>
            ${(curMod.quiz || []).map((q, qi) => {
              const key = curMod.id + "_" + qi;
              const picked = ui.quizAnswers[key];
              return `
                <div style="margin-bottom:18px; padding-bottom:14px; border-bottom:1px solid var(--border);">
                  <div style="font-weight:600; margin-bottom:10px; font-size:0.94rem;">Q${qi + 1}. ${escapeHtml(q.question)}</div>
                  ${(q.options || []).map((opt, oi) => {
                    let cls = "quiz-option";
                    if (picked !== undefined) {
                      if (oi === q.answer) cls += " correct";
                      else if (oi === picked) cls += " wrong";
                    }
                    return `<button class="${cls}" data-qkey="${key}" data-qidx="${qi}" data-oidx="${oi}">${escapeHtml(opt)}</button>`;
                  }).join("")}
                  ${picked !== undefined ? `
                    <div style="margin-top:8px; padding:10px 14px; border-radius:8px; background:var(--surface); font-size:0.86rem; color:var(--text-2);">
                      <strong>${picked === q.answer ? "✅ 回答精准！" : "💡 思辨解析："}</strong> ${escapeHtml(q.explanation)}
                    </div>
                  ` : ""}
                </div>
              `;
            }).join("")}
          </div>

          <!-- ima 联动 AI 高阶追问提示词 -->
          <div class="card">
            <h3 style="font-family:var(--font-serif); margin:0 0 8px;">🤖 复制去问你的 ima 心理学知识库（高阶深度追问模板）</h3>
            <p style="font-size:0.83rem; color:var(--muted); margin:0 0 12px;">点击任意问题即可一键复制，粘贴到你刚订阅了 17+ 知识库的 ima 对话框中进行跨书籍原典追问：</p>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${(curMod.aiPrompts || []).map((p) => `
                <button class="module-mini-btn" data-copy-prompt="${escapeHtml(p)}">
                  <span>💬 ${escapeHtml(p)}</span>
                  <span class="badge gold">点击复制</span>
                </button>
              `).join("")}
            </div>
          </div>

          <!-- 上一课 / 下一课 -->
          <div style="display:flex; justify-content:space-between; margin-top:24px; gap:12px;">
            ${(() => {
              const idx = modules.findIndex((m) => m.id === curMod.id);
              const prev = modules[idx - 1];
              const next = modules[idx + 1];
              return `
                <div>${prev ? `<button class="lab-btn" data-sel-mod="${prev.id}">← 上一模块：${prev.code} ${escapeHtml(prev.title)}</button>` : ""}</div>
                <div>${next ? `<button class="lab-btn solid" data-sel-mod="${next.id}">下一模块：${next.code} ${escapeHtml(next.title)} →</button>` : ""}</div>
              `;
            })()}
          </div>
        </article>
      </div>
    `;

    el.querySelectorAll("[data-sel-mod]").forEach((btn) => {
      btn.onclick = () => {
        ui.currentModuleId = btn.getAttribute("data-sel-mod");
        renderCurriculum();
        window.scrollTo(0, 0);
        const sb = el.querySelector(".module-sidebar");
        const act = sb && sb.querySelector(".sidebar-mod-item.active");
        if (act) act.scrollIntoView({ block: "nearest" });
      };
    });

    el.querySelector("#btn-toggle-mod-done").onclick = () => {
      if (state.completedMods[curMod.id]) delete state.completedMods[curMod.id];
      else state.completedMods[curMod.id] = true;
      saveState();
      renderCurriculum();
    };

    el.querySelectorAll("[data-jump-lab]").forEach((btn) => {
      btn.onclick = () => {
        ui.currentLabId = btn.getAttribute("data-jump-lab");
        switchView("labs");
      };
    });

    bindConceptCardClicks(el);

    el.querySelectorAll("[data-qkey]").forEach((btn) => {
      btn.onclick = () => {
        const key = btn.getAttribute("data-qkey");
        const oidx = Number(btn.getAttribute("data-oidx"));
        ui.quizAnswers[key] = oidx;
        // 检查本模块是否全对
        const allRight = (curMod.quiz || []).every((q, i) => ui.quizAnswers[curMod.id + "_" + i] === q.answer);
        if (allRight) {
          if (!state.completedMods[curMod.id]) {
            showToast(`🎓 恭喜通关 ${curMod.code}《${curMod.title}》！`);
          }
          state.completedMods[curMod.id] = true;
          saveState();
        }
        renderCurriculum();
      };
    });

    el.querySelectorAll("[data-copy-prompt]").forEach((btn) => {
      btn.onclick = () => {
        const text = btn.getAttribute("data-copy-prompt");
        if (navigator.clipboard) navigator.clipboard.writeText(text);
        showToast("📋 已复制深度追问提示词，可直接粘贴到 ima 知识库提问");
        const badge = btn.querySelector(".badge");
        if (badge) { badge.textContent = "✅ 已复制！"; setTimeout(() => { badge.textContent = "点击复制"; }, 1800); }
      };
    });
  }

  /* ==================== 空间 3：亲历式心理实验舱 ==================== */
  function renderLabs() {
    const labs = window.PSYCHE_LABS.list;
    const curLab = labs.find((l) => l.id === ui.currentLabId) || labs[0];
    const el = document.getElementById("view-labs");

    el.innerHTML = `
      <div class="labs-layout">
        <aside class="module-sidebar">
          <div class="sidebar-stage-label" style="color:var(--gold);">🎛️ 10 大亲历式可玩心理实验</div>
          ${labs.map((l) => `
            <button class="sidebar-mod-item ${l.id === curLab.id ? "active" : ""}" data-sel-lab="${l.id}">
              <span>${l.icon} <strong>${l.code}</strong> ${escapeHtml(l.title)}</span>
              <span>${state.completedLabs[l.id] ? "🏅" : ""}</span>
            </button>
          `).join("")}
        </aside>

        <div class="lab-stage-panel">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap;">
            <div>
              <div style="display:flex; gap:8px; margin-bottom:8px;">
                <span class="badge gold">${curLab.code} · ${escapeHtml(curLab.category)}</span>
                <span class="badge teal">⏱️ 体验时长：${escapeHtml(curLab.duration)}</span>
                ${state.completedLabs[curLab.id] ? `<span class="badge emerald">🏅 已完成亲历实测</span>` : ""}
              </div>
              <h2 style="font-family:var(--font-serif); margin:0 0 4px;">${curLab.icon} ${escapeHtml(curLab.title)}</h2>
              <p style="margin:0; color:var(--muted); font-size:0.89rem;">${escapeHtml(curLab.tagline)}</p>
            </div>
            <button class="pill-btn" id="lab-jump-mod">📚 深入对应课程模块 (${curLab.moduleId}) →</button>
          </div>

          <div class="lab-arena" id="active-lab-arena"></div>

          <div class="takeaway-banner" style="margin-top:16px;">
            <strong>🧠 实验室底层神经与认知机制揭秘</strong>：<br/>
            ${escapeHtml(curLab.scienceNote)}
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-sel-lab]").forEach((btn) => {
      btn.onclick = () => {
        ui.currentLabId = btn.getAttribute("data-sel-lab");
        renderLabs();
      };
    });

    el.querySelector("#lab-jump-mod").onclick = () => {
      ui.currentModuleId = curLab.moduleId;
      switchView("curriculum");
    };

    window.PSYCHE_LABS.renderLabInto(curLab.id, document.getElementById("active-lab-arena"));
  }

  function markLabDone(labId) {
    if (!state.completedLabs[labId]) {
      state.completedLabs[labId] = true;
      saveState();
      const lab = window.PSYCHE_LABS.list.find((l) => l.id === labId);
      showToast(`🏅 解锁交互实验徽章：${lab ? lab.title : labId}`);
    }
  }

  /* ==================== 空间 4：六大流派同案会诊圆桌 & 高阶跨界深潜 ==================== */
  function renderRoundtable() {
    const D = getD();
    const lenses = D.lenses || [];
    const cases = D.roundtableCases || [];
    const crossTopics = D.crossDialogueTopics || [];
    const el = document.getElementById("view-roundtable");

    el.innerHTML = `
      <div class="filter-bar" style="margin-bottom:20px;">
        <button class="chip-btn ${ui.roundtableTab === "cases" ? "active" : ""}" data-rt-tab="cases">🎭 六大流派「同案会诊」圆桌剧场 (${cases.length} 个深度人生剧本)</button>
        <button class="chip-btn ${ui.roundtableTab === "cross" ? "active" : ""}" data-rt-tab="cross">🌌 心智深潜：预测编码脑科学 × 拉康三界 × 东方唯识跨界专栏 (${crossTopics.length} 篇)</button>
      </div>
      <div id="rt-subview"></div>
    `;

    el.querySelectorAll("[data-rt-tab]").forEach((btn) => {
      btn.onclick = () => {
        ui.roundtableTab = btn.getAttribute("data-rt-tab");
        renderRoundtable();
      };
    });

    const sub = document.getElementById("rt-subview");
    if (ui.roundtableTab === "cases") {
      const curCase = cases.find((c) => c.id === ui.currentCaseId) || cases[0];
      if (!curCase) return;
      const curLens = lenses.find((l) => l.id === ui.currentLensId) || lenses[0];
      const pData = (curCase.perspectives && curCase.perspectives[curLens.id]) || {};

      sub.innerHTML = `
        <div class="roundtable-grid">
          <aside class="module-sidebar">
            <div class="sidebar-stage-label" style="color:var(--purple);">🎭 选择真实人生困境剧本</div>
            ${cases.map((c) => `
              <button class="sidebar-mod-item ${c.id === curCase.id ? "active" : ""}" data-sel-case="${c.id}">
                <span><strong>${c.id.replace("RC-", "#")}</strong> ${escapeHtml(c.title)}</span>
              </button>
            `).join("")}
          </aside>

          <div class="lecture-reader">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
              <div>
                <span class="badge purple">${escapeHtml(curCase.category)}</span>
                ${(curCase.tags || []).map((t) => `<span class="badge" style="margin-left:4px;">#${escapeHtml(t)}</span>`).join("")}
              </div>
              <button class="pill-btn ${ui.compareAllLenses ? "primary" : ""}" id="btn-toggle-compare-all">
                ${ui.compareAllLenses ? "🔍 切回单导师聚焦席位" : "⚡ 一键展开六大流派同屏全景对比"}
              </button>
            </div>

            <h2 style="font-family:var(--font-serif); margin:12px 0 8px;">${escapeHtml(curCase.title)}</h2>
            <div class="monologue-quote">
              <div style="font-size:0.76rem; color:var(--gold); font-family:var(--font-sans); font-weight:700; margin-bottom:4px;">🎙️ 来访者第一人称内心独白：</div>
              “${escapeHtml(curCase.monologue)}”
            </div>

            ${!ui.compareAllLenses ? `
              <div style="font-size:0.84rem; color:var(--muted); margin-bottom:8px;">👇 点击切换圆桌上的 6 位流派大师席位，听他们如何拆解同一场困境：</div>
              <div class="lens-seats">
                ${lenses.map((l) => `
                  <button class="lens-seat-btn ${l.id === curLens.id ? "active" : ""}" data-sel-lens="${l.id}">
                    <div style="font-size:1.25rem; margin-bottom:4px;">${l.icon} <strong style="font-size:0.88rem; color:${l.color};">${escapeHtml(l.name)}</strong></div>
                    <div style="font-size:0.75rem; color:var(--muted);">${escapeHtml(l.representatives)}</div>
                  </button>
                `).join("")}
              </div>

              <div class="diagnosis-stage">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                  <span class="badge gold">${curLens.icon} ${escapeHtml(curLens.name)}视角</span>
                  <span class="badge teal">核心锚点：${escapeHtml(pData.keyConcept || "")}</span>
                </div>
                <h3 style="font-family:var(--font-serif); margin:0 0 12px; color:${curLens.color};">${escapeHtml(pData.diagnosisTitle || "")}</h3>
                <p style="font-size:0.93rem; color:var(--text-2); margin:0 0 12px;"><strong>🔬 深层病因与动力机制概念化</strong>：${escapeHtml(pData.mechanism || "")}</p>
                <div class="takeaway-banner" style="margin-bottom:12px;">
                  <strong>💬 翻译潜意识/深层潜台词</strong>：${escapeHtml(pData.innerSubtext || "")}
                </div>
                <p style="font-size:0.93rem; color:var(--text); margin:0;"><strong>🧭 实操破局与工作处方</strong>：${escapeHtml(pData.prescription || "")}</p>
              </div>
            ` : `
              <div class="compare-all-grid">
                ${lenses.map((l) => {
                  const p = (curCase.perspectives && curCase.perspectives[l.id]) || {};
                  return `
                    <div class="card" style="border-top:3px solid ${l.color};">
                      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                        <strong style="color:${l.color}; font-size:0.9rem;">${l.icon} ${escapeHtml(l.name)}</strong>
                        <span class="badge">${escapeHtml(p.keyConcept || "")}</span>
                      </div>
                      <h4 style="margin:4px 0 8px; font-family:var(--font-serif);">${escapeHtml(p.diagnosisTitle || "")}</h4>
                      <p style="font-size:0.84rem; color:var(--text-2); margin:0 0 8px;">${escapeHtml(p.mechanism || "")}</p>
                      <p style="font-size:0.82rem; color:var(--gold); margin:0 0 8px;"><em>${escapeHtml(p.innerSubtext || "")}</em></p>
                      <div style="font-size:0.83rem; padding-top:8px; border-top:1px dashed var(--border); color:var(--text);"><strong>处方：</strong>${escapeHtml(p.prescription || "")}</div>
                    </div>
                  `;
                }).join("")}
              </div>
            `}

            <div class="card" style="margin-top:18px; border-color:var(--border-strong);">
              <strong style="color:var(--gold);">✦ 跨流派整全会诊共识（盲人摸象的全景拼图）</strong>：
              <p style="margin:6px 0 0; font-size:0.9rem; color:var(--text-2);">${escapeHtml(curCase.synthesis)}</p>
            </div>
          </div>
        </div>
      `;

      sub.querySelectorAll("[data-sel-case]").forEach((b) => {
        b.onclick = () => { ui.currentCaseId = b.getAttribute("data-sel-case"); renderRoundtable(); };
      });
      sub.querySelectorAll("[data-sel-lens]").forEach((b) => {
        b.onclick = () => { ui.currentLensId = b.getAttribute("data-sel-lens"); renderRoundtable(); };
      });
      sub.querySelector("#btn-toggle-compare-all").onclick = () => {
        ui.compareAllLenses = !ui.compareAllLenses;
        renderRoundtable();
      };
    } else {
      const curTopic = crossTopics.find((t) => t.id === ui.currentCrossId) || crossTopics[0];
      if (!curTopic) return;
      sub.innerHTML = `
        <div class="roundtable-grid">
          <aside class="module-sidebar">
            <div class="sidebar-stage-label" style="color:var(--gold);">🌌 高阶心智跨界深潜专栏</div>
            ${crossTopics.map((t) => `
              <button class="sidebar-mod-item ${t.id === curTopic.id ? "active" : ""}" data-sel-cross="${t.id}">
                <span>✦ ${escapeHtml(t.title)}</span>
              </button>
            `).join("")}
          </aside>
          <article class="lecture-reader">
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
              ${(curTopic.bridges || []).map((b) => `<span class="badge purple">${escapeHtml(b)}</span>`).join("")}
              <span class="badge gold">${escapeHtml(curTopic.imaSource || "")}</span>
            </div>
            <h2 style="font-family:var(--font-serif); margin:0 0 6px;">${escapeHtml(curTopic.title)}</h2>
            <div style="color:var(--muted); font-size:0.92rem; margin-bottom:16px;">${escapeHtml(curTopic.subtitle || "")}</div>
            <div class="takeaway-banner">${escapeHtml(curTopic.summary)}</div>

            ${(curTopic.comparisonTable && curTopic.comparisonTable.length) ? `
              <div style="overflow-x:auto; margin:18px 0;">
                <table style="width:100%; border-collapse:collapse; font-size:0.86rem;">
                  <thead>
                    <tr style="background:var(--surface-2); text-align:left;">
                      <th style="padding:10px; border:1px solid var(--border);">核心维度</th>
                      <th style="padding:10px; border:1px solid var(--border);">现代计算脑科学 / 认知科学</th>
                      <th style="padding:10px; border:1px solid var(--border);">精神分析 / 东方唯识心智传统</th>
                      <th style="padding:10px; border:1px solid var(--border);">跨界同构洞见</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${curTopic.comparisonTable.map((row) => `
                      <tr>
                        <td style="padding:10px; border:1px solid var(--border); font-weight:600; color:var(--gold);">${escapeHtml(row.dimension)}</td>
                        <td style="padding:10px; border:1px solid var(--border); color:var(--text-2);">${escapeHtml(row.westScience)}</td>
                        <td style="padding:10px; border:1px solid var(--border); color:var(--text-2);">${escapeHtml(row.psychoanalysisOrEast)}</td>
                        <td style="padding:10px; border:1px solid var(--border); color:var(--teal);">${escapeHtml(row.insight)}</td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            ` : ""}

            <div class="rich-prose" style="margin-top:18px;">${curTopic.contentHtml}</div>
          </article>
        </div>
      `;
      sub.querySelectorAll("[data-sel-cross]").forEach((b) => {
        b.onclick = () => { ui.currentCrossId = b.getAttribute("data-sel-cross"); renderRoundtable(); };
      });
    }
  }

  /* ==================== 空间 5：50 张翻转心理效应图鉴 & 40 项经典实验档案馆 ==================== */
  function renderEffectsAndStudies() {
    const D = getD();
    const effects = D.effects || [];
    const studies = D.classicStudies || [];
    const el = document.getElementById("view-effects");

    el.innerHTML = `
      <div class="filter-bar" style="margin-bottom:18px;">
        <button class="chip-btn ${ui.effectsTab === "effects" ? "active" : ""}" data-ef-tab="effects">🃏 50 张趣味心理效应情境翻转图鉴（含反操纵防坑指南）</button>
        <button class="chip-btn ${ui.effectsTab === "studies" ? "active" : ""}" data-ef-tab="studies">🧪 改变心理学的 40 项经典研究档案馆（附当代可重复性危机科学审计）</button>
      </div>
      <div id="ef-subview"></div>
    `;

    el.querySelectorAll("[data-ef-tab]").forEach((b) => {
      b.onclick = () => { ui.effectsTab = b.getAttribute("data-ef-tab"); renderEffectsAndStudies(); };
    });

    const sub = document.getElementById("ef-subview");
    if (ui.effectsTab === "effects") {
      const cats = ["全部", "认知错觉", "社交博弈", "决策消费", "情绪关系", "高效学习"];
      const filtered = effects.filter((ef) => {
        if (ui.effectCategory !== "全部" && ef.category !== ui.effectCategory) return false;
        if (ui.effectQuery) {
          const q = ui.effectQuery.toLowerCase();
          return (ef.name + ef.en + ef.riddle + ef.principle).toLowerCase().includes(q);
        }
        return true;
      });

      sub.innerHTML = `
        <div class="filter-bar" style="justify-content:space-between;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${cats.map((c) => `<button class="chip-btn ${ui.effectCategory === c ? "active" : ""}" data-ef-cat="${c}">${c}</button>`).join("")}
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <input type="text" id="ef-search" class="search-input" placeholder="检索效应名 / 生活场景..." value="${escapeHtml(ui.effectQuery)}" />
            <button class="pill-btn" id="ef-flip-all">🔄 全部翻面揭秘 / 盖回</button>
          </div>
        </div>
        <p style="font-size:0.83rem; color:var(--muted); margin:0 0 14px;">
          💡 点击任意卡牌即可<strong>翻转揭晓底层机制、原始实验、正向赋能外挂与防 PUA / 防割韭菜指南</strong>（已解锁收集：<strong id="ef-collect-count">${Object.keys(state.collectedEffects).length} / ${effects.length}</strong> 张）
        </p>
        <div class="effects-grid">
          ${filtered.map((ef) => {
            const isFlipped = ui.flippedEffects.has(ef.id);
            return `
              <div class="effect-flip-card ${isFlipped ? "flipped" : ""}" data-flip-id="${ef.id}">
                <div class="effect-front">
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                      <span class="badge purple">${ef.id} · ${escapeHtml(ef.category)}</span>
                      <span class="badge gold">${escapeHtml(ef.badge || "点击翻面")}</span>
                    </div>
                    <h3 style="font-family:var(--font-serif); margin:0 0 4px; font-size:1.15rem;">${escapeHtml(ef.name)}</h3>
                    <div style="font-size:0.78rem; color:var(--muted); margin-bottom:14px;">${escapeHtml(ef.en)}</div>
                    <p style="font-size:0.92rem; color:var(--text-2); line-height:1.72;">🤔 <strong>情境谜题</strong>：${escapeHtml(ef.riddle)}</p>
                  </div>
                  <div style="font-size:0.8rem; color:var(--gold); text-align:right; margin-top:12px;">点击卡牌翻转揭晓谜底 ↻</div>
                </div>

                <div class="effect-back">
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                      <strong style="color:var(--gold); font-size:1rem;">${escapeHtml(ef.name)}</strong>
                      <span class="badge emerald">✓ 已收录图鉴</span>
                    </div>
                    <p style="font-size:0.85rem; color:var(--text-2); margin:0 0 8px;"><strong>🧠 机制揭秘</strong>：${escapeHtml(ef.principle)}</p>
                    <p style="font-size:0.81rem; color:var(--muted); margin:0 0 10px;"><strong>🔬 实验出处</strong>：${escapeHtml(ef.origin)}</p>
                    <div style="background:var(--emerald-soft); padding:8px 10px; border-radius:8px; font-size:0.82rem; margin-bottom:8px;">
                      ${escapeHtml(ef.boostTip)}
                    </div>
                    <div style="background:var(--rose-soft); padding:8px 10px; border-radius:8px; font-size:0.82rem;">
                      ${escapeHtml(ef.defenseTip)}
                    </div>
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;

      sub.querySelectorAll("[data-ef-cat]").forEach((b) => {
        b.onclick = () => { ui.effectCategory = b.getAttribute("data-ef-cat"); renderEffectsAndStudies(); };
      });
      const sInp = sub.querySelector("#ef-search");
      sInp.oninput = () => {
        ui.effectQuery = sInp.value;
        const pos = sInp.selectionStart;
        renderEffectsAndStudies();
        const nInp = document.getElementById("ef-search");
        if (nInp) { nInp.focus(); nInp.setSelectionRange(pos, pos); }
      };
      sub.querySelector("#ef-flip-all").onclick = () => {
        if (ui.flippedEffects.size >= filtered.length) {
          ui.flippedEffects.clear();
        } else {
          filtered.forEach((ef) => {
            ui.flippedEffects.add(ef.id);
            state.collectedEffects[ef.id] = true;
          });
          saveState();
        }
        renderEffectsAndStudies();
      };
      sub.querySelectorAll("[data-flip-id]").forEach((card) => {
        card.onclick = () => {
          const id = card.getAttribute("data-flip-id");
          if (ui.flippedEffects.has(id)) ui.flippedEffects.delete(id);
          else {
            ui.flippedEffects.add(id);
            state.collectedEffects[id] = true;
            saveState();
            const cnt = document.getElementById("ef-collect-count");
            if (cnt) cnt.textContent = `${Object.keys(state.collectedEffects).length} / ${effects.length}`;
          }
          card.classList.toggle("flipped");
        };
      });
    } else {
      const themes = ["全部", ...Array.from(new Set(studies.map((s) => s.theme)))];
      const audits = [
        { k: "全部", label: "全部复现状态 (40)" },
        { k: "robust", label: "🟢 稳健复现" },
        { k: "nuanced", label: "🟡 存在边界条件/现代修正" },
        { k: "contested", label: "🔴 严重争议/难复现纠偏" }
      ];
      const filtered = studies.filter((st) => {
        if (ui.studyTheme !== "全部" && st.theme !== ui.studyTheme) return false;
        if (ui.studyAuditFilter !== "全部" && st.replicationStatus !== ui.studyAuditFilter) return false;
        return true;
      });

      const AUDIT_MAP = {
        robust: { label: "🟢 当代审计：稳健复现", cls: "audit-pill-robust" },
        nuanced: { label: "🟡 当代审计：边界条件修正", cls: "audit-pill-nuanced" },
        contested: { label: "🔴 当代审计：重大争议 / 未能复现", cls: "audit-pill-contested" }
      };

      sub.innerHTML = `
        <div class="filter-bar">
          ${audits.map((a) => `<button class="chip-btn ${ui.studyAuditFilter === a.k ? "active" : ""}" data-st-aud="${a.k}">${a.label}</button>`).join("")}
        </div>
        <div class="filter-bar">
          ${themes.map((t) => `<button class="chip-btn ${ui.studyTheme === t ? "active" : ""}" data-st-thm="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join("")}
        </div>
        <div>
          ${filtered.map((st) => {
            const aud = AUDIT_MAP[st.replicationStatus] || AUDIT_MAP.robust;
            return `
              <div class="study-card">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                  <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                    <span class="badge gold">${st.id} · ${escapeHtml(st.theme)}</span>
                    <span style="font-size:0.83rem; color:var(--muted);">${escapeHtml(st.researcher)} (${st.year})</span>
                  </div>
                  <span class="badge ${aud.cls}">${aud.label}</span>
                </div>
                <h3 style="font-family:var(--font-serif); margin:0 0 8px; font-size:1.2rem;">${escapeHtml(st.title)}</h3>
                <div class="takeaway-banner" style="margin-bottom:12px;"><strong>❓ 核心悬念</strong>：${escapeHtml(st.hookQuestion)}</div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:14px; font-size:0.88rem; color:var(--text-2);">
                  <div><strong>🧪 精妙实验设计</strong>：<br/>${escapeHtml(st.design)}</div>
                  <div><strong>📊 反直觉结果与发现</strong>：<br/>${escapeHtml(st.finding)}</div>
                </div>
                <p style="font-size:0.87rem; color:var(--text-2); margin:10px 0 0;"><strong>🏛️ 学科史里程碑意义</strong>：${escapeHtml(st.significance)}</p>
                <div class="boundary-box"><strong>${escapeHtml(st.auditNote)}</strong></div>
              </div>
            `;
          }).join("")}
        </div>
      `;

      sub.querySelectorAll("[data-st-aud]").forEach((b) => {
        b.onclick = () => { ui.studyAuditFilter = b.getAttribute("data-st-aud"); renderEffectsAndStudies(); };
      });
      sub.querySelectorAll("[data-st-thm]").forEach((b) => {
        b.onclick = () => { ui.studyTheme = b.getAttribute("data-st-thm"); renderEffectsAndStudies(); };
      });
    }
  }

  /* ==================== 空间 6：循证自我觉察量表、48 种情绪颗粒度罗盘 & CBT 破局台 ==================== */
  function renderSelfcare() {
    const D = getD();
    const scales = D.scales || [];
    const emotions = D.emotionCompass || [];
    const distortions = D.cognitiveDistortions || [];
    const el = document.getElementById("view-selfcare");

    el.innerHTML = `
      <div class="filter-bar" style="margin-bottom:18px;">
        <button class="chip-btn ${ui.selfcareTab === "scales" ? "active" : ""}" data-sc-tab="scales">📐 5 套循证自我探索心理量表（纯本地隐私零上传）</button>
        <button class="chip-btn ${ui.selfcareTab === "emotions" ? "active" : ""}" data-sc-tab="emotions">🧭 8 大家族 × ${emotions.length} 种高分辨率「情绪颗粒度」词典罗盘</button>
        <button class="chip-btn ${ui.selfcareTab === "cbt" ? "active" : ""}" data-sc-tab="cbt">✍️ 交互式 CBT 自动化思维破局记录台 (${state.cbtLogs.length} 条本地手记)</button>
      </div>
      <div id="sc-subview"></div>
    `;

    el.querySelectorAll("[data-sc-tab]").forEach((b) => {
      b.onclick = () => { ui.selfcareTab = b.getAttribute("data-sc-tab"); renderSelfcare(); };
    });

    const sub = document.getElementById("sc-subview");
    if (ui.selfcareTab === "scales") {
      renderScalesSub(sub, scales);
    } else if (ui.selfcareTab === "emotions") {
      renderEmotionsSub(sub, emotions);
    } else {
      renderCBTSub(sub, distortions);
    }
  }

  function renderScalesSub(sub, scales) {
    const curScale = scales.find((s) => s.id === ui.currentScaleId) || scales[0];
    if (!curScale) return;
    const respMap = ui.scaleResponses[curScale.id] || {};
    const answeredCount = Object.keys(respMap).length;
    const totalItems = (curScale.items || []).length;

    sub.innerHTML = `
      <div class="roundtable-grid">
        <aside class="module-sidebar">
          <div class="sidebar-stage-label" style="color:var(--teal);">📐 循证心理量表舱</div>
          ${scales.map((s) => `
            <button class="sidebar-mod-item ${s.id === curScale.id ? "active" : ""}" data-sel-scale="${s.id}">
              <span>${s.icon || "📋"} ${escapeHtml(s.title)}</span>
            </button>
          `).join("")}
        </aside>

        <div class="lecture-reader">
          <div class="boundary-box" style="margin:0 0 16px;">
            <strong>🛡️ 科学伦理与隐私声明</strong>：${escapeHtml(curScale.ethicalDisclaimer)}
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div>
              <h2 style="font-family:var(--font-serif); margin:0 0 4px;">${curScale.icon || ""} ${escapeHtml(curScale.title)}</h2>
              <div style="font-size:0.82rem; color:var(--muted);">${escapeHtml(curScale.sourceNote)}</div>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="pill-btn" id="scale-demo-fill">⚡ 一键填入示例体验画像</button>
              <button class="pill-btn" id="scale-reset">清空重测</button>
            </div>
          </div>

          <div style="margin:18px 0;">
            ${(curScale.items || []).map((item, idx) => {
              const val = respMap[item.id];
              return `
                <div style="padding:12px 0; border-bottom:1px solid var(--border);">
                  <div style="font-size:0.92rem; font-weight:500;">${idx + 1}. ${escapeHtml(item.text)}</div>
                  <div class="scale-likert-group">
                    ${(curScale.likertLabels || ["1", "2", "3", "4", "5"]).map((lb, li) => {
                      const score = li + 1;
                      return `<button class="likert-btn ${val === score ? "selected" : ""}" data-item-id="${item.id}" data-score="${score}">${escapeHtml(lb)}</button>`;
                    }).join("")}
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
            <span style="font-size:0.86rem; color:var(--muted);">已作答：<strong>${answeredCount} / ${totalItems}</strong> 题</span>
          </div>

          <div id="scale-result-box" style="margin-top:20px;"></div>
        </div>
      </div>
    `;

    sub.querySelectorAll("[data-sel-scale]").forEach((b) => {
      b.onclick = () => { ui.currentScaleId = b.getAttribute("data-sel-scale"); renderSelfcare(); };
    });

    sub.querySelectorAll("[data-item-id]").forEach((b) => {
      b.onclick = () => {
        if (!ui.scaleResponses[curScale.id]) ui.scaleResponses[curScale.id] = {};
        ui.scaleResponses[curScale.id][b.getAttribute("data-item-id")] = Number(b.getAttribute("data-score"));
        renderSelfcare();
      };
    });

    sub.querySelector("#scale-demo-fill").onclick = () => {
      // 为每个维度随机设定一个目标倾向，生成有辨识度的示例画像
      ui.scaleResponses[curScale.id] = {};
      const dimTarget = {};
      (curScale.dimensions || []).forEach((d) => { dimTarget[d.key] = 1.6 + Math.random() * 2.9; });
      (curScale.items || []).forEach((it) => {
        const t = dimTarget[it.dim] || 3;
        let v = Math.round(t + (Math.random() - 0.5) * 1.2);
        v = Math.min(5, Math.max(1, v));
        ui.scaleResponses[curScale.id][it.id] = it.reverse ? 6 - v : v;
      });
      renderSelfcare();
    };

    sub.querySelector("#scale-reset").onclick = () => {
      delete ui.scaleResponses[curScale.id];
      renderSelfcare();
    };

    if (answeredCount === totalItems && totalItems > 0) {
      renderScaleVisualization(curScale, respMap, document.getElementById("scale-result-box"));
    }
  }

  function renderScaleVisualization(scale, respMap, box) {
    // 计算各维度均分 (1..5)
    const dimSums = {};
    const dimCounts = {};
    (scale.dimensions || []).forEach((d) => { dimSums[d.key] = 0; dimCounts[d.key] = 0; });

    (scale.items || []).forEach((it) => {
      const raw = respMap[it.id] || 3;
      const val = it.reverse ? (6 - raw) : raw;
      dimSums[it.dim] = (dimSums[it.dim] || 0) + val;
      dimCounts[it.dim] = (dimCounts[it.dim] || 0) + 1;
    });

    const dimMeans = {};
    Object.keys(dimSums).forEach((k) => {
      dimMeans[k] = dimCounts[k] ? (dimSums[k] / dimCounts[k]) : 3;
    });

    box.innerHTML = `
      <div class="card" style="background:var(--surface-2); border-color:var(--border-strong);">
        <h3 style="font-family:var(--font-serif); margin:0 0 12px; color:var(--gold);">📊 你的本地即时心智剖面图</h3>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:18px; align-items:center;">
          <div style="text-align:center;">
            <canvas id="scale-chart-canvas" width="360" height="320" style="max-width:100%; height:auto; border-radius:10px; background:var(--canvas-bg); border:1px solid var(--border);"></canvas>
          </div>
          <div id="scale-dim-texts"></div>
        </div>
      </div>
    `;

    const canvas = box.querySelector("#scale-chart-canvas");
    const ctx = canvas.getContext("2d");
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const textCol = isLight ? "#221c14" : "#eef2f9";
    const gridCol = isLight ? "rgba(88,70,46,0.18)" : "rgba(148,163,184,0.22)";
    const goldCol = isLight ? "#a46e1b" : "#e6b96b";
    const tealCol = isLight ? "#157f75" : "#4fd1c5";

    const dims = scale.dimensions || [];
    const textPanel = box.querySelector("#scale-dim-texts");

    if (scale.chartType === "radar" && dims.length >= 3) {
      // 绘制五维星轨雷达图
      const cx = 180, cy = 165, R = 108;
      [0.25, 0.5, 0.75, 1.0].forEach((lv) => {
        ctx.beginPath();
        dims.forEach((d, i) => {
          const ang = -Math.PI / 2 + (i * 2 * Math.PI) / dims.length;
          const x = cx + Math.cos(ang) * R * lv;
          const y = cy + Math.sin(ang) * R * lv;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.strokeStyle = gridCol;
        ctx.stroke();
      });

      ctx.beginPath();
      dims.forEach((d, i) => {
        const norm = (dimMeans[d.key] - 1) / 4; // 0..1
        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / dims.length;
        const x = cx + Math.cos(ang) * R * Math.max(0.1, norm);
        const y = cy + Math.sin(ang) * R * Math.max(0.1, norm);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = "rgba(230, 185, 107, 0.25)";
      ctx.fill();
      ctx.strokeStyle = goldCol;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = textCol;
      ctx.font = "12px sans-serif";
      dims.forEach((d, i) => {
        const ang = -Math.PI / 2 + (i * 2 * Math.PI) / dims.length;
        const lx = cx + Math.cos(ang) * (R + 28);
        const ly = cy + Math.sin(ang) * (R + 22);
        ctx.textAlign = "center";
        ctx.fillText(`${d.key} (${dimMeans[d.key].toFixed(1)})`, lx, ly);
      });
    } else if (scale.chartType === "quadrant" && scale.quadrants) {
      // 成人依恋二维四象限图 (X: avoidance 1..5, Y: anxiety 1..5)
      const anx = dimMeans.anxiety || 3;
      const avo = dimMeans.avoidance || 3;
      const pad = 40, W = 360 - pad * 2, H = 320 - pad * 2;
      ctx.strokeStyle = gridCol;
      ctx.strokeRect(pad, pad, W, H);
      // 十字中线 (3.0)
      ctx.beginPath();
      ctx.moveTo(pad + W / 2, pad); ctx.lineTo(pad + W / 2, pad + H);
      ctx.moveTo(pad, pad + H / 2); ctx.lineTo(pad + W, pad + H / 2);
      ctx.stroke();

      ctx.fillStyle = textCol;
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      const qx1 = pad + W / 4, qx2 = pad + (W * 3) / 4, qy1 = pad + H / 4, qy2 = pad + (H * 3) / 4;
      ctx.fillText("焦虑型", qx1, qy1);
      ctx.fillText("恐惧型", qx2, qy1);
      ctx.fillText("安全型", qx1, qy2);
      ctx.fillText("回避型", qx2, qy2);
      ctx.font = "11px sans-serif";
      ctx.fillStyle = isLight ? "#786a58" : "#8294b2";
      ctx.fillText("依恋回避 →", pad + W / 2, pad + H + 22);
      ctx.save();
      ctx.translate(pad - 18, pad + H / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("依恋焦虑 →", 0, 0);
      ctx.restore();
      ctx.textAlign = "left";

      const px = pad + ((avo - 1) / 4) * W;
      const py = pad + H - ((anx - 1) / 4) * H;
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fillStyle = goldCol;
      ctx.fill();

      let qKey = "secure";
      if (anx >= 3 && avo < 3) qKey = "anxious";
      else if (anx < 3 && avo >= 3) qKey = "avoidant";
      else if (anx >= 3 && avo >= 3) qKey = "fearful";
      const qObj = scale.quadrants[qKey];
      if (qObj) {
        textPanel.innerHTML = `
          <div class="badge gold" style="margin-bottom:8px;">你的当前依恋象限落点：${escapeHtml(qObj.name)}</div>
          <p style="font-size:0.88rem; color:var(--text-2);">依恋焦虑均分：<strong>${anx.toFixed(2)} / 5</strong> · 依恋回避均分：<strong>${avo.toFixed(2)} / 5</strong></p>
          <p style="font-size:0.88rem; color:var(--text-2);">${escapeHtml(qObj.desc)}</p>
          <div class="takeaway-banner"><strong>🌱 赚得安全感（Earned Security）成长指引</strong>：${escapeHtml(qObj.advice)}</div>
        `;
        return;
      }
    } else {
      // 横向光谱条形图
      const padL = 110, padR = 30, barH = 24;
      dims.forEach((d, i) => {
        const y = 36 + i * 58;
        const mean = dimMeans[d.key] || 3;
        const w = ((mean - 1) / 4) * (360 - padL - padR);
        ctx.fillStyle = textCol;
        ctx.font = "12px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(d.name.split(" ")[0].slice(0, 8), padL - 10, y + 16);
        ctx.fillStyle = gridCol;
        ctx.fillRect(padL, y, 360 - padL - padR, barH);
        ctx.fillStyle = tealCol;
        ctx.fillRect(padL, y, Math.max(8, w), barH);
        ctx.fillStyle = goldCol;
        ctx.textAlign = "left";
        ctx.fillText(mean.toFixed(2) + " / 5", padL + w + 6, y + 16);
      });
    }

    textPanel.innerHTML = dims.map((d) => {
      const m = dimMeans[d.key] || 3;
      return `
        <div style="margin-bottom:10px; padding-bottom:8px; border-bottom:1px dashed var(--border); font-size:0.85rem;">
          <strong>${escapeHtml(d.name)}：<span style="color:var(--gold);">${m.toFixed(2)} / 5.0</span></strong>
          <div style="color:var(--text-2); margin-top:3px;">${escapeHtml(m >= 3.2 ? d.highDesc : d.lowDesc)}</div>
          ${d.tip ? `<div style="color:var(--teal); margin-top:2px;">💡 ${escapeHtml(d.tip)}</div>` : ""}
        </div>
      `;
    }).join("");
  }

  function renderEmotionsSub(sub, emotions) {
    const families = ["全部", ...Array.from(new Set(emotions.map((e) => e.family)))];
    const filtered = emotions.filter((e) => ui.emotionFamily === "全部" || e.family === ui.emotionFamily);
    const curEm = emotions.find((e) => e.id === ui.selectedEmotionId) || filtered[0] || emotions[0];

    sub.innerHTML = `
      <div class="takeaway-banner" style="margin-bottom:16px;">
        <strong>🧠 为什么“高情绪颗粒度”能直接平复杏仁核？</strong> 神经科学家 Lisa Feldman Barrett 实证发现：当你不再笼统地说“我好烦/好难受”，而是精准命名出“我此刻感受到的是<strong>不被镜映的委屈</strong> + <strong>对失控的预期性焦虑</strong>”时，右侧腹外侧前额叶（vlPFC）会立即启动情绪标注效应（Affect Labeling），显著降低杏仁核激活强度！
      </div>
      <div class="filter-bar">
        ${families.map((f) => `<button class="chip-btn ${ui.emotionFamily === f ? "active" : ""}" data-em-fam="${escapeHtml(f)}">${escapeHtml(f)}</button>`).join("")}
      </div>

      <div class="roundtable-grid">
        <div class="emotion-wheel-grid" style="max-height:560px; overflow-y:auto; padding-right:4px;">
          ${filtered.map((e) => `
            <div class="card interactive" data-sel-em="${e.id}" style="padding:12px 14px; cursor:pointer; border-color:${e.id === (curEm && curEm.id) ? "var(--gold)" : "var(--border)"};">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="badge" style="color:${e.familyColor || "var(--gold)"};">${escapeHtml(e.family)}</span>
                <span style="font-size:0.74rem; color:var(--muted);">唤醒度 ${"●".repeat(e.intensity || 3)}</span>
              </div>
              <div style="font-weight:700; margin-top:6px; font-size:0.98rem;">${escapeHtml(e.name)}</div>
            </div>
          `).join("")}
        </div>

        ${curEm ? `
          <div class="lecture-reader">
            <span class="badge gold">${escapeHtml(curEm.family)} · 唤醒强度 ${curEm.intensity}/5</span>
            <h2 style="font-family:var(--font-serif); margin:10px 0 4px;">${escapeHtml(curEm.name)}</h2>
            <div style="color:var(--muted); font-size:0.86rem; margin-bottom:16px;">${escapeHtml(curEm.en)}</div>
            <div class="takeaway-banner"><strong>🔍 高精度语义辨析</strong>：${escapeHtml(curEm.distinction)}</div>
            <p style="font-size:0.91rem; color:var(--text-2);"><strong>🫀 身体躯体化信号</strong>：${escapeHtml(curEm.bodySignal)}</p>
            <p style="font-size:0.91rem; color:var(--text-2);"><strong>🛡️ 演化保护功能</strong>：${escapeHtml(curEm.evolutionaryFunction)}</p>
            <p style="font-size:0.91rem; color:var(--teal);"><strong>🌱 底层未被看见的心理需求</strong>：${escapeHtml(curEm.unmetNeed)}</p>
            <p style="font-size:0.91rem; color:var(--rose);"><strong>⚠️ 常伴随的认知陷阱</strong>：${escapeHtml(curEm.cognitiveTrap)}</p>
            <div class="card" style="background:var(--surface-2); border-color:var(--emerald); margin-top:14px;">
              <strong style="color:var(--emerald);">🧭 科学循证调节微处方</strong>：
              <p style="margin:6px 0 0; font-size:0.9rem; color:var(--text-2);">${escapeHtml(curEm.regulationAction)}</p>
            </div>
          </div>
        ` : ""}
      </div>
    `;

    sub.querySelectorAll("[data-em-fam]").forEach((b) => {
      b.onclick = () => { ui.emotionFamily = b.getAttribute("data-em-fam"); renderSelfcare(); };
    });
    sub.querySelectorAll("[data-sel-em]").forEach((b) => {
      b.onclick = () => { ui.selectedEmotionId = b.getAttribute("data-sel-em"); renderSelfcare(); };
    });
  }

  function renderCBTSub(sub, distortions) {
    sub.innerHTML = `
      <div class="lecture-reader" style="margin-bottom:20px;">
        <h2 style="font-family:var(--font-serif); margin:0 0 6px;">✍️ 贝克 & 伯恩斯 CBT 自动化思维五栏破局工作台</h2>
        <p style="font-size:0.88rem; color:var(--muted); margin:0 0 18px;">基于 ima《伯恩斯新情绪疗法》核心技术——把脑海中模糊的反刍拉到纸面上审视，所有记录 100% 仅保存在你当前设备的本地浏览器中。</p>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:16px;">
          <div>
            <label style="font-size:0.85rem; font-weight:600;">1. 客观触发事件 (Activating Event)：</label>
            <textarea id="cbt-event" rows="2" class="search-input" style="width:100%; border-radius:10px; margin-top:6px;" placeholder="只写摄像机能拍到的客观事实，不带揣测（例如：发给导师/伴侣的消息 4 小时未回）"></textarea>
          </div>
          <div>
            <label style="font-size:0.85rem; font-weight:600;">2. 当下自动化负性念头 & 初始困扰强度 (<span id="cbt-b-val">75</span>/100)：</label>
            <input type="range" id="cbt-before" min="1" max="100" value="75" style="width:100%; accent-color:var(--rose); margin-top:6px;" />
            <textarea id="cbt-auto" rows="2" class="search-input" style="width:100%; border-radius:10px; margin-top:4px;" placeholder="脑海一闪而过的念头（例如：TA肯定觉得我很蠢、对我彻底失望了）"></textarea>
          </div>
        </div>

        <div style="margin:14px 0;">
          <label style="font-size:0.85rem; font-weight:600;">3. 点选上面念头命中的「认知扭曲陷阱」（点击即查看苏格拉底反驳提示）：</label>
          <div style="display:flex; gap:7px; flex-wrap:wrap; margin-top:8px;" id="cbt-dist-chips">
            ${distortions.map((d) => `<button class="chip-btn" data-dist="${d.id}" title="${escapeHtml(d.typicalThought)}">${escapeHtml(d.name)}</button>`).join("")}
          </div>
          <div id="cbt-reframe-hints" style="margin-top:10px;"></div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:16px; margin-top:12px;">
          <div>
            <label style="font-size:0.85rem; font-weight:600;">4. 寻找反证与更客观的「平衡替代思维」：</label>
            <textarea id="cbt-balanced" rows="2" class="search-input" style="width:100%; border-radius:10px; margin-top:6px;" placeholder="例如：没有证据表明TA生气了，更有可能是正在开会或专注工作；即便有修改意见也只针对方案而非否定我整个人。"></textarea>
          </div>
          <div>
            <label style="font-size:0.85rem; font-weight:600;">5. 重构后的情绪困扰强度 (<span id="cbt-a-val">35</span>/100)：</label>
            <input type="range" id="cbt-after" min="1" max="100" value="35" style="width:100%; accent-color:var(--emerald); margin-top:10px;" />
            <div style="margin-top:12px;">
              <button class="lab-btn solid" id="cbt-save-btn">💾 保存进本地自我觉察手记</button>
            </div>
          </div>
        </div>
      </div>

      <h3 style="font-family:var(--font-serif);">📓 我的本地 CBT 认知重塑档案 (${state.cbtLogs.length})</h3>
      <div>
        ${state.cbtLogs.length === 0 ? `<p style="color:var(--muted); font-size:0.88rem;">暂无手记，遇到内耗时刻不妨在上方走一遍 2 分钟五栏破局练习。</p>` : state.cbtLogs.map((log) => `
          <div class="card" style="margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; font-size:0.8rem; color:var(--muted); margin-bottom:6px;">
              <span>🕒 ${escapeHtml(log.date)} · 情绪强度从 <strong style="color:var(--rose);">${log.emotionBefore}</strong> 降至 <strong style="color:var(--emerald);">${log.emotionAfter}</strong></span>
              <button class="chip-btn" data-del-cbt="${log.id}" style="padding:2px 8px;">删除</button>
            </div>
            <div style="font-size:0.88rem;"><strong>触发事件：</strong>${escapeHtml(log.event)}</div>
            <div style="font-size:0.88rem; color:var(--rose);"><strong>自动化念头：</strong>${escapeHtml(log.autoThought)} ${(log.distortions || []).map((n) => `<span class="badge rose">${escapeHtml(n)}</span>`).join(" ")}</div>
            <div style="font-size:0.88rem; color:var(--emerald); margin-top:4px;"><strong>平衡替代思维：</strong>${escapeHtml(log.balancedThought)}</div>
          </div>
        `).join("")}
      </div>
    `;

    const pickedDist = new Set();
    const bSl = sub.querySelector("#cbt-before");
    const aSl = sub.querySelector("#cbt-after");
    bSl.oninput = () => { sub.querySelector("#cbt-b-val").textContent = bSl.value; };
    aSl.oninput = () => { sub.querySelector("#cbt-a-val").textContent = aSl.value; };

    sub.querySelectorAll("[data-dist]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-dist");
        if (pickedDist.has(id)) pickedDist.delete(id);
        else pickedDist.add(id);
        btn.classList.toggle("active", pickedDist.has(id));
        const hintsBox = sub.querySelector("#cbt-reframe-hints");
        const selObjs = distortions.filter((d) => pickedDist.has(d.id));
        hintsBox.innerHTML = selObjs.map((d) => `
          <div class="takeaway-banner" style="margin-bottom:6px; font-size:0.83rem;">
            <strong>${escapeHtml(d.name)}</strong>：${escapeHtml(d.trapAnalysis)}<br/>
            <span style="color:var(--gold);">💬 ${escapeHtml(d.reframePrompt)}</span>
          </div>
        `).join("");
      };
    });

    sub.querySelector("#cbt-save-btn").onclick = () => {
      const ev = sub.querySelector("#cbt-event").value.trim();
      const au = sub.querySelector("#cbt-auto").value.trim();
      const ba = sub.querySelector("#cbt-balanced").value.trim();
      if (!ev && !au) return;
      const distNames = distortions.filter((d) => pickedDist.has(d.id)).map((d) => d.name);
      state.cbtLogs.unshift({
        id: "CBT-" + Date.now(),
        date: new Date().toLocaleString("zh-CN"),
        event: ev,
        autoThought: au,
        distortions: distNames,
        balancedThought: ba,
        emotionBefore: Number(bSl.value),
        emotionAfter: Number(aSl.value)
      });
      saveState();
      showToast("💾 已保存至本地 CBT 自我觉察手记");
      renderSelfcare();
    };

    sub.querySelectorAll("[data-del-cbt]").forEach((b) => {
      b.onclick = () => {
        const id = b.getAttribute("data-del-cbt");
        state.cbtLogs = state.cbtLogs.filter((x) => x.id !== id);
        saveState();
        renderSelfcare();
      };
    });
  }

  /* ==================== 空间 7：120 元词库、SM-2 闪卡、32 部大师书单 & 生态导出 ==================== */
  function renderLibrary() {
    const D = getD();
    const concepts = D.concepts || [];
    const books = D.books || [];
    const modules = D.modules || [];
    const el = document.getElementById("view-library");

    const dueCards = getDueFlashcards(concepts);

    el.innerHTML = `
      <div class="filter-bar" style="margin-bottom:18px;">
        <button class="chip-btn ${ui.libraryTab === "concepts" ? "active" : ""}" data-lib-tab="concepts">🧬 全域四层心理学元词库 (${concepts.length} 词)</button>
        <button class="chip-btn ${ui.libraryTab === "graph" ? "active" : ""}" data-lib-tab="graph">🕸️ 全景概念星链图谱</button>
        <button class="chip-btn ${ui.libraryTab === "flashcards" ? "active" : ""}" data-lib-tab="flashcards">🎯 SM-2 遗忘曲线闪卡 & 费曼自检 (待复习 ${dueCards.length})</button>
        <button class="chip-btn ${ui.libraryTab === "books" ? "active" : ""}" data-lib-tab="books">📚 ima 映射四阶必读经典书单 (${books.length} 部)</button>
        <button class="chip-btn ${ui.libraryTab === "export" ? "active" : ""}" data-lib-tab="export">📦 跨工具生态导出中心 (Obsidian双链 / Anki / 备份)</button>
      </div>
      <div id="lib-subview"></div>
    `;

    el.querySelectorAll("[data-lib-tab]").forEach((b) => {
      b.onclick = () => { ui.libraryTab = b.getAttribute("data-lib-tab"); renderLibrary(); };
    });

    const sub = document.getElementById("lib-subview");
    if (ui.libraryTab === "concepts") {
      const filtered = concepts.filter((c) => {
        if (ui.conceptModFilter !== "全部" && c.moduleId !== ui.conceptModFilter) return false;
        if (ui.conceptLayerFilter !== "全部" && String(c.layer) !== ui.conceptLayerFilter) return false;
        const m = state.mastery[c.id] || 0;
        if (ui.conceptMasteryFilter === "lit" && m === 0) return false;
        if (ui.conceptMasteryFilter === "unlit" && m > 0) return false;
        if (ui.conceptQuery) {
          const q = ui.conceptQuery.toLowerCase();
          return (c.name + c.en + c.essence + c.mechanism).toLowerCase().includes(q);
        }
        return true;
      });

      sub.innerHTML = `
        <div class="filter-bar">
          <select id="lib-mod-sel" class="search-input" style="min-width:170px;">
            <option value="全部">全部 12 模块</option>
            ${modules.map((m) => `<option value="${m.id}" ${ui.conceptModFilter === m.id ? "selected" : ""}>${m.code} · ${escapeHtml(m.title)}</option>`).join("")}
          </select>
          <button class="chip-btn ${ui.conceptLayerFilter === "全部" ? "active" : ""}" data-lyr="全部">全四层</button>
          <button class="chip-btn ${ui.conceptLayerFilter === "1" ? "active" : ""}" data-lyr="1">1-基石假设</button>
          <button class="chip-btn ${ui.conceptLayerFilter === "2" ? "active" : ""}" data-lyr="2">2-核心机制</button>
          <button class="chip-btn ${ui.conceptLayerFilter === "3" ? "active" : ""}" data-lyr="3">3-研究与干预</button>
          <button class="chip-btn ${ui.conceptLayerFilter === "4" ? "active" : ""}" data-lyr="4">4-模型与悖论</button>
          <button class="chip-btn ${ui.conceptMasteryFilter === "lit" ? "active" : ""}" data-mst="${ui.conceptMasteryFilter === "lit" ? "全部" : "lit"}">✨ 仅看已点亮</button>
          <input type="text" id="lib-c-search" class="search-input" placeholder="搜索中英元词条 / 机制..." value="${escapeHtml(ui.conceptQuery)}" />
        </div>
        <div class="concepts-grid">
          ${filtered.map((c) => renderConceptCardHtml(c)).join("")}
        </div>
      `;

      sub.querySelector("#lib-mod-sel").onchange = (e) => { ui.conceptModFilter = e.target.value; renderLibrary(); };
      sub.querySelectorAll("[data-lyr]").forEach((b) => {
        b.onclick = () => { ui.conceptLayerFilter = b.getAttribute("data-lyr"); renderLibrary(); };
      });
      sub.querySelector("[data-mst]").onclick = (e) => {
        ui.conceptMasteryFilter = e.currentTarget.getAttribute("data-mst");
        renderLibrary();
      };
      const inp = sub.querySelector("#lib-c-search");
      inp.oninput = () => {
        ui.conceptQuery = inp.value;
        const pos = inp.selectionStart;
        renderLibrary();
        const ni = document.getElementById("lib-c-search");
        if (ni) { ni.focus(); ni.setSelectionRange(pos, pos); }
      };
      bindConceptCardClicks(sub);
    } else if (ui.libraryTab === "graph") {
      renderConceptGraphSub(sub, concepts, modules);
    } else if (ui.libraryTab === "flashcards") {
      renderFlashcardsSub(sub, concepts, dueCards);
    } else if (ui.libraryTab === "books") {
      const tiers = ["全部", "1-启蒙破冰", "2-学院基石", "3-流派原典", "4-高阶跨界"];
      const filtered = books.filter((b) => ui.bookTierFilter === "全部" || b.tier === ui.bookTierFilter);
      sub.innerHTML = `
        <div class="filter-bar">
          ${tiers.map((t) => `<button class="chip-btn ${ui.bookTierFilter === t ? "active" : ""}" data-bk-tier="${t}">${t}</button>`).join("")}
        </div>
        <div class="effects-grid">
          ${filtered.map((b) => `
            <div class="card">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
                <span class="badge gold">${escapeHtml(b.tier)}</span>
                <span class="badge purple">${escapeHtml(b.imaRepo)}</span>
              </div>
              <h3 style="font-family:var(--font-serif); margin:0 0 4px; font-size:1.15rem;">${escapeHtml(b.title)}</h3>
              <div style="font-size:0.82rem; color:var(--muted); margin-bottom:10px;">${escapeHtml(b.author)}</div>
              <p style="font-size:0.87rem; color:var(--text-2); margin:0 0 12px;">${escapeHtml(b.whyRead)}</p>
              <div style="background:var(--surface-2); padding:10px 12px; border-radius:8px; font-size:0.82rem; margin-bottom:10px;">
                <strong style="color:var(--teal);">🎯 带着这三问去 ima 问书共读：</strong>
                <ol style="margin:6px 0 0; padding-left:18px; color:var(--text-2);">
                  ${(b.threeQuestions || []).map((q) => `<li>${escapeHtml(q)}</li>`).join("")}
                </ol>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${(b.linkedModules || []).map((mid) => `<button class="chip-btn" data-jump-mod="${mid}">直达 ${mid}</button>`).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      `;
      sub.querySelectorAll("[data-bk-tier]").forEach((b) => {
        b.onclick = () => { ui.bookTierFilter = b.getAttribute("data-bk-tier"); renderLibrary(); };
      });
      sub.querySelectorAll("[data-jump-mod]").forEach((b) => {
        b.onclick = () => { ui.currentModuleId = b.getAttribute("data-jump-mod"); switchView("curriculum"); };
      });
    } else {
      renderExportSub(sub, D);
    }
  }

  /* ==================== 全景 150 元概念星链图谱 (SVG 环形星座) ==================== */
  function renderConceptGraphSub(sub, concepts, modules) {
    const modFilter = ui.conceptModFilter || "全部";
    sub.innerHTML = `
      <div class="filter-bar" style="justify-content:space-between;">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <select id="cg-mod-sel" class="search-input" style="min-width:210px;">
            <option value="全部">全部 ${modules.length} 个学科模块 (${concepts.length} 星辰)</option>
            ${modules.map((m) => `<option value="${m.id}" ${modFilter === m.id ? "selected" : ""}>${m.code} · ${escapeHtml(m.title)}</option>`).join("")}
          </select>
          <span style="font-size:0.83rem; color:var(--muted);">悬停任意星辰高亮跨界关联星链，点击直达深度抽屉与费曼笔记</span>
        </div>
      </div>
      <div class="card" style="padding:10px; background:var(--canvas-bg); overflow:hidden;">
        <svg id="cg-svg" viewBox="0 0 920 620" style="width:100%; height:auto; max-height:620px; display:block;"></svg>
        <div id="cg-preview-bar" style="padding:10px 14px; border-top:1px solid var(--border); font-size:0.85rem; color:var(--text-2); min-height:42px; display:flex; align-items:center; justify-content:space-between; gap:12px;">
          <span>✨ 悬停任意星辰查看本质与关联星链，点击直达深度抽屉</span>
          <span class="badge gold">${concepts.length} 词 · ${modules.length} 学科</span>
        </div>
      </div>
    `;

    sub.querySelector("#cg-mod-sel").onchange = (e) => {
      ui.conceptModFilter = e.target.value;
      renderConceptGraphSub(sub, concepts, modules);
    };

    const svg = sub.querySelector("#cg-svg");
    const cx = 460, cy = 310;
    const modList = modules.map((m) => m.id);
    const PALETTE = ["#63a4ff", "#38bdf8", "#34d399", "#2dd4bf", "#10b981", "#a3e635", "#f5b942", "#fb923c", "#fb7185", "#f472b6", "#b794f6", "#e6b96b", "#4fd1c5", "#818cf8", "#fbbf24"];

    const posMap = {};
    const byMod = {};
    concepts.forEach((c) => {
      if (!byMod[c.moduleId]) byMod[c.moduleId] = [];
      byMod[c.moduleId].push(c);
    });

    const totalMods = modList.length || 1;
    modList.forEach((mid, mi) => {
      const list = byMod[mid] || [];
      const baseAngle = (mi / totalMods) * Math.PI * 2 - Math.PI / 2;
      const spread = (Math.PI * 2) / totalMods;
      list.forEach((c, ci) => {
        const ring = 140 + ((c.layer - 1) * 42) + (ci % 2) * 14;
        const frac = list.length > 1 ? (ci / (list.length - 1) - 0.5) * 0.72 : 0;
        const ang = baseAngle + frac * spread;
        posMap[c.id] = {
          x: cx + Math.cos(ang) * ring,
          y: cy + Math.sin(ang) * ring,
          color: PALETTE[mi % PALETTE.length]
        };
      });
    });

    let html = `<circle cx="${cx}" cy="${cy}" r="140" fill="none" stroke="var(--border)" stroke-dasharray="3 4" />
                <circle cx="${cx}" cy="${cy}" r="215" fill="none" stroke="var(--border)" stroke-dasharray="3 4" />
                <circle cx="${cx}" cy="${cy}" r="285" fill="none" stroke="var(--border)" stroke-dasharray="3 4" />`;

    // 模块外环标签
    modList.forEach((mid, mi) => {
      const ang = (mi / totalMods) * Math.PI * 2 - Math.PI / 2;
      const lx = cx + Math.cos(ang) * 302;
      const ly = cy + Math.sin(ang) * 302;
      const m = modules[mi];
      html += `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" fill="${PALETTE[mi % PALETTE.length]}" font-size="11" font-weight="700">${m.code}</text>`;
    });

    // 连线
    const edgeSet = new Set();
    concepts.forEach((c) => {
      const p1 = posMap[c.id];
      if (!p1) return;
      (c.relatedIds || []).forEach((rid) => {
        const p2 = posMap[rid];
        if (!p2) return;
        const key = c.id < rid ? c.id + "_" + rid : rid + "_" + c.id;
        if (edgeSet.has(key)) return;
        edgeSet.add(key);
        const active = modFilter === "全部" || c.moduleId === modFilter;
        html += `<line class="cg-edge" data-a="${c.id}" data-b="${rid}" x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="var(--border)" stroke-width="1" opacity="${active ? 0.38 : 0.08}" />`;
      });
    });

    // 星辰节点
    concepts.forEach((c) => {
      const p = posMap[c.id];
      if (!p) return;
      const lit = (state.mastery[c.id] || 0) > 0;
      const dim = modFilter !== "全部" && c.moduleId !== modFilter;
      const r = lit ? 6.5 : 4.5;
      html += `
        <g class="cg-node" data-cid="${c.id}" style="cursor:pointer; opacity:${dim ? 0.18 : 1};">
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${lit ? "var(--gold)" : p.color}" stroke="var(--bg)" stroke-width="1.2" />
          <title>${c.id} ${escapeHtml(c.name)} (${escapeHtml(c.en)})</title>
        </g>
      `;
    });

    // 中心提示标签
    html += `<text id="cg-center-label" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" fill="var(--gold)" font-size="14" font-weight="700">Ψ ${concepts.length} 心理学星辰</text>`;

    svg.innerHTML = html;

    const labelEl = svg.querySelector("#cg-center-label");
    const previewBar = sub.querySelector("#cg-preview-bar");
    svg.querySelectorAll(".cg-node").forEach((g) => {
      const cid = g.getAttribute("data-cid");
      const c = concepts.find((x) => x.id === cid);
      g.onmouseenter = () => {
        if (c && labelEl) labelEl.textContent = `${c.id} · ${c.name}`;
        if (c && previewBar) {
          previewBar.innerHTML = `<span><strong style="color:var(--gold);">${c.id} · ${escapeHtml(c.name)}</strong> (${escapeHtml(c.en)})：${escapeHtml(c.essence)}</span><span class="badge purple">关联 ${(c.relatedIds || []).length} 词</span>`;
        }
        svg.querySelectorAll(".cg-edge").forEach((line) => {
          const hit = line.getAttribute("data-a") === cid || line.getAttribute("data-b") === cid;
          line.setAttribute("stroke", hit ? "var(--gold)" : "var(--border)");
          line.setAttribute("stroke-width", hit ? "2.2" : "1");
          line.setAttribute("opacity", hit ? "0.95" : "0.12");
        });
      };
      g.onclick = () => openConceptDrawer(cid);
    });
    svg.onmouseleave = () => {
      if (labelEl) labelEl.textContent = `Ψ ${concepts.length} 心理学星辰`;
      if (previewBar) {
        previewBar.innerHTML = `<span>✨ 悬停任意星辰查看本质与关联星链，点击直达深度抽屉</span><span class="badge gold">${concepts.length} 词 · ${modules.length} 学科</span>`;
      }
      svg.querySelectorAll(".cg-edge").forEach((line) => {
        const cid = line.getAttribute("data-a");
        const c = concepts.find((x) => x.id === cid);
        const active = modFilter === "全部" || (c && c.moduleId === modFilter);
        line.setAttribute("stroke", "var(--border)");
        line.setAttribute("stroke-width", "1");
        line.setAttribute("opacity", active ? "0.38" : "0.08");
      });
    };
  }

  function getDueFlashcards(concepts) {
    const now = Date.now();
    const due = concepts.filter((c) => {
      const rec = state.sm2[c.id];
      if (!rec) return (state.mastery[c.id] || 0) > 0;
      return rec.due <= now;
    });
    return due.length ? due : concepts.slice(0, 15);
  }

  function renderFlashcardsSub(sub, concepts, dueCards) {
    const card = dueCards.find((c) => c.id === ui.currentFlashcardId) || dueCards[0];
    if (!card) return;
    ui.currentFlashcardId = card.id;

    sub.innerHTML = `
      <div class="lecture-reader" style="max-width:760px; margin:0 auto; text-align:center;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <span class="badge gold">${card.id} · ${card.moduleId} · ${(LAYER_META[card.layer] || {}).label}</span>
          <span style="font-size:0.82rem; color:var(--muted);">今日队列剩余：${dueCards.length} 张（支持按 Space 空格键揭晓）</span>
        </div>
        <h2 style="font-family:var(--font-serif); font-size:2rem; margin:18px 0 6px;">${escapeHtml(card.name)}</h2>
        <div style="color:var(--muted); margin-bottom:18px;">${escapeHtml(card.en)}</div>

        <div class="takeaway-banner" style="text-align:left; margin-bottom:20px;">
          <strong>🤔 费曼闭卷自检追问</strong>：${escapeHtml(card.feynmanQ || "如果不用专业术语，你如何向一位高中生讲清它的运作机制与失效边界？")}
        </div>

        ${!ui.flashcardRevealed ? `
          <button class="lab-btn solid" id="fc-reveal-btn" style="padding:12px 28px;">👁️ 揭晓概念本质与机制 (Space)</button>
        ` : `
          <div style="text-align:left; background:var(--surface-2); padding:18px 20px; border-radius:12px; border:1px solid var(--border); margin-bottom:18px;">
            <p style="margin:0 0 10px; font-size:0.92rem;"><strong>✦ 本质定义</strong>：${escapeHtml(card.essence)}</p>
            <p style="margin:0 0 10px; font-size:0.9rem; color:var(--text-2);"><strong>⚙️ 核心机制</strong>：${escapeHtml(card.mechanism)}</p>
            <p style="margin:0 0 10px; font-size:0.88rem; color:var(--teal);"><strong>🌱 现实案例</strong>：${escapeHtml(card.lifeCase)}</p>
            <p style="margin:0; font-size:0.86rem; color:var(--amber);"><strong>🔬 失效边界</strong>：${escapeHtml(card.boundary)}</p>
          </div>
          <div style="font-size:0.84rem; color:var(--muted); margin-bottom:10px;">根据刚才闭卷提取的顺畅度打分（SM-2 算法自动安排下次间隔）：</div>
          <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
            <button class="lab-btn" data-sm2-q="1" style="border-color:var(--rose);">1. 忘了 (10分钟后重现)</button>
            <button class="lab-btn" data-sm2-q="2">2. 吃力模糊 (1天后)</button>
            <button class="lab-btn" data-sm2-q="3" style="border-color:var(--teal);">3. 提取顺畅 (3-7天后)</button>
            <button class="lab-btn solid" data-sm2-q="4">4. 秒答精通 (间隔翻倍)</button>
          </div>
        `}
      </div>
    `;

    const revBtn = sub.querySelector("#fc-reveal-btn");
    if (revBtn) revBtn.onclick = () => { ui.flashcardRevealed = true; renderLibrary(); };

    sub.querySelectorAll("[data-sm2-q]").forEach((btn) => {
      btn.onclick = () => {
        const q = Number(btn.getAttribute("data-sm2-q"));
        const prev = state.sm2[card.id] || { interval: 1, ease: 2.5, reps: 0 };
        let interval = 1;
        let reps = prev.reps;
        let ease = prev.ease;
        if (q === 1) {
          reps = 0;
          interval = 0.01;
        } else {
          reps += 1;
          if (reps === 1) interval = q === 4 ? 4 : (q === 3 ? 2 : 1);
          else interval = Math.round(prev.interval * ease * (q === 4 ? 1.25 : 1));
          ease = Math.max(1.3, ease + (0.1 - (4 - q) * 0.12));
        }
        state.sm2[card.id] = {
          interval,
          ease,
          reps,
          due: Date.now() + interval * 86400 * 1000
        };
        state.mastery[card.id] = Math.max(state.mastery[card.id] || 0, q);
        saveState();
        ui.flashcardRevealed = false;
        const idx = dueCards.findIndex((c) => c.id === card.id);
        const nextCard = dueCards[(idx + 1) % dueCards.length];
        ui.currentFlashcardId = nextCard ? nextCard.id : null;
        renderLibrary();
      };
    });
  }

  /* ==================== 元词条卡片与右侧详情抽屉 ==================== */
  function renderConceptCardHtml(c) {
    const lyr = LAYER_META[c.layer] || LAYER_META[1];
    const mst = state.mastery[c.id] || 0;
    const mstMeta = MASTERY_META[mst];
    return `
      <div class="card interactive" data-concept-id="${c.id}" style="cursor:pointer; display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px;">
            <span class="badge ${lyr.badge}">${c.id} · ${lyr.label}</span>
            ${mst > 0 ? `<span class="badge ${mstMeta.badge}">★ ${mstMeta.label}</span>` : `<span style="font-size:0.74rem; color:var(--muted);">${c.moduleId}</span>`}
          </div>
          <h4 style="font-family:var(--font-serif); margin:0 0 3px; font-size:1.08rem;">${escapeHtml(c.name)}</h4>
          <div style="font-size:0.77rem; color:var(--muted); margin-bottom:8px;">${escapeHtml(c.en)}</div>
          <p style="font-size:0.85rem; color:var(--text-2); margin:0;">${escapeHtml(c.essence)}</p>
        </div>
        <div style="margin-top:10px; padding-top:8px; border-top:1px dashed var(--border); font-size:0.78rem; color:var(--gold); display:flex; justify-content:space-between;">
          <span>${state.notes[c.id] ? "📝 已有个人笔记" : "点击深潜机制与边界"}</span>
          <span>→</span>
        </div>
      </div>
    `;
  }

  function bindConceptCardClicks(root) {
    root.querySelectorAll("[data-concept-id]").forEach((card) => {
      card.onclick = () => openConceptDrawer(card.getAttribute("data-concept-id"));
    });
  }

  function openConceptDrawer(conceptId) {
    const D = getD();
    const concepts = D.concepts || [];
    const c = concepts.find((x) => x.id === conceptId);
    if (!c) return;
    const lyr = LAYER_META[c.layer] || LAYER_META[1];
    const mst = state.mastery[c.id] || 0;
    const mod = (D.modules || []).find((m) => m.id === c.moduleId);
    const backdrop = document.getElementById("concept-drawer-backdrop");
    const box = document.getElementById("concept-drawer-content");

    const relatedObjs = (c.relatedIds || [])
      .map((rid) => concepts.find((x) => x.id === rid))
      .filter(Boolean);

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <span class="badge ${lyr.badge}">${c.id} · ${lyr.label}</span>
          <span class="badge gold">${c.moduleId} ${mod ? escapeHtml(mod.title) : ""}</span>
        </div>
        <button class="icon-btn" id="drawer-close-btn">✕ 关闭</button>
      </div>

      <h2 style="font-family:var(--font-serif); margin:0 0 4px;">${escapeHtml(c.name)}</h2>
      <div style="color:var(--muted); font-size:0.9rem; margin-bottom:16px;">${escapeHtml(c.en)}</div>

      <div style="margin-bottom:16px;">
        <div style="font-size:0.8rem; color:var(--muted); margin-bottom:6px;">点亮四级掌握度（同步进入 SM-2 记忆闪卡队列）：</div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${[0, 1, 2, 3, 4].map((lv) => `
            <button class="chip-btn ${mst === lv ? "active" : ""}" data-set-mst="${lv}">${MASTERY_META[lv].label}</button>
          `).join("")}
        </div>
      </div>

      <div class="takeaway-banner"><strong>✦ 一针见血本质</strong>：${escapeHtml(c.essence)}</div>
      <div style="margin:14px 0;">
        <h4 style="margin:0 0 6px; font-family:var(--font-serif);">⚙️ 深层心理与神经运作机制</h4>
        <p style="margin:0; font-size:0.91rem; color:var(--text-2);">${escapeHtml(c.mechanism)}</p>
      </div>
      <div style="margin:14px 0;">
        <h4 style="margin:0 0 6px; font-family:var(--font-serif);">🌱 现实生活鲜活映射</h4>
        <p style="margin:0; font-size:0.91rem; color:var(--text-2);">${escapeHtml(c.lifeCase)}</p>
      </div>
      <div class="boundary-box" style="margin-bottom:16px;">
        <strong>🔬 失效边界与批判反思</strong>：${escapeHtml(c.boundary)}
      </div>

      <div class="card" style="background:var(--surface-2); margin-bottom:16px;">
        <strong style="font-size:0.86rem; color:var(--gold);">🤔 费曼大白话自测题</strong>
        <p style="margin:6px 0 10px; font-size:0.88rem; color:var(--text-2);">${escapeHtml(c.feynmanQ)}</p>
        <textarea id="drawer-note-inp" rows="3" class="search-input" style="width:100%; border-radius:8px;" placeholder="在这里用自己的话写下费曼理解或个人生活觉察（自动本地保存）...">${escapeHtml(state.notes[c.id] || "")}</textarea>
        <div style="margin-top:8px; text-align:right;">
          <button class="pill-btn primary" id="drawer-save-note">💾 保存笔记</button>
        </div>
      </div>

      ${relatedObjs.length ? `
        <div>
          <strong style="font-size:0.86rem; color:var(--muted);">🔗 心理学反向概念星链（点击穿越）：</strong>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
            ${relatedObjs.map((rc) => `<button class="chip-btn" data-jump-concept="${rc.id}">${rc.id} · ${escapeHtml(rc.name)}</button>`).join("")}
          </div>
        </div>
      ` : ""}
    `;

    backdrop.classList.add("open");

    box.querySelector("#drawer-close-btn").onclick = () => backdrop.classList.remove("open");
    box.querySelectorAll("[data-set-mst]").forEach((b) => {
      b.onclick = () => {
        const lv = Number(b.getAttribute("data-set-mst"));
        state.mastery[c.id] = lv;
        saveState();
        openConceptDrawer(c.id);
        renderActiveView();
      };
    });
    box.querySelector("#drawer-save-note").onclick = () => {
      state.notes[c.id] = box.querySelector("#drawer-note-inp").value.trim();
      if (state.notes[c.id] && !state.mastery[c.id]) state.mastery[c.id] = 1;
      saveState();
      const btn = box.querySelector("#drawer-save-note");
      btn.textContent = "✅ 已保存";
      renderActiveView();
      setTimeout(() => { btn.textContent = "💾 保存笔记"; }, 1200);
    };
    box.querySelectorAll("[data-jump-concept]").forEach((b) => {
      b.onclick = () => openConceptDrawer(b.getAttribute("data-jump-concept"));
    });
    enhanceText(box);
  }

  /* ==================== 跨工具生态导出（JSON / Markdown / Anki TSV / 纯前端 ZIP Obsidian 库） ==================== */
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  // 纯前端零依赖简易 ZIP 打包器（Store 模式 + 标准 CRC32，100% 离线生成 Obsidian Vault）
  function buildZipBlob(files) {
    const crcTable = (function () {
      const t = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        t[n] = c >>> 0;
      }
      return t;
    })();

    function crc32(bytes) {
      let c = 0xffffffff;
      for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    }

    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    files.forEach((f) => {
      const nameBytes = enc.encode(f.path);
      const dataBytes = enc.encode(f.content);
      const crc = crc32(dataBytes);

      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(8, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, dataBytes);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centralParts.push(ch);

      offset += lh.length + dataBytes.length;
    });

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: "application/zip" });
  }

  function renderExportSub(sub, D) {
    sub.innerHTML = `
      <div class="effects-grid">
        <div class="card">
          <span class="badge purple">Obsidian / Logseq 双链图谱库</span>
          <h3 style="font-family:var(--font-serif); margin:10px 0 6px;">一键导出心理学双链 Vault (.zip)</h3>
          <p style="font-size:0.86rem; color:var(--text-2);">纯前端离线打包全部 ${(D.concepts || []).length} 个心理学元概念、50 大心理效应与你的费曼笔记，自动生成带 YAML 属性与 <code>[[双向链接]]</code> 的 Markdown 知识图谱。</p>
          <button class="lab-btn solid" id="exp-obsidian">📦 下载 Obsidian 双链库 (.zip)</button>
        </div>

        <div class="card">
          <span class="badge teal">Anki 间隔记忆牌组</span>
          <h3 style="font-family:var(--font-serif); margin:10px 0 6px;">导出 Anki 记忆闪卡 (.tsv)</h3>
          <p style="font-size:0.86rem; color:var(--text-2);">带 UTF-8 BOM 头，包含全部心理学元概念（正面：概念名+费曼追问；背面：本质+机制+生活案例+失效边界），直接拖入手机或桌面 Anki 刷卡。</p>
          <button class="lab-btn" id="exp-anki">🃏 下载 Anki 牌组 (.tsv)</button>
        </div>

        <div class="card">
          <span class="badge gold">学习复盘与觉察手记</span>
          <h3 style="font-family:var(--font-serif); margin:10px 0 6px;">导出个人心理学自学报告 (.md)</h3>
          <p style="font-size:0.86rem; color:var(--text-2);">汇总你的六阶课程通关进度、已掌握元概念、个人费曼笔记以及全部本地 CBT 思维重塑手记。</p>
          <button class="lab-btn" id="exp-md">📝 下载 Markdown 成长报告 (.md)</button>
        </div>

        <div class="card">
          <span class="badge blue">全状态进度备份与迁移</span>
          <h3 style="font-family:var(--font-serif); margin:10px 0 6px;">JSON 进度备份 / 恢复</h3>
          <p style="font-size:0.86rem; color:var(--text-2);">将本地浏览器中的掌握度、SM-2 记忆曲线与 CBT 手记完整导出备份，支持跨电脑一键导入恢复。</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="lab-btn" id="exp-json">⬇️ 导出备份 (.json)</button>
            <label class="lab-btn" style="cursor:pointer;">⬆️ 导入恢复<input type="file" id="imp-json" accept=".json" style="display:none;" /></label>
          </div>
        </div>
      </div>
    `;

    sub.querySelector("#exp-obsidian").onclick = () => {
      const concepts = D.concepts || [];
      const byId = {};
      concepts.forEach((c) => { byId[c.id] = c; });
      const files = [];
      concepts.forEach((c) => {
        const links = (c.relatedIds || []).map((rid) => byId[rid] ? `[[${byId[rid].name}]]` : "").filter(Boolean).join(" · ");
        const md = `---\nid: ${c.id}\nmodule: ${c.moduleId}\nlayer: ${(LAYER_META[c.layer] || {}).label}\nmastery: ${state.mastery[c.id] || 0}\ntags:\n  - 心理学/${c.moduleId}\n---\n# ${c.name} (${c.en})\n\n> **本质**：${c.essence}\n\n## 核心机制\n${c.mechanism}\n\n## 现实案例\n${c.lifeCase}\n\n## 失效边界\n${c.boundary}\n\n## 费曼追问与我的笔记\n- **自检问题**：${c.feynmanQ}\n- **我的笔记**：${state.notes[c.id] || "（暂无）"}\n\n## 关联星链\n${links || "无"}\n`;
        const safeName = c.name.replace(/[\\/:*?"<>|]/g, "_");
        files.push({ path: `PsycheOdyssey_Vault/元概念/${safeName}.md`, content: md });
      });
      (D.effects || []).forEach((ef) => {
        const safeName = ef.name.replace(/[\\/:*?"<>|]/g, "_");
        const md = `---\nid: ${ef.id}\ncategory: ${ef.category}\n---\n# ${ef.name} (${ef.en})\n\n**情境谜题**：${ef.riddle}\n\n## 底层机制\n${ef.principle}\n\n## 实验出处\n${ef.origin}\n\n## 正向赋能与防坑指南\n- ${ef.boostTip}\n- ${ef.defenseTip}\n`;
        files.push({ path: `PsycheOdyssey_Vault/心理效应图鉴/${safeName}.md`, content: md });
      });
      const blob = buildZipBlob(files);
      downloadBlob(blob, `心智奥德赛_Obsidian双链库_${new Date().toISOString().slice(0, 10)}.zip`);
    };

    sub.querySelector("#exp-anki").onclick = () => {
      const rows = (D.concepts || []).map((c) => {
        const front = `【${c.moduleId}】${c.name} (${c.en})<br><small>🤔 ${c.feynmanQ}</small>`.replace(/\t|\n/g, " ");
        const back = `<b>本质：</b>${c.essence}<br><br><b>机制：</b>${c.mechanism}<br><br><b>案例：</b>${c.lifeCase}<br><br><b>边界：</b>${c.boundary}`.replace(/\t|\n/g, " ");
        return `${front}\t${back}\t心理学 ${c.moduleId}`;
      });
      const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/tab-separated-values;charset=utf-8" });
      downloadBlob(blob, `心智奥德赛_Anki牌组_${new Date().toISOString().slice(0, 10)}.tsv`);
    };

    sub.querySelector("#exp-md").onclick = () => {
      const lit = (D.concepts || []).filter((c) => (state.mastery[c.id] || 0) > 0);
      let md = `# 🧠 心智奥德赛 · 个人心理学自学与觉察复盘报告\n\n- 导出时间：${new Date().toLocaleString("zh-CN")}\n- 已通关模块：${Object.keys(state.completedMods).length} / ${(D.modules || []).length}\n- 已点亮元概念：${lit.length} / ${(D.concepts || []).length}\n- 已亲历心理实验：${Object.keys(state.completedLabs).length} / ${window.PSYCHE_LABS.list.length}\n\n## 一、我的费曼理解笔记\n`;
      Object.entries(state.notes).forEach(([cid, note]) => {
        if (!note) return;
        const c = (D.concepts || []).find((x) => x.id === cid);
        md += `- **${c ? c.name : cid}**：${note}\n`;
      });
      md += `\n## 二、我的本地 CBT 自动化思维重塑记录 (${state.cbtLogs.length})\n`;
      state.cbtLogs.forEach((l) => {
        md += `### ${l.date}（困扰度 ${l.emotionBefore} → ${l.emotionAfter}）\n- 触发事件：${l.event}\n- 自动化念头：${l.autoThought}\n- 平衡替代思维：${l.balancedThought}\n\n`;
      });
      downloadBlob(new Blob([md], { type: "text/markdown;charset=utf-8" }), `心智奥德赛_自学复盘报告_${new Date().toISOString().slice(0, 10)}.md`);
    };

    sub.querySelector("#exp-json").onclick = () => {
      downloadBlob(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }), `心智奥德赛_学习进度备份_${new Date().toISOString().slice(0, 10)}.json`);
    };

    sub.querySelector("#imp-json").onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          state = Object.assign(defaultState(), parsed);
          saveState();
          renderLibrary();
          alert("✅ 学习进度与手记已成功导入恢复！");
        } catch (err) {
          alert("导入失败：JSON 格式无效。");
        }
      };
      reader.readAsText(file);
    };
  }

  /* ==================== Ctrl + K 全站超级速搜 & 新手指南 ==================== */
  function openGlobalSearch() {
    const bd = document.getElementById("search-modal-backdrop");
    const inp = document.getElementById("global-search-input");
    bd.classList.add("open");
    inp.value = "";
    runGlobalSearch("");
    setTimeout(() => inp.focus(), 30);
  }

  function runGlobalSearch(q) {
    const D = getD();
    const listBox = document.getElementById("global-search-results");
    const kw = q.trim().toLowerCase();
    const hits = [];

    (D.modules || []).forEach((m) => {
      if (!kw || (m.code + m.title + m.subtitle + m.overview).toLowerCase().includes(kw)) {
        hits.push({ type: "📚 课程模块", title: `${m.code} · ${m.title}`, sub: m.subtitle, act: () => { ui.currentModuleId = m.id; switchView("curriculum"); } });
      }
    });
    window.PSYCHE_LABS.list.forEach((l) => {
      if (!kw || (l.title + l.tagline + l.category).toLowerCase().includes(kw)) {
        hits.push({ type: "🎛️ 交互实验", title: `${l.icon} ${l.title}`, sub: l.tagline, act: () => { ui.currentLabId = l.id; switchView("labs"); } });
      }
    });
    (D.concepts || []).forEach((c) => {
      if (kw && (c.id + c.name + c.en + c.essence).toLowerCase().includes(kw)) {
        hits.push({ type: "🧬 元概念", title: `${c.id} · ${c.name} (${c.en})`, sub: c.essence.slice(0, 48) + "...", act: () => openConceptDrawer(c.id) });
      }
    });
    (D.effects || []).forEach((ef) => {
      if (kw && (ef.name + ef.en + ef.riddle + ef.principle).toLowerCase().includes(kw)) {
        hits.push({ type: "🃏 心理效应", title: `${ef.id} · ${ef.name}`, sub: ef.badge, act: () => { ui.effectsTab = "effects"; ui.effectCategory = "全部"; ui.effectQuery = ef.name.slice(0, 3); ui.flippedEffects.add(ef.id); switchView("effects"); } });
      }
    });
    (D.classicStudies || []).forEach((st) => {
      if (kw && (st.title + st.researcher + st.theme).toLowerCase().includes(kw)) {
        hits.push({ type: "🧪 经典实验", title: `${st.id} · ${st.title}`, sub: `${st.researcher} (${st.year})`, act: () => { ui.effectsTab = "studies"; ui.studyTheme = st.theme; ui.studyAuditFilter = "全部"; switchView("effects"); } });
      }
    });
    (D.roundtableCases || []).forEach((rc) => {
      if (kw && (rc.title + rc.monologue).toLowerCase().includes(kw)) {
        hits.push({ type: "🎭 圆桌会诊", title: rc.title, sub: rc.category, act: () => { ui.roundtableTab = "cases"; ui.currentCaseId = rc.id; switchView("roundtable"); } });
      }
    });
    (D.emotionCompass || []).forEach((em) => {
      if (kw && (em.name + em.en + em.family).toLowerCase().includes(kw)) {
        hits.push({ type: "🧭 情绪罗盘", title: em.name, sub: em.family, act: () => { ui.selfcareTab = "emotions"; ui.emotionFamily = "全部"; ui.selectedEmotionId = em.id; switchView("selfcare"); } });
      }
    });

    const topHits = hits.slice(0, 36);
    listBox.innerHTML = topHits.length
      ? topHits.map((h, i) => `
          <button class="search-hit-item" data-hit="${i}">
            <div>
              <div style="font-weight:600; font-size:0.9rem;">${escapeHtml(h.title)}</div>
              <div style="font-size:0.78rem; color:var(--muted);">${escapeHtml(h.sub || "")}</div>
            </div>
            <span class="badge gold">${escapeHtml(h.type)}</span>
          </button>
        `).join("")
      : `<div style="padding:22px; text-align:center; color:var(--muted);">未找到匹配项，试试搜索“拉康”“依恋”“多巴胺”“预测编码”“拖延”“煤气灯”...</div>`;

    listBox.querySelectorAll("[data-hit]").forEach((b) => {
      b.onclick = () => {
        document.getElementById("search-modal-backdrop").classList.remove("open");
        topHits[Number(b.getAttribute("data-hit"))].act();
      };
    });
  }

  function openGuideModal() {
    const bd = document.getElementById("guide-modal-backdrop");
    const box = document.getElementById("guide-modal-content");
    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h2 style="font-family:var(--font-serif); margin:0;">✨ 3 分钟玩转《心智奥德赛》& ima 知识库联学指南</h2>
        <button class="icon-btn" id="guide-close-btn">✕ 关闭</button>
      </div>
      <div class="takeaway-banner">
        本站为你构建<strong>「高密度认知骨架 + 交互心理实验体验 + 多流派思辨透镜」</strong>，而你的 <strong>ima 17+ 座心理学知识库</strong>（含刚为你自动订阅的 8 大互补旗舰库与原有的 9 大精神分析/唯识馆藏）则是你随时查阅百万字原著细节的<strong>「AI 原典图书馆」</strong>！
      </div>
      <div class="rich-prose">
        <h4>🌟 黄金四步自学闭环：</h4>
        <ol>
          <li><strong>先做被试，再学原理</strong>：每进入一门课程模块（如 M04 感知注意、M05 记忆重构、M06 行为决策），先点讲义顶部的绿色按钮跳进<strong>「🎛️ 心理实验舱」</strong>亲测自己的毫秒级反应时或虚假记忆，有了切肤之痛再读原理，理解深度提升 3 倍。</li>
          <li><strong>用「六流派圆桌剧场」打破单一教条</strong>：遇到亲密关系推开、完美主义拖延、讨好内疚等现实议题，去<strong>「🎭 六流派会诊剧场」</strong>一键切换精神分析/拉康、温尼科特客体关系、贝克 CBT、亚隆存在主义、森田疗法与计算脑科学，练就多维视角。</li>
          <li><strong>一键复制提示词追问 ima 原典</strong>：每门课底部都配好了 3 条苏格拉底式深度追问，点击复制后直接丢进你的 ima 知识库，调动津巴多、彭聃龄、拉康研讨班、温尼科特全集和 12 万+ 循证词条为你做交叉原典引证。</li>
          <li><strong>践行「测试效应」与「情绪颗粒度」</strong>：做完每课的 3 道情境闯关题，将核心元词条加入<strong>「SM-2 遗忘曲线闪卡」</strong>；日常内耗时刻打开<strong>「🧭 量表与情绪工坊」</strong>精准命名 48 种细分情绪或填写本地 CBT 五栏破局表。</li>
        </ol>
        <h4>⌨️ 效率快捷键：</h4>
        <ul>
          <li><code>Ctrl + K</code> 或 <code>/</code>：随时唤起全站毫秒级超级速搜</li>
          <li><code>Space</code>（空格键）：在闪卡复习模式下快速翻转揭晓概念本质</li>
          <li><code>ESC</code>：快速关闭详情抽屉或搜索弹窗</li>
        </ul>
      </div>
    `;
    bd.classList.add("open");
    box.querySelector("#guide-close-btn").onclick = () => bd.classList.remove("open");
  }

  /* ==================== 初始化与全局事件绑定 ==================== */
  function syncThemeBtn() {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const iconEl = document.getElementById("theme-icon");
    if (iconEl) iconEl.textContent = cur === "dark" ? "☀️" : "🌙";
  }

  function init() {
    syncThemeBtn();
    syncHeaderHeight();
    window.addEventListener("resize", syncHeaderHeight);
    installEnhancer();

    document.getElementById("brand-home").onclick = () => switchView("overview");
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.onclick = () => switchView(btn.getAttribute("data-view"));
    });

    document.getElementById("btn-theme-toggle").onclick = () => {
      const cur = document.documentElement.getAttribute("data-theme") || "dark";
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("psyche_odyssey_theme", next); } catch (e) {}
      syncThemeBtn();
      renderActiveView();
    };

    document.getElementById("btn-open-search").onclick = openGlobalSearch;
    document.getElementById("btn-open-guide").onclick = openGuideModal;
    document.getElementById("btn-export-quick").onclick = () => {
      ui.libraryTab = "export";
      switchView("library");
    };

    document.getElementById("global-search-input").oninput = (e) => runGlobalSearch(e.target.value);

    // 点击遮罩关闭弹窗/抽屉
    ["concept-drawer-backdrop", "search-modal-backdrop", "guide-modal-backdrop"].forEach((id) => {
      const bd = document.getElementById(id);
      bd.addEventListener("click", (e) => {
        if (e.target === bd) bd.classList.remove("open");
      });
    });

    // 全局键盘快捷键
    window.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openGlobalSearch();
      } else if (!inInput && e.key === "/") {
        e.preventDefault();
        openGlobalSearch();
      } else if (e.key === "Escape") {
        ["concept-drawer-backdrop", "search-modal-backdrop", "guide-modal-backdrop"].forEach((id) => {
          document.getElementById(id).classList.remove("open");
        });
      } else if (!inInput && e.code === "Space" && ui.currentView === "library" && ui.libraryTab === "flashcards" && !ui.flashcardRevealed) {
        e.preventDefault();
        ui.flashcardRevealed = true;
        renderLibrary();
      }
    });

    renderActiveView();
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    switchView,
    openConceptDrawer,
    markLabDone
  };
})();

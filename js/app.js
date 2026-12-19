// SQL & PostgreSQL Academy — Interactive Application Controller
(function () {
  const I18N = window.ACADEMY_I18N;
  const LESSONS = window.ACADEMY_LESSONS;
  const GAMES = window.ACADEMY_GAMES;
  const BLUEPRINTS = window.ACADEMY_BLUEPRINTS;
  const LOGOS = window.ACADEMY_LOGOS;
  const BILLING = window.ACADEMY_BILLING;
  const SPEC = {"name":"SQL & PostgreSQL Academy","slug":"sql-postgres-academy","langShort":"SQL & Postgres","logoKey":"sql","nullType":"NULL","trackOrder":["foundations","joins_ctes","postgres_internals","production","llm","agentic","extensions"],"heroImg":"./assets/hero.jpg","accent":"#336791","accentLight":"#60a5fa","weatherTemplate":"WITH sensors(station, temp_c) AS (\n  VALUES ('Hill', __HILL__::int), ('Park', __PARK__::int), ('Lake', __LAKE__::int)\n)\nSELECT station, temp_c\nFROM sensors\nWHERE temp_c IS NOT NULL\nORDER BY temp_c DESC NULLS LAST;\n-- Warmest active station => __RESULT__","verifyCmd":"psql -f migrations.sql && pg_prove"};

  const PROGRESS_KEY = "sql_postgres_academy_progress_v1";
  const LANG_KEY = "sql_postgres_academy_lang_v1";
  const THEME_KEY = "sql_postgres_academy_theme_v1";

  const state = {
    lang: (() => { const u = new URLSearchParams(window.location.search).get("lang"); if (u && I18N[u]) return u; const s = localStorage.getItem(LANG_KEY); return s && I18N[s] ? s : "hu"; })(),
    theme: localStorage.getItem(THEME_KEY) || "dark",
    trackFilter: "all", searchQuery: "", activeLessonId: LESSONS[0].id, stepIdx: 0, playTimer: null, heroStepIdx: 0,
    arcadeTab: "weather", arcadeScore: 0, arcadeStreak: 0,
    gameIndex: { predict: 0, builder: 0, arena: 0, agentRouter: 0, mcpLab: 0 }, builderOrder: [],
    weather: { hill: { online: true, temp: -7 }, park: { online: true, temp: -2 }, lake: { online: false, temp: 0 } },
    activeBlueprintId: BLUEPRINTS[0].id, bpTab: "code", billingCycle: "annual",
    progress: (() => { try { const r = localStorage.getItem(PROGRESS_KEY); if (r) return JSON.parse(r); } catch (_) {} return { completed: [], xp: 0 }; })()
  };

  function saveProgress() { try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(state.progress)); } catch (_) {} }
  function t(path) { let cur = I18N[state.lang]; for (const p of path.split(".")) { if (cur && Object.prototype.hasOwnProperty.call(cur, p)) cur = cur[p]; else return path; } return cur; }
  function esc(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function highlightCode(line) {
    let h = esc(line);
    h = h.replace(new RegExp("(--.*)$", "g"), '<span class="cmt">$1</span>');
    h = h.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, '<span class="str">$1</span>');
    h = h.replace(new RegExp("\\b(SELECT|FROM|WHERE|AND|OR|NOT|IS|NULL|NULLS|LAST|FIRST|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|AS|IN|BETWEEN|CASE|WHEN|THEN|ELSE|END|WITH|RECURSIVE|CYCLE|SET|USING|JOIN|LEFT|INNER|FULL|OUTER|CROSS|LATERAL|ON|TRUE|FALSE|DISTINCT|UNION|ALL|EXCEPT|OVER|PARTITION|ROWS|PRECEDING|CURRENT|ROW|WINDOW|FILTER|INSERT|INTO|VALUES|CONFLICT|DO|UPDATE|DELETE|MERGE|MATCHED|RETURNING|CREATE|ALTER|DROP|TABLE|INDEX|VIEW|MATERIALIZED|REFRESH|CONCURRENTLY|FUNCTION|RETURNS|LANGUAGE|BEGIN|COMMIT|ROLLBACK|TRANSACTION|READ|ONLY|ISOLATION|LEVEL|LOCAL|FOR|SKIP|LOCKED|ENABLE|FORCE|SECURITY|POLICY|ROLE|GRANT|REVOKE|LISTEN|EXTENSION|EXISTS|CHECK|PRIMARY|KEY|UNIQUE|REFERENCES|DEFAULT|GENERATED|ALWAYS|IDENTITY|STORED|EXPLAIN|ANALYZE|BUFFERS|FORMAT|COPY|TEMP|LIKE|INCLUDING|DEFAULTS|TRIGGER|AFTER|BEFORE|EACH|EXECUTE|PUBLICATION|SERVER|FOREIGN|DATA|WRAPPER|IMPORT|SCHEMA|OPTIONS|SHOW|VALIDATE|CONSTRAINT|VALID|INCLUDE|EXCLUDED|COALESCE|DENSE_RANK|ROW_NUMBER|LAG|AVG|COUNT|MAX|MIN|ROUND|JSON_TABLE|PATH|COLUMNS|EMPTY)\\b", "g"), '<span class="kw">$1</span>');
    h = h.replace(new RegExp("\\b(INT|INTEGER|BIGINT|SMALLINT|NUMERIC|TEXT|UUID|TIMESTAMPTZ|TIMESTAMP|INTERVAL|JSONB|TSTZRANGE|BOOLEAN|tsvector|vector|regclass)\\b", "g"), '<span class="typ">$1</span>');
    return h;
  }

  function renderCodeLines(code, activeLine) {
    return code.split("\n").map((ln, idx) =>
      `<div class="${idx === activeLine ? "code-line active" : "code-line"}"><span class="line-num">${idx + 1}</span><span>${highlightCode(ln)}</span></div>`
    ).join("");
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.getElementById("themeToggle").textContent = state.theme === "dark" ? "☀" : "☾";
    try { localStorage.setItem(THEME_KEY, state.theme); } catch (_) {}
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { const v = t(el.getAttribute("data-i18n")); if (typeof v === "string") el.textContent = v; });
    document.getElementById("lessonSearch").placeholder = t("tracks.searchPlaceholder");
    document.getElementById("mentorInput").placeholder = t("workbench.mentorPlaceholder");
    document.getElementById("waitlistEmail").placeholder = t("pricing.emailPlaceholder");
    document.getElementById("couponInput").placeholder = t("pricing.couponPlaceholder");
    document.getElementById("certNameInput").placeholder = t("cert.namePlaceholder");
    document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b.dataset.lang === state.lang));
    updateHeaderStatus(); renderHeroStage(); renderVisualTracks(); renderTrackFilters();
    renderCurriculumGrid(); renderWorkbench(); renderArcadeTabs(); renderArcadeStage();
    renderAgenticStudio(); renderPricing(); renderEcosystem();
  }

  function updateHeaderStatus() {
    document.getElementById("xpDisplay").textContent = `⚡ ${state.progress.xp} XP`;
    const unlocked = BILLING.hasProAccess();
    const pill = document.getElementById("proStatusBtn");
    pill.textContent = unlocked ? "PRO UNLOCKED ✓" : "FREE · PRO ↗";
    pill.classList.toggle("unlocked", unlocked);
    const done = state.progress.completed.length;
    const pct = Math.round((done / LESSONS.length) * 100);
    document.getElementById("progressText").textContent = `${done} / ${LESSONS.length} ${t("tracks.completedOf")}`;
    document.getElementById("progressFill").style.width = `${pct}%`;
    document.getElementById("progressPct").textContent = `${pct}%`;
  }

  function renderHeroStage() {
    const lesson = LESSONS.find((l) => l.num === 45) || LESSONS[0];
    const step = lesson.steps[state.heroStepIdx % lesson.steps.length];
    document.getElementById("heroStepLabel").textContent = `${(state.heroStepIdx % lesson.steps.length) + 1} / ${lesson.steps.length}`;
    document.getElementById("heroCodeView").innerHTML = renderCodeLines(lesson.code, step.line);
    document.getElementById("heroExplainText").textContent = step.explain[state.lang];
    document.getElementById("heroTermPreview").textContent = step.out.length ? `> ${step.out[step.out.length - 1]}` : `> ${SPEC.verifyCmd}`;
  }

  function renderVisualTracks() {
    const tr = t("tracks.list");
    const keys = SPEC.trackOrder;
    const cards = [
      { filter: keys[0], img: "./assets/hero.jpg", tag: "1–18 · CORE", title: tr[keys[0]].name, desc: tr[keys[0]].desc, agentic: false },
      { filter: "production", img: "./assets/track-weather.jpg", tag: "26–45 · CAPSTONE", title: tr.production.name, desc: tr.production.desc, agentic: false },
      { filter: "agentic", img: "./assets/track-agentic.jpg", tag: "46–51 · AGENTIC AI", title: tr.agentic.name, desc: tr.agentic.desc, agentic: true },
      { filter: "extensions", img: "./assets/pro-vault.jpg", tag: "50–54 · PRO LABS", title: tr.extensions.name, desc: tr.extensions.desc, agentic: false }
    ];
    document.getElementById("visualTracksGrid").innerHTML = cards.map((c) => `
      <div class="visual-track-card ${c.agentic ? "agentic-card" : ""}" data-jump-track="${c.filter}">
        <div class="visual-track-img"><img src="${c.img}" alt="${esc(c.title)}" loading="lazy" /></div>
        <div class="visual-track-body">
          <span class="badge ${c.agentic ? "badge-agentic" : "badge-free"}" style="align-self:flex-start;">${c.tag}</span>
          <h3>${esc(c.title)}</h3>
          <p>${esc(c.desc)}</p>
        </div>
      </div>`).join("");
    document.querySelectorAll("[data-jump-track]").forEach((el) => el.addEventListener("click", () => {
      state.trackFilter = el.getAttribute("data-jump-track"); renderTrackFilters(); renderCurriculumGrid();
      document.getElementById("lessonGrid").scrollIntoView({ behavior: "smooth", block: "start" });
    }));
  }

  function renderTrackFilters() {
    const tr = t("tracks.list");
    const keys = ["all", ...SPEC.trackOrder];
    document.getElementById("trackFilterPills").innerHTML = keys.map((k) => {
      const label = k === "all" ? t("tracks.allTracks") : tr[k].name;
      return `<button class="pill ${k === "agentic" ? "teal-pill" : ""} ${state.trackFilter === k ? "active" : ""}" data-track="${k}" type="button">${esc(label)}</button>`;
    }).join("");
    document.querySelectorAll("[data-track]").forEach((btn) => btn.addEventListener("click", () => { state.trackFilter = btn.dataset.track; renderTrackFilters(); renderCurriculumGrid(); }));
  }

  function renderCurriculumGrid() {
    const q = state.searchQuery.trim().toLowerCase();
    const filtered = LESSONS.filter((l) => {
      if (state.trackFilter !== "all" && l.track !== state.trackFilter) return false;
      if (q && !`${l.title.hu} ${l.title.en} ${l.title.zh} ${l.summary[state.lang]} ${l.id} ${l.track}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const proUnlocked = BILLING.hasProAccess();
    document.getElementById("lessonGrid").innerHTML = filtered.map((l) => {
      const isDone = state.progress.completed.includes(l.id);
      const isAg = l.track === "agentic" || l.track === "llm";
      return `<button class="lesson-card ${isAg ? "is-agentic" : ""} ${l.id === state.activeLessonId ? "is-active" : ""}" data-open-lesson="${l.id}" type="button">
        <div class="lesson-card-top">
          <span class="lesson-num">#${String(l.num).padStart(2, "0")} · ${l.steps.length} ${t("tracks.stepCount")}</span>
          <span class="badges">
            ${isAg ? `<span class="badge badge-agentic">${t("tracks.agenticBadge")}</span>` : ""}
            ${l.tier === "pro" ? `<span class="badge badge-pro">${proUnlocked ? "PRO ✓" : "🔒 PRO"}</span>` : `<span class="badge badge-free">${t("tracks.freeBadge")}</span>`}
            ${isDone ? `<span class="badge badge-done">${t("tracks.doneBadge")}</span>` : ""}
          </span>
        </div>
        <h3>${esc(l.title[state.lang])}</h3>
        <p>${esc(l.summary[state.lang])}</p>
      </button>`;
    }).join("");
    document.querySelectorAll("[data-open-lesson]").forEach((btn) => btn.addEventListener("click", () => { openLesson(btn.getAttribute("data-open-lesson")); document.getElementById("workbench").scrollIntoView({ behavior: "smooth" }); }));
  }

  function openLesson(id) { stopAutoPlay(); state.activeLessonId = id; state.stepIdx = 0; renderCurriculumGrid(); renderWorkbench(); }
  function stopAutoPlay() { if (state.playTimer) { clearInterval(state.playTimer); state.playTimer = null; } }

  function renderWorkbench() {
    const lesson = LESSONS.find((l) => l.id === state.activeLessonId) || LESSONS[0];
    const isLocked = lesson.tier === "pro" && !BILLING.hasProAccess();
    const isDone = state.progress.completed.includes(lesson.id);
    document.getElementById("wbTitle").textContent = `${lesson.num}. ${lesson.title[state.lang]}`;
    document.getElementById("wbSummary").textContent = lesson.summary[state.lang];
    document.getElementById("wbEyebrow").className = (lesson.track === "agentic" || lesson.track === "llm") ? "eyebrow teal" : "eyebrow";
    document.getElementById("wbCompleteBtn").textContent = isDone ? t("workbench.completedLabel") : t("workbench.markComplete");
    document.getElementById("wbProGate").style.display = isLocked ? "block" : "none";
    document.getElementById("wbBody").style.display = isLocked ? "none" : "grid";
    if (isLocked) return;

    const step = lesson.steps[Math.min(state.stepIdx, lesson.steps.length - 1)];
    document.getElementById("wbStepCounter").textContent = `${state.stepIdx + 1} / ${lesson.steps.length}`;
    document.getElementById("wbCodeView").innerHTML = renderCodeLines(lesson.code, step.line);
    document.getElementById("wbStateChips").innerHTML = step.state.map((st) => `<span class="state-chip"><b>${esc(st.k)}:</b> ${esc(st.v)}</span>`).join("");
    document.getElementById("wbTerminalOut").textContent = step.out.length ? step.out.map((o) => `> ${o}`).join("\n") : "> (press Step →)";
    document.getElementById("wbExplainText").textContent = step.explain[state.lang];
    document.getElementById("wbAgenticNote").textContent = lesson.agenticNote[state.lang];
    document.getElementById("wbPlayToggle").textContent = state.playTimer ? t("workbench.btnPause") : t("workbench.btnPlay");

    const q = lesson.quiz;
    document.getElementById("wbQuizQuestion").textContent = q.q[state.lang];
    const fb = document.getElementById("wbQuizFeedback"); fb.style.display = "none";
    document.getElementById("wbQuizOptions").innerHTML = q.opts.map((opt, idx) => `<button class="quiz-opt" data-qidx="${idx}" type="button">${esc(opt[state.lang])}</button>`).join("");
    document.querySelectorAll("#wbQuizOptions .quiz-opt").forEach((btn) => btn.addEventListener("click", () => {
      const picked = Number(btn.dataset.qidx);
      document.querySelectorAll("#wbQuizOptions .quiz-opt").forEach((b) => b.classList.remove("correct", "wrong"));
      if (picked === q.ans) { btn.classList.add("correct"); fb.style.display = "block"; fb.style.color = "#4ade80"; fb.textContent = `${t("workbench.quizCorrect")} — ${q.exp[state.lang]}`; markLessonDone(lesson.id, 25); }
      else { btn.classList.add("wrong"); fb.style.display = "block"; fb.style.color = "#f87171"; fb.textContent = `${t("workbench.quizWrong")} ${q.exp[state.lang]}`; }
    }));

    const ma = t("workbench.mentorActions");
    document.getElementById("mentorQuickBtns").innerHTML = Object.entries(ma).map(([k, lbl]) => `<button class="pill" data-mentor-act="${k}" type="button">${esc(lbl)}</button>`).join("");
    document.querySelectorAll("[data-mentor-act]").forEach((btn) => btn.addEventListener("click", () => runMentor(btn.dataset.mentorAct, lesson)));
  }

  function markLessonDone(id, xp = 15) {
    if (!state.progress.completed.includes(id)) {
      state.progress.completed.push(id); state.progress.xp += xp; saveProgress(); updateHeaderStatus(); renderCurriculumGrid();
      document.getElementById("wbCompleteBtn").textContent = t("workbench.completedLabel");
    }
  }

  async function runMentor(modeOrPrompt, lesson) {
    const out = document.getElementById("mentorResponse");
    const byokUrl = document.getElementById("byokUrl").value.trim();
    const byokKey = document.getElementById("byokKey").value.trim();
    const byokModel = document.getElementById("byokModel").value.trim() || "gpt-4o-mini";
    if (byokUrl && modeOrPrompt.length > 10 && !["core", "agentic", "agentsMd", "audit"].includes(modeOrPrompt)) {
      out.textContent = "🤖 Connecting to BYOK endpoint...";
      try {
        const res = await fetch(byokUrl, {
          method: "POST", headers: { "Content-Type": "application/json", ...(byokKey ? { Authorization: `Bearer ${byokKey}` } : {}) },
          body: JSON.stringify({ model: byokModel, messages: [{ role: "system", content: `You are the ${SPEC.name} Mentor. Reply in ${state.lang}. Lesson: ${lesson.title[state.lang]}.\n${lesson.code}` }, { role: "user", content: modeOrPrompt }] })
        });
        const data = await res.json();
        if (data?.choices?.[0]?.message?.content) { out.textContent = `🤖 ${data.choices[0].message.content}`; return; }
      } catch (e) { out.textContent = `🤖 BYOK offline (${e.message}). Using built-in mentor:\n\n`; }
    }
    const resp = {
      core: { hu: `🤖 ${SPEC.langShort} magyarázat (${lesson.title.hu}):\n• ${lesson.summary.hu}\n• Futtasd lokálisan: ${SPEC.verifyCmd}`, en: `🤖 ${SPEC.langShort} Pattern (${lesson.title.en}):\n• ${lesson.summary.en}\n• Verify locally: ${SPEC.verifyCmd}`, zh: `🤖 ${SPEC.langShort} 核心解析（${lesson.title.zh}）：\n• ${lesson.summary.zh}\n• 本地校验：${SPEC.verifyCmd}` },
      agentic: { hu: `🤖 MCP / Ágens csomagolás (${lesson.id}):\n• ${lesson.agenticNote.hu}\n• Mindig validáld a JSON-RPC bemeneti sémát szigorúan, mielőtt a ${SPEC.langShort} függvény lefut!`, en: `🤖 MCP Tool Wrapper (${lesson.id}):\n• ${lesson.agenticNote.en}\n• Strictly validate JSON-RPC schemas before executing your ${SPEC.langShort} handler!`, zh: `🤖 MCP 工具封装（${lesson.id}）：\n• ${lesson.agenticNote.zh}\n• 执行 ${SPEC.langShort} 逻辑前务必严格校验 JSON-RPC Schema！` },
      agentsMd: { hu: `🤖 AGENTS.md szabály (${SPEC.name}):\n- Minden szerkesztés után kötelező: ${SPEC.verifyCmd}\n- Kezeld expliciten a ${SPEC.nullType} eseteket (sose helyettesítsd 0-val!).\n- Kontextus: ${lesson.agenticNote.hu}`, en: `🤖 AGENTS.md Rule (${SPEC.name}):\n- Always verify edits with: ${SPEC.verifyCmd}\n- Handle ${SPEC.nullType} explicitly (never substitute 0!).\n- Context: ${lesson.agenticNote.en}`, zh: `🤖 AGENTS.md 规范（${SPEC.name}）：\n- 每次修改必须运行：${SPEC.verifyCmd}\n- 显式处理 ${SPEC.nullType}，绝不用 0 代替缺失值！\n- 场景：${lesson.agenticNote.zh}` },
      audit: { hu: `🤖 Biztonsági & Hibakezelési Audit (${lesson.id}):\n• Ellenőrizd a hiányzó (${SPEC.nullType}) ágakat és az aszinkron időkorlátokat.\n• Futtass automatikus lintert és tesztet: ${SPEC.verifyCmd}`, en: `🤖 Safety & Error Audit (${lesson.id}):\n• Verify explicit ${SPEC.nullType} guards and strict timeout budgets.\n• Gate every agent patch with: ${SPEC.verifyCmd}`, zh: `🤖 安全与异常审计（${lesson.id}）：\n• 检查所有 ${SPEC.nullType} 分支与超时上限。\n• 每次补丁必须通过：${SPEC.verifyCmd}` }
    };
    out.textContent = resp[modeOrPrompt] ? resp[modeOrPrompt][state.lang] : `🤖 [${lesson.title[state.lang]}] ${lesson.agenticNote[state.lang]}\n\n→ Query: "${modeOrPrompt}"`;
  }

  function renderArcadeTabs() {
    const tabs = t("arcade.tabs");
    document.getElementById("arcadeTabs").innerHTML = Object.entries(tabs).map(([k, lbl]) =>
      `<button class="pill ${k === "agentRouter" || k === "mcpLab" ? "teal-pill" : ""} ${state.arcadeTab === k ? "active" : ""}" data-atab="${k}" type="button">${esc(lbl)}</button>`
    ).join("");
    document.querySelectorAll("[data-atab]").forEach((btn) => btn.addEventListener("click", () => { state.arcadeTab = btn.dataset.atab; renderArcadeTabs(); renderArcadeStage(); }));
    document.getElementById("arcadeScorePill").textContent = `🏆 ${state.arcadeScore}`;
    document.getElementById("arcadeStreakPill").textContent = `🔥 ${state.arcadeStreak}`;
  }

  function renderArcadeStage() {
    const stage = document.getElementById("arcadeStage");
    if (state.arcadeTab === "weather") return renderWeatherDesk(stage);
    if (state.arcadeTab === "builder") return renderCodeBuilder(stage);
    return renderQuizGame(stage, state.arcadeTab);
  }

  function renderWeatherDesk(stage) {
    const w = state.weather, wt = t("arcade.weather");
    const stations = [{ key: "hill", label: wt.hill, name: "Hill" }, { key: "park", label: wt.park, name: "Park" }, { key: "lake", label: wt.lake, name: "Lake" }];
    const active = stations.filter((s) => w[s.key].online).map((s) => ({ label: s.label, name: s.name, temp: w[s.key].temp }));
    active.sort((a, b) => a.temp - b.temp);
    const winner = active.length ? active[active.length - 1] : null;
    const hVal = w.hill.online ? String(w.hill.temp) : SPEC.nullType;
    const pVal = w.park.online ? String(w.park.temp) : SPEC.nullType;
    const lVal = w.lake.online ? String(w.lake.temp) : SPEC.nullType;
    const wOut = winner ? `${winner.name} (${winner.temp}°C)` : SPEC.nullType;
    const liveCode = SPEC.weatherTemplate.replace("__HILL__", hVal).replace("__PARK__", pVal).replace("__LAKE__", lVal).replace("__RESULT__", wOut);

    stage.innerHTML = `
      <div style="margin-bottom:20px;">
        <h3 style="margin:0 0 6px; font-size:22px; font-weight:500;">${esc(wt.title)}</h3>
        <p style="margin:0 0 14px; color:var(--color-muted); font-size:14.5px;">${esc(wt.desc)}</p>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button class="pill" data-wp="cold" type="button">${esc(wt.presetCold)}</button>
          <button class="pill" data-wp="tie" type="button">${esc(wt.presetTie)}</button>
          <button class="pill" data-wp="zero" type="button">${esc(wt.presetZero)}</button>
          <button class="pill teal-pill" data-wp="outage" type="button">${esc(wt.presetOutage)}</button>
        </div>
      </div>
      <div class="weather-grid">
        <div>${stations.map((s) => { const st = w[s.key]; return `
          <div class="sensor-card">
            <div class="sensor-head">
              <strong>${esc(s.label)}</strong>
              <div style="display:flex; align-items:center; gap:10px;">
                <span class="mono" style="font-size:13px; color:${st.online ? "var(--color-ember-light)" : "var(--color-subtle)"};">${st.online ? st.temp + "°C" : SPEC.nullType}</span>
                <button class="pill ${st.online ? "active" : ""}" data-wt="${s.key}" type="button">${st.online ? esc(wt.online) : esc(wt.offline)}</button>
              </div>
            </div>
            <input class="sensor-slider" type="range" min="-20" max="40" value="${st.temp}" ${st.online ? "" : "disabled"} data-ws="${s.key}" />
          </div>`; }).join("")}</div>
        <div>
          <div class="winner-banner ${winner ? "" : "outage"}">
            <div class="mono" style="font-size:11px; text-transform:uppercase; color:var(--color-muted);">${esc(wt.winnerLabel)}</div>
            <div style="font-size:22px; font-weight:500; margin-top:4px;">${winner ? `${esc(winner.label)} · ${winner.temp}°C` : esc(wt.noData)}</div>
          </div>
          <div class="code-viewer" style="border-radius:8px; border:1px solid var(--color-rule);">${renderCodeLines(liveCode, liveCode.split("\n").length - 1)}</div>
          <p style="margin:12px 0 0; font-size:13px; color:var(--color-muted);">💡 ${esc(wt.bugNote)}</p>
        </div>
      </div>`;
    stage.querySelectorAll("[data-wt]").forEach((b) => b.addEventListener("click", () => { state.weather[b.dataset.wt].online = !state.weather[b.dataset.wt].online; renderArcadeStage(); }));
    stage.querySelectorAll("[data-ws]").forEach((sl) => sl.addEventListener("input", () => { state.weather[sl.dataset.ws].temp = Number(sl.value); renderArcadeStage(); }));
    stage.querySelectorAll("[data-wp]").forEach((b) => b.addEventListener("click", () => {
      const p = b.dataset.wp;
      if (p === "cold") state.weather = { hill: { online: true, temp: -7 }, park: { online: true, temp: -2 }, lake: { online: false, temp: 0 } };
      if (p === "tie") state.weather = { hill: { online: true, temp: 18 }, park: { online: true, temp: 18 }, lake: { online: true, temp: 12 } };
      if (p === "zero") state.weather = { hill: { online: true, temp: 0 }, park: { online: true, temp: -4 }, lake: { online: false, temp: 0 } };
      if (p === "outage") state.weather = { hill: { online: false, temp: 0 }, park: { online: false, temp: 0 }, lake: { online: false, temp: 0 } };
      renderArcadeStage();
    }));
  }

  function renderCodeBuilder(stage) {
    const idx = state.gameIndex.builder % GAMES.builder.length;
    const item = GAMES.builder[idx];
    if (state.builderOrder.length !== item.correctLines.length) state.builderOrder = [...item.scrambledOrder];
    stage.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h3 style="margin:0; font-size:20px; font-weight:500;">${esc(item.title[state.lang])} (${idx + 1}/${GAMES.builder.length})</h3>
        <button class="btn-secondary btn-sm" id="cbNext" type="button">${esc(t("arcade.nextChallenge"))} →</button>
      </div>
      ${state.builderOrder.map((orig, pos) => `<div class="builder-row"><span>${highlightCode(item.correctLines[orig])}</span><div style="display:flex; gap:6px;"><button class="btn-secondary btn-sm" data-up="${pos}" type="button">↑</button><button class="btn-secondary btn-sm" data-dn="${pos}" type="button">↓</button></div></div>`).join("")}
      <div style="display:flex; gap:10px; margin-top:14px; align-items:center; flex-wrap:wrap;">
        <button class="btn-primary btn-sm" id="cbCheck" type="button">${esc(t("arcade.checkAnswer"))}</button>
        <span style="font-size:13px; color:var(--color-muted);">💡 ${esc(item.hint[state.lang])}</span>
      </div><div id="cbRes" style="margin-top:12px; font-size:14px;"></div>`;
    stage.querySelectorAll("[data-up]").forEach((b) => b.addEventListener("click", () => { const p = Number(b.dataset.up); if (p > 0) { [state.builderOrder[p-1], state.builderOrder[p]] = [state.builderOrder[p], state.builderOrder[p-1]]; renderArcadeStage(); } }));
    stage.querySelectorAll("[data-dn]").forEach((b) => b.addEventListener("click", () => { const p = Number(b.dataset.dn); if (p < state.builderOrder.length - 1) { [state.builderOrder[p+1], state.builderOrder[p]] = [state.builderOrder[p], state.builderOrder[p+1]]; renderArcadeStage(); } }));
    document.getElementById("cbCheck").addEventListener("click", () => {
      const ok = state.builderOrder.every((v, i) => v === i);
      const r = document.getElementById("cbRes");
      if (ok) { state.arcadeScore += 20; state.arcadeStreak += 1; state.progress.xp += 20; saveProgress(); updateHeaderStatus(); renderArcadeTabs(); r.style.color = "#4ade80"; r.textContent = "✓ Perfect order! +20 XP"; }
      else { state.arcadeStreak = 0; renderArcadeTabs(); r.style.color = "#f87171"; r.textContent = "✕ Not quite right yet — check declaration order!"; }
    });
    document.getElementById("cbNext").addEventListener("click", () => { state.gameIndex.builder += 1; state.builderOrder = []; renderArcadeStage(); });
  }

  function renderQuizGame(stage, kind) {
    const bank = GAMES[kind] || GAMES.predict;
    const idx = (state.gameIndex[kind] || 0) % bank.length;
    const item = bank[idx];
    const promptText = item.prompt ? item.prompt[state.lang] : (item.scenario ? item.scenario[state.lang] : (item.question ? item.question[state.lang] : ""));
    stage.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h3 style="margin:0; font-size:20px; font-weight:500;">${esc(item.title ? item.title[state.lang] : t("arcade.tabs." + kind))} (${idx + 1}/${bank.length})</h3>
        <button class="btn-secondary btn-sm" id="qgNext" type="button">${esc(t("arcade.nextChallenge"))} →</button>
      </div>
      ${promptText ? `<p style="margin:0 0 14px; font-size:15px;">${esc(promptText)}</p>` : ""}
      ${item.code ? `<div class="code-viewer" style="border-radius:8px; margin-bottom:16px; border:1px solid var(--color-rule);">${renderCodeLines(item.code, -1)}</div>` : ""}
      <div class="quiz-options">${item.options.map((o, i) => `<button class="quiz-opt" data-go="${i}" type="button">${esc(typeof o === "string" ? o : o[state.lang])}</button>`).join("")}</div>
      <div id="qgFb" style="margin-top:14px; font-size:14px;"></div>`;
    stage.querySelectorAll("[data-go]").forEach((btn) => btn.addEventListener("click", () => {
      const picked = Number(btn.dataset.go), fb = document.getElementById("qgFb");
      stage.querySelectorAll("[data-go]").forEach((b) => b.classList.remove("correct", "wrong"));
      if (picked === item.answer) { btn.classList.add("correct"); state.arcadeScore += 15; state.arcadeStreak += 1; state.progress.xp += 15; saveProgress(); updateHeaderStatus(); renderArcadeTabs(); fb.style.color = "#4ade80"; fb.textContent = `✓ +15 XP — ${item.explain[state.lang]}`; }
      else { btn.classList.add("wrong"); state.arcadeStreak = 0; renderArcadeTabs(); fb.style.color = "#f87171"; fb.textContent = `✕ ${item.explain[state.lang]}`; }
    }));
    document.getElementById("qgNext").addEventListener("click", () => { state.gameIndex[kind] = (state.gameIndex[kind] || 0) + 1; renderArcadeStage(); });
  }

  function renderAgenticStudio() {
    const proUnlocked = BILLING.hasProAccess();
    document.getElementById("blueprintList").innerHTML = BLUEPRINTS.map((bp) => `
      <button class="blueprint-item ${bp.id === state.activeBlueprintId ? "active" : ""}" data-bp="${bp.id}" type="button">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <span class="badge ${bp.tier === "pro" ? "badge-pro" : "badge-agentic"}">${esc(bp.tag)}</span>
          ${bp.tier === "pro" ? `<span class="mono" style="font-size:11px; color:#fbbf24;">${proUnlocked ? "PRO ✓" : "🔒 PRO"}</span>` : ""}
        </div>
        <strong style="display:block; font-size:15px; font-weight:500; margin-bottom:4px;">${esc(bp.title[state.lang])}</strong>
        <span style="font-size:12.5px; color:var(--color-muted);">${esc(bp.summary[state.lang])}</span>
      </button>`).join("");
    document.querySelectorAll("[data-bp]").forEach((btn) => btn.addEventListener("click", () => { state.activeBlueprintId = btn.dataset.bp; renderAgenticStudio(); }));

    const bp = BLUEPRINTS.find((b) => b.id === state.activeBlueprintId) || BLUEPRINTS[0];
    document.getElementById("bpWindowTitle").textContent = `${bp.id} · ${bp.tag}`;
    const tabs = [{ id: "code", lbl: t("agenticStudio.tabCode") }, { id: "manifest", lbl: t("agenticStudio.tabManifest") }, { id: "agents", lbl: t("agenticStudio.tabAgents") }, { id: "flow", lbl: t("agenticStudio.tabArch") }];
    document.getElementById("bpTabs").innerHTML = tabs.map((tb) => `<button class="bp-tab ${state.bpTab === tb.id ? "active" : ""}" data-bpt="${tb.id}" type="button">${esc(tb.lbl)}</button>`).join("");
    document.querySelectorAll("[data-bpt]").forEach((b) => b.addEventListener("click", () => { state.bpTab = b.dataset.bpt; renderAgenticStudio(); }));

    const area = document.getElementById("bpContentArea");
    if (bp.tier === "pro" && !proUnlocked) {
      area.innerHTML = `<div style="padding:36px; text-align:center;"><span class="badge badge-pro">PRO BLUEPRINT</span><h4 style="margin:12px 0 8px; font-size:20px;">${esc(bp.title[state.lang])}</h4><p style="color:var(--color-muted); max-width:460px; margin:0 auto 18px;">${esc(t("agenticStudio.proKitNote"))}</p><button class="btn-primary btn-sm" id="bpUnlock" type="button">${esc(t("workbench.proUnlockBtn"))}</button></div>`;
      document.getElementById("bpUnlock").addEventListener("click", () => document.getElementById("upgradeModal").classList.add("open"));
      return;
    }
    if (state.bpTab === "flow") area.innerHTML = `<div class="flow-steps">${bp.flow[state.lang].map((s) => `<div class="flow-step-box">${esc(s)}</div>`).join("")}</div>`;
    else area.innerHTML = `<div class="code-viewer">${renderCodeLines(state.bpTab === "manifest" ? bp.manifest : (state.bpTab === "agents" ? bp.agentsMd : bp.code), -1)}</div>`;
  }

  function renderPricing() {
    const unlocked = BILLING.hasProAccess();
    document.getElementById("founderPreviewCheckbox").checked = BILLING.getState().founderPreview;
    const fst = document.getElementById("founderStateText");
    fst.textContent = unlocked ? t("pricing.founderActive") : t("pricing.founderInactive");
    fst.style.color = unlocked ? "var(--color-teal-signal)" : "var(--color-muted)";
    document.getElementById("billMonthly").classList.toggle("active", state.billingCycle === "monthly");
    document.getElementById("billAnnual").classList.toggle("active", state.billingCycle === "annual");
    document.getElementById("planGrid").innerHTML = [["free", false], ["pro", true], ["team", false]].map(([key, rec]) => {
      const p = t(`pricing.plans.${key}`);
      return `<div class="plan-card ${rec ? "recommended" : ""}">
        <div><div style="display:flex; justify-content:space-between; align-items:center;"><strong style="font-size:18px; font-weight:500;">${esc(p.name)}</strong>${p.badge ? `<span class="badge badge-pro">${esc(p.badge)}</span>` : ""}</div><p style="margin:6px 0 0; font-size:13px; color:var(--color-muted);">${esc(p.audience)}</p></div>
        <div><span class="plan-price">${esc(state.billingCycle === "annual" ? p.priceYr : p.priceMo)}</span> <span style="font-size:13px; color:var(--color-muted);">${esc(p.period)}</span></div>
        <button class="plan-action" data-plan="${key}" type="button">${esc(p.cta)}</button>
        <div style="font-size:12px; color:var(--color-subtle);">${esc(p.helper)}</div>
        <hr style="border:0; border-top:1px solid var(--color-rule); margin:0;" />
        <ul class="plan-features">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      </div>`;
    }).join("");
    document.querySelectorAll("[data-plan]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.plan === "free") document.getElementById("curriculum").scrollIntoView({ behavior: "smooth" });
      else document.getElementById("upgradeModal").classList.add("open");
    }));
    const rows = [
      ["Core Curriculum (49 free lessons)", "✓", "✓", "✓"],
      ["Trilingual UI (HU / EN / 中文)", "✓", "✓", "✓"],
      ["Weather Desk & 6 Playable Arcade Labs", "✓", "✓", "✓"],
      ["Pro Agentic & Industrial Labs (50–54)", "—", "✓", "✓"],
      ["Verified Trilingual SVG Certificate", "—", "✓", "✓"],
      ["All 23 NGD Polyglot Academies (1,242 lessons)", "—", "Single", "✓ All 23"]
    ];
    document.getElementById("compareTable").innerHTML = `<thead><tr><th>Capability</th><th>Community</th><th>Pro Builder</th><th>All-Access / Team</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td style="color:var(--color-ember-light);">${r[2]}</td><td style="color:var(--color-teal-signal);">${r[3]}</td></tr>`).join("")}</tbody>`;
  }

  function renderEcosystem() {
    const orgs = [
  {
    "logo": "sql",
    "name": "PostgreSQL 17 Docs",
    "desc": "Official PostgreSQL Documentation",
    "url": "https://www.postgresql.org/docs/17/"
  },
  {
    "logo": "sql",
    "name": "pgvector",
    "desc": "Open-Source Vector Similarity for Postgres",
    "url": "https://github.com/pgvector/pgvector"
  },
  {
    "logo": "sql",
    "name": "pgTAP",
    "desc": "Unit Testing Suite for PostgreSQL",
    "url": "https://pgtap.org/"
  },
  {
    "logo": "mcp",
    "name": "Model Context Protocol",
    "desc": "Open Agent Tool Standard",
    "url": "https://modelcontextprotocol.io/"
  },
  {
    "logo": "anthropic",
    "name": "Anthropic Claude",
    "desc": "Agentic Coding & SDKs",
    "url": "https://www.anthropic.com/"
  },
  {
    "logo": "openai",
    "name": "OpenAI",
    "desc": "Streaming & Tool Calling",
    "url": "https://platform.openai.com/"
  },
  {
    "logo": "stripe",
    "name": "Stripe Billing",
    "desc": "Paid Launch Checkout & Webhooks",
    "url": "https://stripe.com/"
  },
  {
    "logo": "figma",
    "name": "Figma Master System",
    "desc": "23-Academy Design System",
    "url": "https://www.figma.com/design/2KggXbUqRTNK3Gy30DyN2b"
  },
  {
    "logo": "refero",
    "name": "Refero Design",
    "desc": "Visual Taste & Craft",
    "url": "https://refero.design/"
  },
  {
    "logo": "atlas",
    "name": "NGD Atlas 2026 Catalog",
    "desc": "All 23 Coding Academies & 150+ Products",
    "url": "https://ngdgabi.github.io/ngd-product-catalog/"
  },
  {
    "logo": "github",
    "name": "GitHub Repository",
    "desc": "ngdgabi/sql-postgres-academy",
    "url": "https://github.com/ngdgabi/sql-postgres-academy"
  }
];
    document.getElementById("ecosystemGrid").innerHTML = orgs.map((o) => `<a class="org-card" href="${o.url}" target="_blank" rel="noopener"><span class="org-logo">${LOGOS[o.logo] || LOGOS.atlas}</span><span class="org-meta"><b>${esc(o.name)}</b><span>${esc(o.desc)}</span></span></a>`).join("");
    const socials = [
      { logo: "github", name: "GitHub", url: `https://github.com/ngdgabi/${SPEC.slug}` },
      { logo: "atlas", name: "NGD Atlas", url: "https://ngdgabi.github.io/ngd-product-catalog/" },
      { logo: "youtube", name: "YouTube", url: "https://www.youtube.com/" },
      { logo: "discord", name: "Discord", url: "https://discord.com/" },
      { logo: "linkedin", name: "LinkedIn", url: "https://www.linkedin.com/" }
    ];
    document.getElementById("footerSocials").innerHTML = socials.map((s) => `<a class="social-pill" href="${s.url}" target="_blank" rel="noopener" title="${s.name}">${LOGOS[s.logo]}</a>`).join("");
    document.getElementById("footerOrgLinks").innerHTML = socials.map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${LOGOS[s.logo]} <span>${s.name}</span></a></li>`).join("");
  }

  function downloadCert() {
    if (!BILLING.hasProAccess()) { document.getElementById("upgradeModal").classList.add("open"); return; }
    const name = document.getElementById("certNameInput").value.trim() || `${SPEC.name} Builder`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#0d1117"/><rect x="36" y="36" width="1128" height="728" fill="#141923" stroke="${SPEC.accent}" stroke-width="2"/><text x="600" y="150" fill="${SPEC.accentLight}" font-family="monospace" font-size="20" text-anchor="middle" letter-spacing="6">${SPEC.name.toUpperCase()} · HU / EN / 中文</text><text x="600" y="240" fill="#fafafa" font-family="sans-serif" font-size="48" font-weight="600" text-anchor="middle">Certificate of Completion</text><text x="600" y="330" fill="#bebebe" font-family="sans-serif" font-size="22" text-anchor="middle">Awarded for ${SPEC.langShort} &amp; Agentic AI Engineering to</text><text x="600" y="425" fill="#fafafa" font-family="sans-serif" font-size="54" font-weight="500" text-anchor="middle">${esc(name)}</text><line x1="300" y1="460" x2="900" y2="460" stroke="#14b8a6" stroke-width="2"/><text x="600" y="530" fill="#5eead4" font-family="monospace" font-size="20" text-anchor="middle">Progress: ${state.progress.completed.length}/54 Lessons · ${state.progress.xp} XP · ${new Date().toISOString().slice(0,10)}</text><text x="600" y="670" fill="#8b8b8b" font-family="monospace" font-size="16" text-anchor="middle">NGD ATLAS 2026 VERIFIED · github.com/ngdgabi/${SPEC.slug}</text></svg>`;
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })); a.download = `${SPEC.slug}-certificate.svg`; a.click();
  }

  function init() {
    document.getElementById("brandLogoSlot").innerHTML = LOGOS[SPEC.logoKey] || LOGOS.atlas;
    document.getElementById("footerLogoSlot").innerHTML = LOGOS[SPEC.logoKey] || LOGOS.atlas;
    applyTheme(); applyI18n();
    document.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", () => { state.lang = b.dataset.lang; try { localStorage.setItem(LANG_KEY, state.lang); } catch (_) {} applyI18n(); }));
    document.getElementById("themeToggle").addEventListener("click", () => { state.theme = state.theme === "dark" ? "light" : "dark"; applyTheme(); });
    document.getElementById("heroStartBtn").addEventListener("click", () => { openLesson(LESSONS[0].id); document.getElementById("workbench").scrollIntoView({ behavior: "smooth" }); });
    document.getElementById("heroStepBtn").addEventListener("click", () => { state.heroStepIdx += 1; renderHeroStage(); });
    document.getElementById("heroOpenWeatherBtn").addEventListener("click", () => { state.arcadeTab = "weather"; renderArcadeTabs(); renderArcadeStage(); document.getElementById("arcade").scrollIntoView({ behavior: "smooth" }); });
    document.getElementById("lessonSearch").addEventListener("input", (e) => { state.searchQuery = e.target.value; renderCurriculumGrid(); });
    document.getElementById("exportProgressBtn").addEventListener("click", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(state.progress, null, 2)], { type: "application/json" })); a.download = `${SPEC.slug}-progress.json`; a.click(); });
    document.getElementById("resetProgressBtn").addEventListener("click", () => { state.progress = { completed: [], xp: 0 }; saveProgress(); updateHeaderStatus(); renderCurriculumGrid(); renderWorkbench(); });
    document.getElementById("wbStepNext").addEventListener("click", () => { const l = LESSONS.find((x) => x.id === state.activeLessonId); state.stepIdx = (state.stepIdx + 1) % l.steps.length; renderWorkbench(); });
    document.getElementById("wbStepBack").addEventListener("click", () => { const l = LESSONS.find((x) => x.id === state.activeLessonId); state.stepIdx = (state.stepIdx - 1 + l.steps.length) % l.steps.length; renderWorkbench(); });
    document.getElementById("wbResetSteps").addEventListener("click", () => { stopAutoPlay(); state.stepIdx = 0; renderWorkbench(); });
    document.getElementById("wbPlayToggle").addEventListener("click", () => {
      if (state.playTimer) { stopAutoPlay(); renderWorkbench(); }
      else { const l = LESSONS.find((x) => x.id === state.activeLessonId); state.playTimer = setInterval(() => { state.stepIdx = (state.stepIdx + 1) % l.steps.length; renderWorkbench(); }, 1650); renderWorkbench(); }
    });
    document.getElementById("wbCopyBtn").addEventListener("click", () => { const l = LESSONS.find((x) => x.id === state.activeLessonId); navigator.clipboard?.writeText(l.code); const b = document.getElementById("wbCopyBtn"); b.textContent = t("workbench.copied"); setTimeout(() => { b.textContent = t("workbench.btnCopy"); }, 1200); });
    document.getElementById("wbPrevLesson").addEventListener("click", () => { const i = LESSONS.findIndex((x) => x.id === state.activeLessonId); openLesson(LESSONS[(i - 1 + LESSONS.length) % LESSONS.length].id); });
    document.getElementById("wbNextLesson").addEventListener("click", () => { const i = LESSONS.findIndex((x) => x.id === state.activeLessonId); openLesson(LESSONS[(i + 1) % LESSONS.length].id); });
    document.getElementById("wbCompleteBtn").addEventListener("click", () => markLessonDone(state.activeLessonId, 15));
    document.getElementById("wbOpenUpgradeBtn").addEventListener("click", () => document.getElementById("upgradeModal").classList.add("open"));
    document.getElementById("mentorSendBtn").addEventListener("click", () => { const inp = document.getElementById("mentorInput"); if (!inp.value.trim()) return; runMentor(inp.value.trim(), LESSONS.find((x) => x.id === state.activeLessonId)); inp.value = ""; });
    document.getElementById("bpCopyBtn").addEventListener("click", () => { const bp = BLUEPRINTS.find((b) => b.id === state.activeBlueprintId); navigator.clipboard?.writeText(state.bpTab === "manifest" ? bp.manifest : (state.bpTab === "agents" ? bp.agentsMd : bp.code)); const b = document.getElementById("bpCopyBtn"); b.textContent = t("workbench.copied"); setTimeout(() => { b.textContent = t("agenticStudio.copySnippet"); }, 1200); });
    document.getElementById("billMonthly").addEventListener("click", () => { state.billingCycle = "monthly"; renderPricing(); });
    document.getElementById("billAnnual").addEventListener("click", () => { state.billingCycle = "annual"; renderPricing(); });
    document.getElementById("founderPreviewCheckbox").addEventListener("change", (e) => { BILLING.setFounderPreview(e.target.checked); updateHeaderStatus(); renderCurriculumGrid(); renderWorkbench(); renderAgenticStudio(); renderPricing(); });
    document.getElementById("proStatusBtn").addEventListener("click", () => document.getElementById("upgradeModal").classList.add("open"));
    document.getElementById("footerOpenModalLink").addEventListener("click", (e) => { e.preventDefault(); document.getElementById("upgradeModal").classList.add("open"); });
    document.getElementById("modalCloseBtn").addEventListener("click", () => document.getElementById("upgradeModal").classList.remove("open"));
    document.getElementById("upgradeModal").addEventListener("click", (e) => { if (e.target.id === "upgradeModal") document.getElementById("upgradeModal").classList.remove("open"); });
    document.getElementById("applyCouponBtn").addEventListener("click", () => {
      const hit = BILLING.validateCoupon(document.getElementById("couponInput").value);
      const st = document.getElementById("couponStatus");
      st.style.color = hit ? "#4ade80" : "#f87171";
      st.textContent = hit ? `✓ ${t("pricing.couponApplied")} (${hit.label})` : t("pricing.couponInvalid");
    });
    document.getElementById("joinWaitlistBtn").addEventListener("click", async () => { await BILLING.startCheckout("pro", state.billingCycle, document.getElementById("waitlistEmail").value.trim() || "early@ngdatlas.com"); document.getElementById("waitlistFeedback").textContent = `✓ ${t("pricing.waitlistSuccess")}`; });
    document.getElementById("unlockDemoBtn").addEventListener("click", () => { BILLING.setFounderPreview(true); updateHeaderStatus(); renderCurriculumGrid(); renderWorkbench(); renderAgenticStudio(); renderPricing(); document.getElementById("upgradeModal").classList.remove("open"); });
    document.getElementById("certDownloadBtn").addEventListener("click", downloadCert);
  }
  document.addEventListener("DOMContentLoaded", init);
})();

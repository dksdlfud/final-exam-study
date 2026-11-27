(function () {
  const EXAM_RECORDS_KEY = "study-exam-records-v1";
  const INK_STORE_KEY = "study-exam-ink-v1";
  const CIRCLED = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧"];

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  // Material Ripple Feedback
  document.addEventListener("pointerdown", (e) => {
    const target = e.target.closest(".pill-btn, .exam-choice:not(.exam-choice-head), .exam-num, .view-btn, .draw-tool-btn, .draw-size-btn, .exam-back-btn");
    if (!target || target.disabled) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.35;
    const span = document.createElement("span");
    span.className = "m3-ripple";
    span.style.width = span.style.height = `${size}px`;
    span.style.left = `${e.clientX - rect.left - size / 2}px`;
    span.style.top = `${e.clientY - rect.top - size / 2}px`;
    target.appendChild(span);
    span.addEventListener("animationend", () => span.remove(), { once: true });
  });

  // Parse URL params: ?subject=english&set=u7-n1&view=sheet
  const params = new URLSearchParams(window.location.search);
  const subjectId = params.get("subject") || "english";
  const setId = params.get("set") || "";
  const initialView = params.get("view") === "sheet" ? "sheet" : "single";

  const sets = (window.QUIZ_SETS && window.QUIZ_SETS[subjectId]) || [];
  const activeSet = sets.find((s) => s.id === setId) || sets[0];

  const mainEl = document.getElementById("exam-main");
  const titleEl = document.getElementById("exam-title");
  const backLink = document.getElementById("exam-back-link");
  const viewSingleBtn = document.getElementById("btn-view-single");
  const viewSheetBtn = document.getElementById("btn-view-sheet");
  const drawToggleBtn = document.getElementById("btn-draw-toggle");
  const drawToolbar = document.getElementById("draw-toolbar");
  const timerPill = document.getElementById("timer-pill");
  const timerValEl = document.getElementById("timer-value");
  const timerModeEl = document.getElementById("timer-mode");
  const timerToggleBtn = document.getElementById("btn-timer-toggle");
  const submitBtn = document.getElementById("btn-exam-submit");

  backLink.href = `./index.html#${subjectId}/quiz`;

  if (!activeSet) {
    titleEl.textContent = "시험을 찾을 수 없습니다";
    submitBtn.style.display = "none";
    mainEl.innerHTML = `
      <div class="empty-state-panel">
        <h2 class="empty-title">선택한 시험 세트가 없습니다.</h2>
      </div>`;
    return;
  }

  titleEl.textContent = `${activeSet.unit} · ${activeSet.title}`;
  document.title = `${activeSet.title} | 실전 시험`;

  const questions = activeSet.questions;
  const inkStore = loadJson(INK_STORE_KEY, {});

  const state = {
    view: initialView, // 'single' | 'sheet'
    idx: 0,
    navDir: "fade", // 'next' | 'prev' | 'fade' | 'none'
    justSubmitted: false,
    answers: {}, // idx -> number[]
    essayAnswers: {}, // idx -> string
    essayGrades: {}, // idx -> boolean (true=O, false=X)
    submitted: false,
    wrongOnly: false,
    // Timer
    mode: "up",
    elapsed: 0,
    limitSec: 0,
    paused: false,
    // Drawing
    drawMode: false,
    tool: "pen", // 'pen' | 'highlighter' | 'eraser'
    color: "#eef1f6",
    size: 3.5
  };

  function nl2br(s) {
    return String(s || "").replace(/\n/g, "<br>");
  }

  function stripHtml(s) {
    return String(s || "").replace(/<[^>]+>/g, " ");
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const r = String(s % 60).padStart(2, "0");
    return `${m}:${r}`;
  }

  function isAnswered(qIdx) {
    const q = questions[qIdx];
    if (q.essay || !(q.choices && q.choices.length)) {
      return Boolean((state.essayAnswers[qIdx] || "").trim()) || getStrokes(getInkKey(qIdx)).length > 0;
    }
    return (state.answers[qIdx] || []).length > 0;
  }

  function isCorrect(qIdx) {
    const q = questions[qIdx];
    if (q.essay || !(q.choices && q.choices.length)) {
      return state.essayGrades[qIdx] !== false;
    }
    const picked = (state.answers[qIdx] || []).slice().sort((a, b) => a - b);
    const ans = (q.answer || []).slice().sort((a, b) => a - b);
    if (!ans.length) return true;
    return picked.length === ans.length && picked.every((v, i) => v === ans[i]);
  }

  function isMultiQuestion(q) {
    return (q.answer || []).length > 1 || /모두|두\s*개/.test(stripHtml(q.stem));
  }

  /* ---------- Timer ---------- */
  function updateTimerDisplay() {
    if (state.mode === "up") {
      timerValEl.textContent = formatSec(state.elapsed);
      timerPill.classList.remove("is-warning");
    } else {
      const remain = Math.max(0, state.limitSec - state.elapsed);
      timerValEl.textContent = formatSec(remain);
      timerPill.classList.toggle("is-warning", remain <= 60 && !state.submitted);
      if (remain === 0 && !state.submitted) {
        submitExam(true);
      }
    }
  }

  setInterval(() => {
    if (state.paused || state.submitted) return;
    state.elapsed += 1;
    updateTimerDisplay();
  }, 1000);

  timerModeEl.addEventListener("change", () => {
    if (state.submitted) return;
    state.mode = timerModeEl.value;
    state.limitSec = state.mode === "up" ? 0 : Number(state.mode) * 60;
    state.elapsed = 0;
    updateTimerDisplay();
  });

  timerToggleBtn.addEventListener("click", () => {
    if (state.submitted) return;
    state.paused = !state.paused;
    timerToggleBtn.textContent = state.paused ? "▶" : "❚❚";
  });

  /* ---------- View Switcher (한 문제씩 / 시험지) ---------- */
  function syncViewButtons() {
    const isSheet = state.view === "sheet";
    viewSingleBtn.setAttribute("aria-selected", isSheet ? "false" : "true");
    viewSheetBtn.setAttribute("aria-selected", isSheet ? "true" : "false");
    mainEl.classList.toggle("is-sheet-mode", isSheet);
  }

  viewSingleBtn.addEventListener("click", () => {
    if (state.view === "single") return;
    state.view = "single";
    state.navDir = "fade";
    render();
  });

  viewSheetBtn.addEventListener("click", () => {
    if (state.view === "sheet") return;
    state.view = "sheet";
    state.navDir = "fade";
    render();
  });

  /* ---------- Drawing / Handwriting Engine (per-question canvas, shared across single & sheet) ---------- */
  let mountedCanvases = []; // [{ stage, canvas, key, redraw }]
  let lastInkKey = null;
  let resizeObserver = null;

  function getInkKey(qIdx) {
    return `${subjectId}/${activeSet.id}/q/${qIdx}`;
  }

  function getStrokes(key) {
    return inkStore[key] || [];
  }

  function setStrokes(key, strokes) {
    if (strokes.length === 0) {
      delete inkStore[key];
    } else {
      inkStore[key] = strokes;
    }
    saveJson(INK_STORE_KEY, inkStore);
  }

  function redrawAllCanvases() {
    mountedCanvases.forEach((m) => m.redraw());
  }

  function setDrawMode(on) {
    state.drawMode = on;
    drawToggleBtn.setAttribute("aria-pressed", on ? "true" : "false");
    drawToggleBtn.classList.toggle("is-active", on);
    drawToolbar.classList.toggle("is-open", on);
    drawToolbar.setAttribute("aria-hidden", on ? "false" : "true");
    mountedCanvases.forEach((m) => {
      m.canvas.classList.toggle("is-drawing", on);
      m.canvas.dataset.tool = state.tool;
    });
  }

  drawToggleBtn.addEventListener("click", () => setDrawMode(!state.drawMode));
  document.getElementById("btn-draw-done").addEventListener("click", () => setDrawMode(false));

  drawToolbar.querySelectorAll("[data-tool]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tool = btn.dataset.tool;
      drawToolbar.querySelectorAll("[data-tool]").forEach((b) =>
        b.classList.toggle("is-active", b === btn)
      );
      mountedCanvases.forEach((m) => {
        m.canvas.dataset.tool = state.tool;
      });
    });
  });

  drawToolbar.querySelectorAll("[data-color]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.color = btn.dataset.color;
      if (state.tool === "eraser") {
        state.tool = "pen";
        drawToolbar.querySelectorAll("[data-tool]").forEach((b) =>
          b.classList.toggle("is-active", b.dataset.tool === "pen")
        );
      }
      drawToolbar.querySelectorAll("[data-color]").forEach((b) =>
        b.classList.toggle("is-active", b === btn)
      );
      mountedCanvases.forEach((m) => {
        m.canvas.dataset.tool = state.tool;
      });
    });
  });

  drawToolbar.querySelectorAll("[data-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.size = Number(btn.dataset.size);
      drawToolbar.querySelectorAll("[data-size]").forEach((b) =>
        b.classList.toggle("is-active", b === btn)
      );
    });
  });

  document.getElementById("btn-draw-undo").addEventListener("click", () => {
    const targetKey =
      state.view === "single" ? getInkKey(state.idx) : lastInkKey;
    if (!targetKey) return;
    const list = getStrokes(targetKey).slice();
    if (!list.length) return;
    list.pop();
    setStrokes(targetKey, list);
    redrawAllCanvases();
  });

  document.getElementById("btn-draw-clear").addEventListener("click", () => {
    if (state.view === "single") {
      const k = getInkKey(state.idx);
      if (!getStrokes(k).length) return;
      if (!confirm("현재 문제의 필기를 지울까요?")) return;
      setStrokes(k, []);
      redrawAllCanvases();
    } else {
      const hasAny = mountedCanvases.some((m) => getStrokes(m.key).length > 0);
      if (!hasAny) return;
      if (!confirm("이 시험지의 모든 필기를 지울까요?")) return;
      mountedCanvases.forEach((m) => setStrokes(m.key, []));
      redrawAllCanvases();
    }
  });

  function drawStrokeOnCtx(ctx, stroke, w, h, isDark) {
    const pts = stroke.pts;
    if (!pts || pts.length === 0) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (stroke.tool === "highlighter") {
      ctx.globalAlpha = isDark ? 0.36 : 0.42;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = Math.max(14, (stroke.size || 3.5) * 4.2);
    } else {
      let col = stroke.color || "#191c20";
      if (isDark && col === "#191c20") col = "#eef1f6";
      ctx.strokeStyle = col;
      ctx.lineWidth = stroke.size || 3.5;
    }
    ctx.beginPath();
    if (pts.length === 1) {
      const x = pts[0][0] * w;
      const y = pts[0][1] * h;
      ctx.arc(x, y, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fill();
    } else {
      ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i][0] * w, pts[i][1] * h);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function eraseAt(key, nx, ny, w, h) {
    const strokes = getStrokes(key);
    if (!strokes.length) return false;
    const px = nx * w;
    const py = ny * h;
    const radius = 16;
    const r2 = radius * radius;
    const kept = strokes.filter((st) => {
      for (let i = 0; i < st.pts.length; i++) {
        const dx = st.pts[i][0] * w - px;
        const dy = st.pts[i][1] * h - py;
        if (dx * dx + dy * dy <= r2) return false;
      }
      return true;
    });
    if (kept.length !== strokes.length) {
      setStrokes(key, kept);
      return true;
    }
    return false;
  }

  function mountAllStages() {
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    mountedCanvases = [];

    const stages = mainEl.querySelectorAll(".ink-stage[data-ink-key]");
    if (!stages.length) return;

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => redrawAllCanvases());
    }

    stages.forEach((stageEl) => {
      const key = stageEl.dataset.inkKey;
      const canvas = document.createElement("canvas");
      canvas.className = "ink-canvas" + (state.drawMode ? " is-drawing" : "");
      canvas.dataset.tool = state.tool;
      stageEl.appendChild(canvas);

      function redraw() {
        const rect = stageEl.getBoundingClientRect();
        const w = Math.max(1, Math.round(rect.width));
        const h = Math.max(1, Math.round(rect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const tw = Math.round(w * dpr);
        const th = Math.round(h * dpr);
        if (canvas.width !== tw || canvas.height !== th) {
          canvas.width = tw;
          canvas.height = th;
          canvas.style.width = `${w}px`;
          canvas.style.height = `${h}px`;
        }
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const strokes = getStrokes(key);
        for (let i = 0; i < strokes.length; i++) {
          drawStrokeOnCtx(ctx, strokes[i], w, h, isDark);
        }
      }

      let drawing = false;
      let currentStroke = null;

      function getNormPt(e) {
        const rect = canvas.getBoundingClientRect();
        const x = Math.min(Math.max(0, e.clientX - rect.left), rect.width);
        const y = Math.min(Math.max(0, e.clientY - rect.top), rect.height);
        return {
          nx: rect.width > 0 ? x / rect.width : 0,
          ny: rect.height > 0 ? y / rect.height : 0,
          w: rect.width,
          h: rect.height
        };
      }

      canvas.addEventListener("pointerdown", (e) => {
        if (!state.drawMode) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.preventDefault();
        canvas.setPointerCapture(e.pointerId);
        drawing = true;
        lastInkKey = key;
        const pt = getNormPt(e);

        if (state.tool === "eraser") {
          if (eraseAt(key, pt.nx, pt.ny, pt.w, pt.h)) redraw();
          return;
        }

        currentStroke = {
          tool: state.tool,
          color: state.color,
          size: state.size,
          pts: [[Number(pt.nx.toFixed(4)), Number(pt.ny.toFixed(4))]]
        };
        inkStore[key] = getStrokes(key).concat([currentStroke]);
        redraw();
      });

      canvas.addEventListener("pointermove", (e) => {
        if (!drawing || !state.drawMode) return;
        e.preventDefault();
        const pt = getNormPt(e);

        if (state.tool === "eraser") {
          if (eraseAt(key, pt.nx, pt.ny, pt.w, pt.h)) redraw();
          return;
        }

        if (!currentStroke) return;
        const last = currentStroke.pts[currentStroke.pts.length - 1];
        const dx = (pt.nx - last[0]) * pt.w;
        const dy = (pt.ny - last[1]) * pt.h;
        if (dx * dx + dy * dy < 3) return;
        currentStroke.pts.push([Number(pt.nx.toFixed(4)), Number(pt.ny.toFixed(4))]);
        redraw();
      });

      function finishPointer(e) {
        if (!drawing) return;
        drawing = false;
        if (currentStroke) {
          saveJson(INK_STORE_KEY, inkStore);
          currentStroke = null;
        }
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch (err) {}
      }

      canvas.addEventListener("pointerup", finishPointer);
      canvas.addEventListener("pointercancel", finishPointer);

      if (resizeObserver) resizeObserver.observe(stageEl);
      mountedCanvases.push({ stage: stageEl, canvas, key, redraw });
      redraw();
    });

    requestAnimationFrame(redrawAllCanvases);
  }

  /* ---------- Submit & Grading ---------- */
  function saveExamRecord() {
    let okCount = 0;
    questions.forEach((_, i) => {
      if (isCorrect(i)) okCount++;
    });
    const records = loadJson(EXAM_RECORDS_KEY, {});
    const recKey = `${subjectId}/${activeSet.id}`;
    const prev = records[recKey];
    const score = Math.round((okCount / questions.length) * 100);
    records[recKey] = {
      ok: okCount,
      total: questions.length,
      score,
      bestScore: prev ? Math.max(prev.bestScore || 0, score) : score,
      elapsed: state.elapsed,
      updatedAt: Date.now()
    };
    saveJson(EXAM_RECORDS_KEY, records);
  }

  function submitExam(autoByTime) {
    if (state.submitted) return;
    const answeredCount = questions.filter((_, i) => isAnswered(i)).length;
    if (!autoByTime && answeredCount < questions.length) {
      const left = questions.length - answeredCount;
      if (!confirm(`아직 풀지 않은 문제가 ${left}개 있습니다. 지금 제출할까요?`)) {
        return;
      }
    }
    state.submitted = true;
    state.justSubmitted = true;
    state.navDir = "fade";
    state.paused = true;
    setDrawMode(false);
    timerModeEl.disabled = true;
    timerToggleBtn.disabled = true;
    submitBtn.style.display = "none";

    saveExamRecord();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  submitBtn.addEventListener("click", () => submitExam(false));

  function restartExam() {
    state.idx = 0;
    state.navDir = "fade";
    state.justSubmitted = false;
    state.answers = {};
    state.essayAnswers = {};
    state.essayGrades = {};
    state.submitted = false;
    state.wrongOnly = false;
    state.elapsed = 0;
    state.paused = false;
    timerModeEl.disabled = false;
    timerToggleBtn.disabled = false;
    timerToggleBtn.textContent = "❚❚";
    submitBtn.style.display = "";
    updateTimerDisplay();
    render();
  }

  function getVisibleIndices() {
    if (!state.submitted || !state.wrongOnly) {
      return questions.map((_, i) => i);
    }
    return questions.map((_, i) => i).filter((i) => !isCorrect(i));
  }

  /* ---------- Question Body HTML Builder (shared by Single & Sheet) ---------- */
  function buildQuestionBodyHtml(qIdx, compact) {
    const q = questions[qIdx];
    const picked = state.answers[qIdx] || [];
    const multi = isMultiQuestion(q);

    const blocks = (q.blocks || [])
      .map((b) => {
        if (b.type === "image") {
          return `<figure class="exam-figure"><img src="images/${subjectId}/${b.src}" alt="문제 그림" loading="lazy"></figure>`;
        }
        if (b.type === "table" && b.table) {
          const rowsHtml = b.table.rows
            .map((row) => `<tr><th>${nl2br(row[0])}</th><td>${nl2br(row[1])}</td></tr>`)
            .join("");
          return `<div class="exam-table-wrap"><table class="exam-table"><caption>${b.table.title}</caption><tbody>${rowsHtml}</tbody></table></div>`;
        }
        return `<div class="exam-${b.type === "passage" ? "passage" : "extra"}">${nl2br(b.html)}</div>`;
      })
      .join("");

    const hasHeader = q.header && q.header.length > 0;
    const cols = hasHeader ? q.header.length : 0;
    const isSymbolOnly =
      !hasHeader &&
      (q.choices || []).length > 0 &&
      (q.choices || []).every((c) => !c.join("").trim());

    const headerRow = hasHeader
      ? `<div class="exam-choice exam-choice-head has-cols" style="--cols:${cols}"><span class="exam-mark"></span>${q.header
          .map((h) => `<span>${h}</span>`)
          .join("")}</div>`
      : "";

    const choicesHtml = (q.choices || [])
      .map((cells, ci) => {
        const isPicked = picked.includes(ci);
        let cls = "";
        if (state.submitted) {
          if (q.answer.includes(ci)) cls = " is-correct";
          else if (isPicked) cls = " is-wrong";
        } else if (isPicked) {
          cls = " is-picked";
        }
        if (isSymbolOnly) {
          return `<button type="button" class="exam-choice exam-choice-symbol${cls}" data-qidx="${qIdx}" data-choice="${ci}"><span class="exam-mark">${CIRCLED[ci]}</span></button>`;
        }
        const body = hasHeader
          ? cells.map((c) => `<span>${c}</span>`).join("")
          : `<span>${cells.join(" ")}</span>`;
        return `<button type="button" class="exam-choice${hasHeader ? " has-cols" : ""}${cls}" style="--cols:${cols}" data-qidx="${qIdx}" data-choice="${ci}">
          <span class="exam-mark">${CIRCLED[ci]}</span>${body}</button>`;
      })
      .join("");

    const isEssay = Boolean(q.essay || !(q.choices && q.choices.length));

    let interactionHtml = "";
    if (isEssay) {
      const val = String(state.essayAnswers[qIdx] || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      interactionHtml = `
        <div class="exam-essay-wrap">
          <textarea class="exam-essay-input" data-essay-q="${qIdx}" rows="4" placeholder="답안을 작성해 보세요... (상단 필기 기능도 사용할 수 있습니다)" ${state.submitted ? "readonly" : ""}>${val}</textarea>
        </div>`;
    } else {
      interactionHtml = `<div class="exam-choices${isSymbolOnly ? " is-symbol-row" : ""}">${headerRow}${choicesHtml}</div>`;
    }

    let resultHtml = "";
    if (state.submitted) {
      const ok = isCorrect(qIdx);
      if (isEssay) {
        const g = state.essayGrades[qIdx];
        const ansImgHtml = q.answerImg
          ? `<figure class="exam-figure exam-ans-figure"><img src="images/${subjectId}/${q.answerImg}" alt="모범 답안 그림" loading="lazy"></figure>`
          : "";
        resultHtml = `
          <div class="exam-result ${g === false ? "is-ng" : "is-ok"}">
            <div class="exam-result-head">
              <strong>모범 답안</strong>
              <div class="essay-self-grade">
                <button type="button" class="pill-btn essay-grade-btn${g !== false ? " is-ok" : ""}" data-essay-grade="${qIdx}" data-val="1">맞음 O</button>
                <button type="button" class="pill-btn essay-grade-btn${g === false ? " is-ng" : ""}" data-essay-grade="${qIdx}" data-val="0">틀림 X</button>
              </div>
            </div>
            <div class="exam-essay-model">${nl2br(q.answerText || "")}</div>
            ${ansImgHtml}
            ${q.explanation ? `<div class="exam-expl">${nl2br(q.explanation)}</div>` : ""}
          </div>`;
      } else {
        const ansLabel = q.answer.map((a) => CIRCLED[a]).join(", ");
        resultHtml = `
          <div class="exam-result ${ok ? "is-ok" : "is-ng"}">
            <div class="exam-result-head">
              <strong>${ok ? "정답" : "오답"}</strong>
              <span>정답 ${ansLabel}</span>
            </div>
            ${q.explanation ? `<div class="exam-expl">${nl2br(q.explanation)}</div>` : ""}
          </div>`;
      }
    }

    const gradeBadge = state.submitted
      ? `<span class="sheet-grade-badge ${isCorrect(qIdx) ? "is-ok" : "is-ng"}">${isCorrect(qIdx) ? "O" : "X"}</span>`
      : "";

    return `
      ${q.groupStem ? `<div class="exam-group-stem">${nl2br(q.groupStem)}</div>` : ""}
      <div class="exam-q-head">
        <span class="exam-q-no">${q.no}</span>
        <div class="exam-stem">${nl2br(q.stem)}${!isEssay && multi ? ' <em class="exam-multi">복수</em>' : ""}${isEssay ? ' <em class="exam-multi">서술형</em>' : ""}${compact ? gradeBadge : ""}</div>
      </div>
      ${blocks}
      ${interactionHtml}
      ${resultHtml}
    `;
  }

  function renderSummaryCard() {
    if (!state.submitted) return "";
    const okCount = questions.filter((_, i) => isCorrect(i)).length;
    const wrongCount = questions.length - okCount;
    const score = Math.round((okCount / questions.length) * 100);
    return `
      <section class="exam-summary-card${state.justSubmitted ? " anim-pop" : ""}">
        <div class="exam-score-group">
          <span class="exam-score-big" data-score-target="${score}">${state.justSubmitted ? "0점" : `${score}점`}</span>
          <span class="exam-score-meta">정답 ${okCount} / ${questions.length} · 소요 ${formatSec(state.elapsed)}</span>
        </div>
        <div class="exam-summary-actions">
          ${
            wrongCount > 0
              ? `<button type="button" class="pill-btn ${state.wrongOnly ? "pill-btn-primary" : ""}" id="btn-wrong-only">오답만 보기 (${wrongCount})</button>`
              : ""
          }
          <button type="button" class="pill-btn" id="btn-restart-exam">다시 풀기</button>
        </div>
      </section>`;
  }

  function render() {
    syncViewButtons();
    const visible = getVisibleIndices();
    if (visible.length && !visible.includes(state.idx)) {
      state.idx = visible[0];
    }

    const answeredCount = questions.filter((_, i) => isAnswered(i)).length;

    const summaryHtml = renderSummaryCard();

    if (state.view === "sheet") {
      // ---------- 시험지 보기 (2단 시험지 레이아웃) ----------
      let sheetBodyHtml = "";
      if (visible.length === 0) {
        sheetBodyHtml = `<div class="empty-state-panel"><h2 class="empty-title">틀린 문제가 없습니다.</h2></div>`;
      } else {
        const itemsHtml = visible
          .map(
            (qIdx) => `
              <section class="sheet-item ink-stage" id="sheet-q-${qIdx}" data-ink-key="${getInkKey(qIdx)}">
                ${buildQuestionBodyHtml(qIdx, true)}
              </section>`
          )
          .join("");

        sheetBodyHtml = `
          <div class="exam-sheet${state.navDir !== "none" ? " anim-fade-up" : ""}">
            <div class="sheet-paper-header">
              <div>
                <div class="sheet-paper-unit">${activeSet.unit}</div>
                <h2 class="sheet-paper-title">${activeSet.title}</h2>
              </div>
              <div class="sheet-paper-meta">
                <span>${state.submitted ? "채점 완료" : `풀이 ${answeredCount} / ${questions.length}`}</span>
                <button type="button" id="btn-sheet-print" class="pill-btn sheet-print-btn">인쇄</button>
              </div>
            </div>
            <div class="sheet-columns">${itemsHtml}</div>
          </div>`;
      }

      mainEl.innerHTML = summaryHtml + sheetBodyHtml;
      bindCommonEvents();

      const printBtn = document.getElementById("btn-sheet-print");
      if (printBtn) {
        printBtn.addEventListener("click", () => window.print());
      }

      mountAllStages();
      runPostRenderAnims();
      return;
    }

    // ---------- 한 문제씩 보기 ----------
    const navGrid = questions
      .map((qq, i) => {
        if (state.submitted && state.wrongOnly && isCorrect(i)) return "";
        let cls = "";
        if (state.submitted) {
          cls = isCorrect(i) ? " is-ok" : " is-ng";
        } else if (isAnswered(i)) {
          cls = " is-answered";
        }
        if (i === state.idx) cls += " is-current";
        const hasInk = getStrokes(`${subjectId}/${activeSet.id}/q/${i}`).length > 0;
        return `<button type="button" class="exam-num${cls}${hasInk ? " has-ink" : ""}" data-q="${i}">${qq.no}</button>`;
      })
      .join("");

    const navHtml = `
      <section class="exam-nav-card">
        <div class="exam-nav-top">
          <span>${state.submitted ? "채점 완료" : `풀이 ${answeredCount} / ${questions.length}`}</span>
          <span>${state.idx + 1} / ${questions.length}</span>
        </div>
        <div class="exam-progress-track">
          <div class="exam-progress-fill" style="width:${(answeredCount / questions.length) * 100}%"></div>
        </div>
        <div class="exam-num-grid">${navGrid}</div>
      </section>`;

    let qCardHtml = "";
    if (visible.length === 0) {
      qCardHtml = `
        <div class="empty-state-panel">
          <h2 class="empty-title">틀린 문제가 없습니다.</h2>
        </div>`;
    } else {
      const vPos = visible.indexOf(state.idx);
      const prevIdx = vPos > 0 ? visible[vPos - 1] : null;
      const nextIdx = vPos < visible.length - 1 ? visible[vPos + 1] : null;

      const animCls =
        state.navDir === "next"
          ? " anim-slide-next"
          : state.navDir === "prev"
          ? " anim-slide-prev"
          : state.navDir === "fade"
          ? " anim-fade-up"
          : "";

      qCardHtml = `
        <article class="exam-q-card ink-stage${animCls}" data-ink-key="${getInkKey(state.idx)}">
          ${buildQuestionBodyHtml(state.idx, false)}
          <div class="exam-actions">
            <button type="button" class="pill-btn" data-move="${prevIdx !== null ? prevIdx : ""}" ${prevIdx === null ? "disabled" : ""}>← 이전</button>
            ${
              !state.submitted && nextIdx === null
                ? `<button type="button" class="pill-btn pill-btn-primary" id="btn-bottom-submit">제출하기</button>`
                : `<button type="button" class="pill-btn ${nextIdx !== null ? "pill-btn-primary" : ""}" data-move="${nextIdx !== null ? nextIdx : ""}" ${nextIdx === null ? "disabled" : ""}>다음 →</button>`
            }
          </div>
        </article>`;
    }

    mainEl.innerHTML = summaryHtml + navHtml + qCardHtml;
    bindCommonEvents();
    mountAllStages();
    runPostRenderAnims();
  }

  function runPostRenderAnims() {
    if (state.justSubmitted) {
      state.justSubmitted = false;
      const scoreEl = mainEl.querySelector("[data-score-target]");
      if (scoreEl) {
        const target = Number(scoreEl.dataset.scoreTarget || 0);
        const start = performance.now();
        const dur = 520;
        const step = (now) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          scoreEl.textContent = `${Math.round(target * eased)}점`;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }
    state.navDir = "none";
  }

  function bindCommonEvents() {
    const wrongOnlyBtn = document.getElementById("btn-wrong-only");
    if (wrongOnlyBtn) {
      wrongOnlyBtn.addEventListener("click", () => {
        state.wrongOnly = !state.wrongOnly;
        render();
      });
    }

    const restartBtn = document.getElementById("btn-restart-exam");
    if (restartBtn) {
      restartBtn.addEventListener("click", restartExam);
    }

    const bottomSubmit = document.getElementById("btn-bottom-submit");
    if (bottomSubmit) {
      bottomSubmit.addEventListener("click", () => submitExam(false));
    }

    mainEl.querySelectorAll("[data-q]").forEach((b) =>
      b.addEventListener("click", () => {
        const nextIdx = Number(b.dataset.q);
        state.navDir = nextIdx > state.idx ? "next" : nextIdx < state.idx ? "prev" : "none";
        state.idx = nextIdx;
        render();
      })
    );

    mainEl.querySelectorAll("[data-move]").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.dataset.move === "") return;
        const nextIdx = Number(b.dataset.move);
        state.navDir = nextIdx > state.idx ? "next" : "prev";
        state.idx = nextIdx;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
    );

    mainEl.querySelectorAll("[data-essay-q]").forEach((ta) =>
      ta.addEventListener("input", () => {
        const qIdx = Number(ta.dataset.essayQ);
        state.essayAnswers[qIdx] = ta.value;
        const navBtn = mainEl.querySelector(`.exam-num[data-q="${qIdx}"]`);
        if (navBtn && !state.submitted) {
          navBtn.classList.toggle("is-answered", isAnswered(qIdx));
        }
      })
    );

    mainEl.querySelectorAll("[data-essay-grade]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const qIdx = Number(btn.dataset.essayGrade);
        state.essayGrades[qIdx] = btn.dataset.val === "1";
        state.navDir = "none";
        saveExamRecord();
        const y = window.scrollY;
        render();
        if (state.view === "sheet") window.scrollTo(0, y);
      })
    );

    mainEl.querySelectorAll("[data-choice]").forEach((b) =>
      b.addEventListener("click", () => {
        if (state.submitted) return;
        const qIdx = Number(b.dataset.qidx);
        const ci = Number(b.dataset.choice);
        const q = questions[qIdx];
        const multi = isMultiQuestion(q);
        const cur = state.answers[qIdx] || [];
        if (multi) {
          state.answers[qIdx] = cur.includes(ci)
            ? cur.filter((x) => x !== ci)
            : [...cur, ci];
        } else {
          state.answers[qIdx] = [ci];
        }
        state.navDir = "none";
        if (state.view === "sheet") {
          const y = window.scrollY;
          render();
          window.scrollTo(0, y);
        } else {
          render();
        }
      })
    );
  }

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && state.drawMode) {
      e.preventDefault();
      document.getElementById("btn-draw-undo").click();
      return;
    }
    if (state.view !== "single") return;
    const visible = getVisibleIndices();
    const vPos = visible.indexOf(state.idx);
    if (e.key === "ArrowRight" && vPos < visible.length - 1) {
      state.navDir = "next";
      state.idx = visible[vPos + 1];
      render();
    } else if (e.key === "ArrowLeft" && vPos > 0) {
      state.navDir = "prev";
      state.idx = visible[vPos - 1];
      render();
    }
  });

  updateTimerDisplay();
  render();
})();

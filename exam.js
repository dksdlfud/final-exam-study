(function () {
  const EXAM_RECORDS_KEY = "study-exam-records-v1";
  const THEME_KEY = "study-theme-v1";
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

  // Theme sync
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark" || savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", savedTheme);
  }

  const themeBtn = document.getElementById("btn-theme-toggle");
  themeBtn.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "light"
        : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
  });

  // Parse URL params: ?subject=english&set=u7-n1
  const params = new URLSearchParams(window.location.search);
  const subjectId = params.get("subject") || "english";
  const setId = params.get("set") || "";

  const sets = (window.QUIZ_SETS && window.QUIZ_SETS[subjectId]) || [];
  let activeSet = sets.find((s) => s.id === setId) || sets[0];

  const mainEl = document.getElementById("exam-main");
  const titleEl = document.getElementById("exam-title");
  const backLink = document.getElementById("exam-back-link");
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

  const state = {
    idx: 0,
    answers: {}, // idx -> number[]
    submitted: false,
    wrongOnly: false,
    // Timer
    mode: "up", // 'up' or minutes string ('15', '25', '45')
    elapsed: 0,
    limitSec: 0,
    paused: false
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

  function isCorrect(qIdx) {
    const q = questions[qIdx];
    const picked = (state.answers[qIdx] || []).slice().sort((a, b) => a - b);
    const ans = (q.answer || []).slice().sort((a, b) => a - b);
    if (!ans.length) return true;
    return picked.length === ans.length && picked.every((v, i) => v === ans[i]);
  }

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

  let tickId = setInterval(() => {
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

  function submitExam(autoByTime) {
    if (state.submitted) return;
    const answeredCount = Object.keys(state.answers).filter(
      (k) => (state.answers[k] || []).length > 0
    ).length;
    if (!autoByTime && answeredCount < questions.length) {
      const left = questions.length - answeredCount;
      if (!confirm(`아직 풀지 않은 문제가 ${left}개 있습니다. 지금 제출할까요?`)) {
        return;
      }
    }
    state.submitted = true;
    state.paused = true;
    timerModeEl.disabled = true;
    timerToggleBtn.disabled = true;
    submitBtn.style.display = "none";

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

    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  submitBtn.addEventListener("click", () => submitExam(false));

  function restartExam() {
    state.idx = 0;
    state.answers = {};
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
    return questions
      .map((_, i) => i)
      .filter((i) => !isCorrect(i));
  }

  function render() {
    const visible = getVisibleIndices();
    if (visible.length && !visible.includes(state.idx)) {
      state.idx = visible[0];
    }

    const answeredCount = questions.filter(
      (_, i) => (state.answers[i] || []).length > 0
    ).length;

    // Summary Card (after submit)
    let summaryHtml = "";
    if (state.submitted) {
      const okCount = questions.filter((_, i) => isCorrect(i)).length;
      const wrongCount = questions.length - okCount;
      const score = Math.round((okCount / questions.length) * 100);
      summaryHtml = `
        <section class="exam-summary-card">
          <div class="exam-score-group">
            <span class="exam-score-big">${score}점</span>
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

    // Number navigator
    const navGrid = questions
      .map((qq, i) => {
        if (state.submitted && state.wrongOnly && isCorrect(i)) return "";
        let cls = "";
        if (state.submitted) {
          cls = isCorrect(i) ? " is-ok" : " is-ng";
        } else if ((state.answers[i] || []).length > 0) {
          cls = " is-answered";
        }
        if (i === state.idx) cls += " is-current";
        return `<button type="button" class="exam-num${cls}" data-q="${i}">${qq.no}</button>`;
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

    // Question card
    let qCardHtml = "";
    if (visible.length === 0) {
      qCardHtml = `
        <div class="empty-state-panel">
          <h2 class="empty-title">틀린 문제가 없습니다.</h2>
        </div>`;
    } else {
      const q = questions[state.idx];
      const picked = state.answers[state.idx] || [];
      const multi = q.answer.length > 1 || /모두|두\s*개/.test(stripHtml(q.stem));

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
            return `<button type="button" class="exam-choice exam-choice-symbol${cls}" data-choice="${ci}"><span class="exam-mark">${CIRCLED[ci]}</span></button>`;
          }
          const body = hasHeader
            ? cells.map((c) => `<span>${c}</span>`).join("")
            : `<span>${cells.join(" ")}</span>`;
          return `<button type="button" class="exam-choice${hasHeader ? " has-cols" : ""}${cls}" style="--cols:${cols}" data-choice="${ci}">
            <span class="exam-mark">${CIRCLED[ci]}</span>${body}</button>`;
        })
        .join("");

      let resultHtml = "";
      if (state.submitted) {
        const ok = isCorrect(state.idx);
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

      const vPos = visible.indexOf(state.idx);
      const prevIdx = vPos > 0 ? visible[vPos - 1] : null;
      const nextIdx = vPos < visible.length - 1 ? visible[vPos + 1] : null;

      qCardHtml = `
        <article class="exam-q-card">
          ${q.groupStem ? `<div class="exam-group-stem">${nl2br(q.groupStem)}</div>` : ""}
          <div class="exam-q-head">
            <span class="exam-q-no">${q.no}</span>
            <div class="exam-stem">${nl2br(q.stem)}${multi ? ' <em class="exam-multi">복수 선택</em>' : ""}</div>
          </div>
          ${blocks}
          <div class="exam-choices${isSymbolOnly ? " is-symbol-row" : ""}">${headerRow}${choicesHtml}</div>
          <div class="exam-actions">
            <button type="button" class="pill-btn" data-move="${prevIdx !== null ? prevIdx : ""}" ${prevIdx === null ? "disabled" : ""}>← 이전</button>
            ${
              !state.submitted && nextIdx === null
                ? `<button type="button" class="pill-btn pill-btn-primary" id="btn-bottom-submit">제출하기</button>`
                : `<button type="button" class="pill-btn ${nextIdx !== null ? "pill-btn-primary" : ""}" data-move="${nextIdx !== null ? nextIdx : ""}" ${nextIdx === null ? "disabled" : ""}>다음 →</button>`
            }
          </div>
          ${resultHtml}
        </article>`;
    }

    mainEl.innerHTML = summaryHtml + navHtml + qCardHtml;

    // Bind events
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
        state.idx = Number(b.dataset.q);
        render();
      })
    );

    mainEl.querySelectorAll("[data-move]").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.dataset.move === "") return;
        state.idx = Number(b.dataset.move);
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
    );

    mainEl.querySelectorAll("[data-choice]").forEach((b) =>
      b.addEventListener("click", () => {
        if (state.submitted) return;
        const ci = Number(b.dataset.choice);
        const q = questions[state.idx];
        const multi = q.answer.length > 1 || /모두|두\s*개/.test(stripHtml(q.stem));
        const cur = state.answers[state.idx] || [];
        if (multi) {
          state.answers[state.idx] = cur.includes(ci)
            ? cur.filter((x) => x !== ci)
            : [...cur, ci];
        } else {
          state.answers[state.idx] = [ci];
        }
        render();
      })
    );
  }

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;
    const visible = getVisibleIndices();
    const vPos = visible.indexOf(state.idx);
    if (e.key === "ArrowRight" && vPos < visible.length - 1) {
      state.idx = visible[vPos + 1];
      render();
    } else if (e.key === "ArrowLeft" && vPos > 0) {
      state.idx = visible[vPos - 1];
      render();
    }
  });

  updateTimerDisplay();
  render();
})();

(function () {
  const subjects = window.STUDY_DATA || [];

  const CONCEPT_STORE_KEY = "study-concept-done-v1";
  const QUIZ_STORE_KEY = "study-quiz-progress-v1";

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function getQuizSets(subject) {
    return (window.QUIZ_SETS && window.QUIZ_SETS[subject.id]) || [];
  }

  function getQuizCount(subject) {
    const sets = getQuizSets(subject);
    if (sets.length > 0) {
      return sets.reduce((sum, s) => sum + (s.questions ? s.questions.length : 0), 0);
    }
    return (subject.questions || []).length;
  }

  function getConceptCount(subject) {
    return (subject.concepts || []).length;
  }

  function nl2br(s) {
    return String(s || "").replace(/\n/g, "<br>");
  }

  const firstPopulated = subjects.find(
    (s) => getConceptCount(s) + getQuizCount(s) > 0
  );

  const state = {
    activeSubjectId: firstPopulated
      ? firstPopulated.id
      : subjects[0]
      ? subjects[0].id
      : "korean",
    activeMode: "concept", // 'concept' | 'quiz'
    searchQuery: "",
    previewSample: false,
    completedConcepts: loadJson(CONCEPT_STORE_KEY, {}),
    selectedAnswers: {},
    quizPos: {},
    quizProgress: loadJson(QUIZ_STORE_KEY, {})
  };

  // DOM Elements
  const subjectNavEl = document.getElementById("subject-tablist");
  const subjectTagEl = document.getElementById("active-subject-tag");
  const subjectTitleEl = document.getElementById("active-subject-title");
  const subjectDescEl = document.getElementById("active-subject-desc");
  const modeConceptBtn = document.getElementById("mode-btn-concept");
  const modeQuizBtn = document.getElementById("mode-btn-quiz");
  const conceptCountBadge = document.getElementById("badge-concept-count");
  const quizCountBadge = document.getElementById("badge-quiz-count");
  const searchInputEl = document.getElementById("content-search-input");
  const summaryStatsEl = document.getElementById("content-summary-stats");
  const contentPanelEl = document.getElementById("study-content-panel");
  const previewToggleBtn = document.getElementById("btn-preview-sample");
  const themeToggleBtn = document.getElementById("btn-theme-toggle");

  const CIRCLED = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧"];

  function getActiveSubject() {
    return (
      subjects.find((s) => s.id === state.activeSubjectId) || subjects[0]
    );
  }

  function getActiveItems(subject) {
    if (state.previewSample) {
      return state.activeMode === "concept"
        ? window.SAMPLE_TEMPLATE.getConcepts(subject.name)
        : window.SAMPLE_TEMPLATE.getQuestions(subject.name);
    }
    return state.activeMode === "concept"
      ? subject.concepts || []
      : subject.questions || [];
  }

  function applyHashFromUrl() {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const [subId, mode] = hash.split("/");
    if (subjects.some((s) => s.id === subId)) {
      state.activeSubjectId = subId;
    }
    if (mode === "concept" || mode === "quiz") {
      state.activeMode = mode;
    }
  }

  function syncUrlHash() {
    const targetHash = `#${state.activeSubjectId}/${state.activeMode}`;
    if (window.location.hash !== targetHash) {
      history.replaceState(null, "", targetHash);
    }
  }

  function renderSubjectTabs() {
    subjectNavEl.innerHTML = "";
    subjects.forEach((subject) => {
      const isSelected = subject.id === state.activeSubjectId;
      const totalItems = getConceptCount(subject) + getQuizCount(subject);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = `tab-subject-${subject.id}`;
      btn.className = "subject-tab";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", isSelected ? "true" : "false");
      btn.setAttribute("aria-controls", "study-content-panel");

      const nameSpan = document.createElement("span");
      nameSpan.textContent = subject.name;

      const countSpan = document.createElement("span");
      countSpan.className = "subject-count";
      countSpan.textContent = state.previewSample ? "예시" : totalItems;

      btn.appendChild(nameSpan);
      btn.appendChild(countSpan);

      btn.addEventListener("click", () => {
        state.activeSubjectId = subject.id;
        state.searchQuery = "";
        searchInputEl.value = "";
        syncUrlHash();
        renderAll();
      });

      subjectNavEl.appendChild(btn);
    });
  }

  function renderSubjectHeader(subject) {
    document.documentElement.setAttribute("data-subject", subject.id);
    subjectTagEl.textContent = subject.category;
    subjectTitleEl.textContent = subject.name;
    subjectDescEl.textContent = subject.description;

    const conceptLen = state.previewSample ? 1 : getConceptCount(subject);
    const quizLen = state.previewSample ? 1 : getQuizCount(subject);

    conceptCountBadge.textContent = conceptLen;
    quizCountBadge.textContent = quizLen;

    const isConcept = state.activeMode === "concept";
    modeConceptBtn.setAttribute("aria-selected", isConcept ? "true" : "false");
    modeQuizBtn.setAttribute("aria-selected", !isConcept ? "true" : "false");

    searchInputEl.placeholder = isConcept
      ? `${subject.name} 개념·단원·키워드 검색...`
      : `${subject.name} 문제·지문·어휘 검색...`;
  }

  function renderEmptyState(subject) {
    const isConcept = state.activeMode === "concept";
    const modeLabel = isConcept ? "개념 정리" : "문제풀이";

    const slotsHtml = isConcept
      ? `
        <div class="blueprint-slot">
          <span class="slot-step">01 · UNIT</span>
          <div class="slot-name">단원 및 핵심 주제</div>
          <div class="slot-detail">시험 범위별 단원 구분과 소주제 제목이 표시됩니다.</div>
        </div>
        <div class="blueprint-slot">
          <span class="slot-step">02 · SUMMARY</span>
          <div class="slot-name">개념 본문 및 요점</div>
          <div class="slot-detail">핵심 정의, 공식, 필수 암기 포인트를 항목별로 정리합니다.</div>
        </div>
        <div class="blueprint-slot">
          <span class="slot-step">03 · CHECK</span>
          <div class="slot-name">학습 완료 체크</div>
          <div class="slot-detail">복습을 마친 개념 카드를 직접 체크하며 진도를 관리합니다.</div>
        </div>
      `
      : `
        <div class="blueprint-slot">
          <span class="slot-step">01 · QUESTION</span>
          <div class="slot-name">단원별 실전 문항</div>
          <div class="slot-detail">한 문제씩 집중해서 풀 수 있는 깔끔한 문제풀이 화면입니다.</div>
        </div>
        <div class="blueprint-slot">
          <span class="slot-step">02 · INTERACTION</span>
          <div class="slot-name">선지 선택 &amp; 즉시 채점</div>
          <div class="slot-detail">선지를 고르고 정답 확인을 누르면 채점 결과가 표시됩니다.</div>
        </div>
        <div class="blueprint-slot">
          <span class="slot-step">03 · EXPLANATION</span>
          <div class="slot-name">상세 정답 및 오답 해설</div>
          <div class="slot-detail">정답의 근거와 오답 포인트를 바로 복습할 수 있습니다.</div>
        </div>
      `;

    contentPanelEl.innerHTML = `
      <div class="empty-state-panel">
        <div class="empty-icon-wrap" aria-hidden="true">
          ${
            isConcept
              ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`
              : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`
          }
        </div>
        <h3 class="empty-title">${subject.name} ${modeLabel} 자료가 아직 등록되지 않았습니다</h3>
        <p class="empty-desc">
          자료가 추가되면 이 공간에 ${subject.name} 과목의 ${modeLabel} 카드가 단원별로 정리됩니다.
          우측 상단의 <strong>레이아웃 예시 보기</strong>로 화면 구성을 미리 확인할 수 있습니다.
        </p>
        <div class="structure-blueprint">
          <div class="blueprint-header">
            <span class="blueprint-label">등록 예정 콘텐츠 구조</span>
            <span class="blueprint-file-hint">data.js → ${subject.id}.${isConcept ? "concepts" : "questions"}</span>
          </div>
          <div class="blueprint-slots">
            ${slotsHtml}
          </div>
        </div>
      </div>
    `;
  }

  function renderConcepts(subject, items) {
    const listEl = document.createElement("div");
    listEl.className = "concept-list";

    items.forEach((item, idx) => {
      const itemKey = `${subject.id}-${item.id || idx}`;
      const isDone = Boolean(state.completedConcepts[itemKey]);

      const card = document.createElement("article");
      card.className = "concept-card";

      const pointsHtml = (item.points || [])
        .map((pt) => `<li>${pt}</li>`)
        .join("");

      const keywordsHtml = (item.keywords || [])
        .map((kw) => `<span class="keyword-chip">#${kw}</span>`)
        .join("");

      card.innerHTML = `
        <div class="concept-card-header">
          <div>
            <span class="concept-unit">${item.unit || "핵심 개념"}</span>
            <h3 class="concept-title">${item.title}</h3>
          </div>
          <button type="button" class="check-btn" data-concept-key="${itemKey}" aria-pressed="${isDone ? "true" : "false"}">
            <span>${isDone ? "✓ 학습 완료됨" : "학습 완료 체크"}</span>
          </button>
        </div>
        <p class="concept-summary">${nl2br(item.summary || "")}</p>
        ${pointsHtml ? `<ul class="concept-points">${pointsHtml}</ul>` : ""}
        ${keywordsHtml ? `<div class="keyword-row">${keywordsHtml}</div>` : ""}
      `;

      const checkBtn = card.querySelector(".check-btn");
      checkBtn.addEventListener("click", () => {
        state.completedConcepts[itemKey] = !state.completedConcepts[itemKey];
        saveJson(CONCEPT_STORE_KEY, state.completedConcepts);
        renderContent();
      });

      listEl.appendChild(card);
    });

    contentPanelEl.innerHTML = "";
    contentPanelEl.appendChild(listEl);
  }

  function renderQuestions(subject, items) {
    const listEl = document.createElement("div");
    listEl.className = "quiz-list";

    items.forEach((item, idx) => {
      const qKey = `${subject.id}-${item.id || idx}`;
      const selectedIdx = state.selectedAnswers[qKey];
      const isAnswered = typeof selectedIdx === "number";

      const card = document.createElement("article");
      card.className = "quiz-card";

      const choicesHtml = (item.choices || [])
        .map((choiceText, cIdx) => {
          let stateClass = "";
          if (isAnswered) {
            if (cIdx === item.answerIndex) {
              stateClass = "is-correct";
            } else if (cIdx === selectedIdx && selectedIdx !== item.answerIndex) {
              stateClass = "is-wrong";
            }
          }
          return `
            <button type="button" class="choice-btn ${stateClass}" data-choice-index="${cIdx}">
              <span class="choice-index">${cIdx + 1}</span>
              <span>${choiceText}</span>
            </button>
          `;
        })
        .join("");

      const explanationHtml = isAnswered
        ? `
          <div class="quiz-explanation">
            <strong>${selectedIdx === item.answerIndex ? "정답입니다!" : `오답입니다. (정답: ${item.answerIndex + 1}번)`}</strong>
            <span>${item.explanation || ""}</span>
          </div>
        `
        : "";

      card.innerHTML = `
        <div class="quiz-header">
          <span class="quiz-number">Q${String(idx + 1).padStart(2, "0")} · ${item.unit || subject.name}</span>
          <span class="quiz-type-label">객관식</span>
        </div>
        <h3 class="quiz-question">${item.question}</h3>
        <div class="quiz-choices">${choicesHtml}</div>
        ${explanationHtml}
      `;

      card.querySelectorAll(".choice-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = Number(btn.getAttribute("data-choice-index"));
          state.selectedAnswers[qKey] = picked;
          renderContent();
        });
      });

      listEl.appendChild(card);
    });

    contentPanelEl.innerHTML = "";
    contentPanelEl.appendChild(listEl);
  }

  /* ---------- 한 문제씩 풀기 (Quiz Player) ---------- */
  function stripHtml(s) {
    return String(s || "").replace(/<[^>]+>/g, " ");
  }

  function renderQuizPlayer(subject) {
    const sets = getQuizSets(subject);
    const total = sets.reduce((n, s) => n + s.questions.length, 0);

    // 전체 진도 집계
    let totalDone = 0;
    let totalOk = 0;
    sets.forEach((s) => {
      s.questions.forEach((qq) => {
        const r = state.quizProgress[`${subject.id}/${s.id}/${qq.no}`];
        if (r && r.checked) {
          totalDone++;
          if (r.correct) totalOk++;
        }
      });
    });

    const query = state.searchQuery.trim().toLowerCase();

    // 검색어가 있을 때: 매칭된 문항 목록을 한눈에 보여주고 클릭 시 해당 문제로 이동
    if (query) {
      const matches = [];
      sets.forEach((s, si) => {
        s.questions.forEach((qq, qi) => {
          const blob = [
            s.unit,
            s.title,
            stripHtml(qq.stem),
            stripHtml(qq.groupStem),
            ...(qq.blocks || []).map((b) =>
              b.html
                ? stripHtml(b.html)
                : b.table
                ? b.table.title + " " + b.table.rows.flat().join(" ")
                : ""
            ),
            ...(qq.choices || []).flat().map(stripHtml),
            qq.explanation
          ]
            .join(" ")
            .toLowerCase();
          if (blob.includes(query)) {
            matches.push({ si, qi, s, qq });
          }
        });
      });

      summaryStatsEl.innerHTML = `<span class="stat-item">검색 결과 <strong>${matches.length}</strong> / ${total}문항</span>`;

      if (matches.length === 0) {
        contentPanelEl.innerHTML = `
          <div class="empty-state-panel">
            <h3 class="empty-title">'${state.searchQuery}'에 해당하는 문항이 없습니다</h3>
            <p class="empty-desc">검색어를 지우거나 다른 단어·문법 키워드로 검색해 보세요.</p>
          </div>`;
        return;
      }

      contentPanelEl.innerHTML = `
        <div class="qp-search-list">
          ${matches
            .map(({ si, qi, s, qq }) => {
              const r = state.quizProgress[`${subject.id}/${s.id}/${qq.no}`];
              const badge =
                r && r.checked
                  ? r.correct
                    ? '<span class="qp-tag is-ok">정답</span>'
                    : '<span class="qp-tag is-ng">오답</span>'
                  : "";
              return `<button type="button" class="qp-search-item" data-jump-set="${si}" data-jump-q="${qi}">
                <div class="qp-search-meta">${s.unit} · ${s.title} · <strong>${qq.no}번</strong> ${badge}</div>
                <div class="qp-search-stem">${qq.stem}</div>
              </button>`;
            })
            .join("")}
        </div>`;

      contentPanelEl.querySelectorAll("[data-jump-set]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.quizPos[subject.id] = {
            set: Number(btn.dataset.jumpSet),
            q: Number(btn.dataset.jumpQ)
          };
          state.searchQuery = "";
          searchInputEl.value = "";
          renderContent();
        });
      });
      return;
    }

    const pos = (state.quizPos[subject.id] = state.quizPos[subject.id] || {
      set: 0,
      q: 0
    });
    pos.set = Math.min(pos.set, sets.length - 1);
    const set = sets[pos.set];
    pos.q = Math.min(pos.q, set.questions.length - 1);
    const q = set.questions[pos.q];
    const key = `${subject.id}/${set.id}/${q.no}`;
    const rec = (state.quizProgress[key] = state.quizProgress[key] || {
      picked: [],
      checked: false
    });
    const multi = q.answer.length > 1 || /모두|두\s*개/.test(stripHtml(q.stem));

    summaryStatsEl.innerHTML = `
      <span class="stat-item">전체 <strong>${total}</strong>문항</span>
      <span class="stat-item">풀이 <strong>${totalDone}</strong>/${total}</span>
      <span class="stat-item">정답 <strong>${totalOk}</strong></span>
      ${
        totalDone > 0
          ? `<button type="button" class="qp-reset-btn" id="btn-reset-quiz">풀이 초기화</button>`
          : ""
      }
    `;

    const resetBtn = document.getElementById("btn-reset-quiz");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (!confirm(`${subject.name} 풀이 기록을 모두 초기화할까요?`)) return;
        sets.forEach((s) => {
          s.questions.forEach((qq) => {
            delete state.quizProgress[`${subject.id}/${s.id}/${qq.no}`];
          });
        });
        saveJson(QUIZ_STORE_KEY, state.quizProgress);
        renderContent();
      });
    }

    const setStats = (s) => {
      let done = 0;
      let ok = 0;
      s.questions.forEach((qq) => {
        const r = state.quizProgress[`${subject.id}/${s.id}/${qq.no}`];
        if (r && r.checked) {
          done++;
          if (r.correct) ok++;
        }
      });
      return { done, ok };
    };

    // 단원별 세트 선택기
    const units = [];
    sets.forEach((s, i) => {
      let u = units.find((x) => x.unit === s.unit);
      if (!u) units.push((u = { unit: s.unit, items: [] }));
      u.items.push({ s, i });
    });

    const setPicker = units
      .map(
        (u) => `
        <div class="qp-unit">
          <div class="qp-unit-name">${u.unit}</div>
          <div class="qp-set-row">
            ${u.items
              .map(({ s, i }) => {
                const st = setStats(s);
                return `<button type="button" class="qp-set-btn${
                  i === pos.set ? " is-active" : ""
                }" data-set="${i}">
                  <span class="qp-set-title">${s.title}</span>
                  <span class="qp-set-meta">${st.done}/${s.questions.length}${
                  st.done ? ` · 정답 ${st.ok}` : ""
                }</span>
                </button>`;
              })
              .join("")}
          </div>
        </div>`
      )
      .join("");

    // 문항 번호표
    const grid = set.questions
      .map((qq, i) => {
        const r = state.quizProgress[`${subject.id}/${set.id}/${qq.no}`];
        let cls = "";
        if (r && r.checked) cls = r.correct ? " is-ok" : " is-ng";
        if (i === pos.q) cls += " is-current";
        return `<button type="button" class="qp-num${cls}" data-q="${i}">${qq.no}</button>`;
      })
      .join("");

    // 지문·표·그림 블록
    const blocks = (q.blocks || [])
      .map((b) => {
        if (b.type === "image") {
          return `<figure class="qp-figure"><img src="images/${subject.id}/${b.src}" alt="문제 그림 자료" loading="lazy"></figure>`;
        }
        if (b.type === "table" && b.table) {
          const rowsHtml = b.table.rows
            .map(
              (row) =>
                `<tr><th>${nl2br(row[0])}</th><td>${nl2br(row[1])}</td></tr>`
            )
            .join("");
          return `<div class="qp-table-wrap"><table class="qp-table"><caption>${b.table.title}</caption><tbody>${rowsHtml}</tbody></table></div>`;
        }
        return `<div class="qp-${
          b.type === "passage" ? "passage" : "extra"
        }">${nl2br(b.html)}</div>`;
      })
      .join("");

    const hasHeader = q.header && q.header.length > 0;
    const cols = hasHeader ? q.header.length : 0;
    const isSymbolOnly =
      !hasHeader &&
      (q.choices || []).length > 0 &&
      (q.choices || []).every((c) => !c.join("").trim());

    const headerRow = hasHeader
      ? `<div class="qp-choice qp-choice-head has-cols" style="--cols:${cols}"><span class="qp-mark"></span>${q.header
          .map((h) => `<span class="qp-cell">${h}</span>`)
          .join("")}</div>`
      : "";

    const choicesHtml = (q.choices || [])
      .map((cells, i) => {
        let cls = "";
        const picked = rec.picked.includes(i);
        if (picked) cls += " is-picked";
        if (rec.checked && q.answer.length) {
          if (q.answer.includes(i)) cls += " is-correct";
          else if (picked) cls += " is-wrong";
        }
        if (isSymbolOnly) {
          return `<button type="button" class="qp-choice qp-choice-symbol${cls}" data-choice="${i}"><span class="qp-mark">${CIRCLED[i]}</span></button>`;
        }
        const body = hasHeader
          ? cells.map((c) => `<span class="qp-cell">${c}</span>`).join("")
          : `<span class="qp-text">${cells.join(" ")}</span>`;
        return `<button type="button" class="qp-choice${
          hasHeader ? " has-cols" : ""
        }${cls}" style="--cols:${cols}" data-choice="${i}">
          <span class="qp-mark">${CIRCLED[i]}</span>${body}</button>`;
      })
      .join("");

    let result = "";
    if (rec.checked) {
      const ansLabel = q.answer.length
        ? q.answer.map((a) => CIRCLED[a]).join(", ")
        : q.answerText || "-";
      const verdict =
        !q.choices.length || !q.answer.length
          ? "정답 확인"
          : rec.correct
          ? "정답입니다"
          : "오답입니다";
      result = `
        <div class="qp-result ${
          !q.answer.length ? "" : rec.correct ? "is-ok" : "is-ng"
        }">
          <div class="qp-result-head"><strong>${verdict}</strong><span>정답 ${ansLabel}</span></div>
          ${
            q.explanation
              ? `<div class="qp-expl"><span class="qp-expl-label">해설</span>${nl2br(
                  q.explanation
                )}</div>`
              : ""
          }
        </div>`;
    }

    const isFirstOverall = pos.set === 0 && pos.q === 0;
    const isLastOverall =
      pos.set === sets.length - 1 && pos.q === set.questions.length - 1;

    contentPanelEl.innerHTML = `
      <div class="qp">
        <div class="qp-sets">${setPicker}</div>

        <div class="qp-bar" id="qp-active-bar">
          <div class="qp-bar-title">${set.unit} · ${set.title}</div>
          <div class="qp-bar-count"><strong>${pos.q + 1}</strong> / ${set.questions.length}</div>
        </div>
        <div class="qp-progress"><span style="width:${
          ((pos.q + 1) / set.questions.length) * 100
        }%"></span></div>
        <div class="qp-grid">${grid}</div>

        <article class="qp-card">
          ${
            q.groupStem
              ? `<div class="qp-group-stem">${nl2br(q.groupStem)}</div>`
              : ""
          }
          <div class="qp-q-head">
            <span class="qp-q-no">${q.no}</span>
            <div class="qp-stem">${nl2br(q.stem)}${
              multi ? ' <em class="qp-multi">복수 선택</em>' : ""
            }</div>
          </div>
          ${blocks}
          ${
            q.choices.length
              ? `<div class="qp-choices${
                  isSymbolOnly ? " is-symbol-row" : ""
                }">${headerRow}${choicesHtml}</div>`
              : ""
          }
          <div class="qp-actions">
            <button type="button" class="qp-btn" data-act="prev" ${
              isFirstOverall ? "disabled" : ""
            }>← 이전 문제</button>
            <div class="qp-actions-center">
              ${
                rec.checked
                  ? `<button type="button" class="qp-btn" data-act="retry">다시 풀기</button>`
                  : `<button type="button" class="qp-btn qp-btn-primary" data-act="check" ${
                      q.choices.length && !rec.picked.length ? "disabled" : ""
                    }>${q.choices.length ? "정답 확인" : "정답 보기"}</button>`
              }
            </div>
            <button type="button" class="qp-btn" data-act="next" ${
              isLastOverall ? "disabled" : ""
            }>다음 문제 →</button>
          </div>
          ${result}
        </article>
      </div>`;

    const go = (si, qi) => {
      pos.set = si;
      pos.q = qi;
      renderContent();
      const bar = document.getElementById("qp-active-bar");
      if (bar) bar.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    contentPanelEl.querySelectorAll("[data-set]").forEach((b) =>
      b.addEventListener("click", () => go(Number(b.dataset.set), 0))
    );
    contentPanelEl.querySelectorAll("[data-q]").forEach((b) =>
      b.addEventListener("click", () => go(pos.set, Number(b.dataset.q)))
    );
    contentPanelEl.querySelectorAll("[data-choice]").forEach((b) =>
      b.addEventListener("click", () => {
        if (rec.checked) return;
        const i = Number(b.dataset.choice);
        if (multi) {
          rec.picked = rec.picked.includes(i)
            ? rec.picked.filter((x) => x !== i)
            : [...rec.picked, i];
        } else {
          rec.picked = [i];
        }
        saveJson(QUIZ_STORE_KEY, state.quizProgress);
        renderContent();
      })
    );
    contentPanelEl.querySelectorAll("[data-act]").forEach((b) =>
      b.addEventListener("click", () => {
        const act = b.dataset.act;
        if (act === "check") {
          rec.checked = true;
          const a = [...q.answer].sort((x, y) => x - y).join(",");
          const p = [...rec.picked].sort((x, y) => x - y).join(",");
          rec.correct = q.answer.length ? a === p : true;
          saveJson(QUIZ_STORE_KEY, state.quizProgress);
          renderContent();
        } else if (act === "retry") {
          rec.checked = false;
          rec.picked = [];
          rec.correct = false;
          saveJson(QUIZ_STORE_KEY, state.quizProgress);
          renderContent();
        } else if (act === "next") {
          if (pos.q < set.questions.length - 1) go(pos.set, pos.q + 1);
          else if (pos.set < sets.length - 1) go(pos.set + 1, 0);
        } else if (act === "prev") {
          if (pos.q > 0) go(pos.set, pos.q - 1);
          else if (pos.set > 0)
            go(pos.set - 1, sets[pos.set - 1].questions.length - 1);
        }
      })
    );
  }

  function renderContent() {
    const subject = getActiveSubject();

    // 한 문제씩 풀기 (QUIZ_SETS가 등록된 과목)
    if (
      state.activeMode === "quiz" &&
      !state.previewSample &&
      getQuizSets(subject).length > 0
    ) {
      renderQuizPlayer(subject);
      return;
    }

    const rawItems = getActiveItems(subject);
    const query = state.searchQuery.trim().toLowerCase();
    const filtered = query
      ? rawItems.filter((item) => {
          const textBlob = [
            item.unit,
            item.title,
            item.summary,
            item.question,
            ...(item.points || []),
            ...(item.keywords || []),
            ...(item.choices || [])
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return textBlob.includes(query);
        })
      : rawItems;

    // Summary Stats
    if (state.activeMode === "concept") {
      const doneCount = rawItems.filter(
        (item, idx) => state.completedConcepts[`${subject.id}-${item.id || idx}`]
      ).length;
      summaryStatsEl.innerHTML = `
        <span class="stat-item">등록된 개념 <strong>${rawItems.length}</strong>개</span>
        ${
          rawItems.length > 0
            ? `<span class="stat-item">학습 완료 <strong>${doneCount}</strong>/${rawItems.length}</span>`
            : ""
        }
      `;
    } else {
      summaryStatsEl.innerHTML = `
        <span class="stat-item">등록된 문제 <strong>${rawItems.length}</strong>문항</span>
      `;
    }

    if (rawItems.length === 0) {
      renderEmptyState(subject);
      return;
    }

    if (filtered.length === 0) {
      contentPanelEl.innerHTML = `
        <div class="empty-state-panel">
          <h3 class="empty-title">'${state.searchQuery}'에 대한 검색 결과가 없습니다</h3>
          <p class="empty-desc">검색어를 지우거나 다른 키워드로 다시 검색해 보세요.</p>
        </div>
      `;
      return;
    }

    if (state.activeMode === "concept") {
      renderConcepts(subject, filtered);
    } else {
      renderQuestions(subject, filtered);
    }
  }

  function renderAll() {
    const subject = getActiveSubject();
    renderSubjectTabs();
    renderSubjectHeader(subject);
    renderContent();
  }

  // Event Listeners
  modeConceptBtn.addEventListener("click", () => {
    if (state.activeMode !== "concept") {
      state.activeMode = "concept";
      state.searchQuery = "";
      searchInputEl.value = "";
      syncUrlHash();
      renderAll();
    }
  });

  modeQuizBtn.addEventListener("click", () => {
    if (state.activeMode !== "quiz") {
      state.activeMode = "quiz";
      state.searchQuery = "";
      searchInputEl.value = "";
      syncUrlHash();
      renderAll();
    }
  });

  searchInputEl.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderContent();
  });

  previewToggleBtn.addEventListener("click", () => {
    state.previewSample = !state.previewSample;
    previewToggleBtn.setAttribute(
      "aria-pressed",
      state.previewSample ? "true" : "false"
    );
    previewToggleBtn.querySelector(".toggle-label").textContent =
      state.previewSample ? "빈 디자인으로 돌아가기" : "레이아웃 예시 보기";
    renderAll();
  });

  themeToggleBtn.addEventListener("click", () => {
    const isDark =
      document.documentElement.getAttribute("data-theme") === "dark";
    document.documentElement.setAttribute(
      "data-theme",
      isDark ? "light" : "dark"
    );
  });

  document.addEventListener("keydown", (e) => {
    if (
      state.activeMode !== "quiz" ||
      e.target.tagName === "INPUT" ||
      e.target.tagName === "TEXTAREA"
    ) {
      return;
    }
    const btn =
      e.key === "ArrowRight"
        ? contentPanelEl.querySelector('[data-act="next"]')
        : e.key === "ArrowLeft"
        ? contentPanelEl.querySelector('[data-act="prev"]')
        : null;
    if (btn && !btn.disabled) btn.click();
  });

  window.addEventListener("hashchange", () => {
    applyHashFromUrl();
    renderAll();
  });

  // Initialize
  applyHashFromUrl();
  renderAll();
})();

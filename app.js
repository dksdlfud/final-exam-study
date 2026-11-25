(function () {
  const subjects = window.STUDY_DATA || [];

  const state = {
    activeSubjectId: subjects[0] ? subjects[0].id : "korean",
    activeMode: "concept", // 'concept' | 'quiz'
    searchQuery: "",
    previewSample: false,
    completedConcepts: {},
    selectedAnswers: {},
    pdfIndex: {}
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
      const totalItems =
        (subject.concepts ? subject.concepts.length : 0) +
        (subject.questions ? subject.questions.length : 0);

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

    const conceptLen = state.previewSample
      ? 1
      : (subject.concepts || []).length;
    const quizLen = state.previewSample ? 1 : (subject.questions || []).length;

    conceptCountBadge.textContent = conceptLen;
    quizCountBadge.textContent = quizLen;

    const isConcept = state.activeMode === "concept";
    modeConceptBtn.setAttribute("aria-selected", isConcept ? "true" : "false");
    modeQuizBtn.setAttribute("aria-selected", !isConcept ? "true" : "false");

    searchInputEl.placeholder = isConcept
      ? `${subject.name} 개념·단원·키워드 검색...`
      : `${subject.name} 문제·단원 검색...`;
  }

  function renderEmptyState(subject) {
    const isConcept = state.activeMode === "concept";
    const modeLabel = isConcept ? "개념 정리" : "문제풀이";

    const slotsHtml = isConcept
      ? `
        <div class="blueprint-slot">
          <span class="slot-step">SLOT 01</span>
          <div class="slot-name">단원 및 핵심 주제</div>
          <p class="slot-detail">시험 범위 단원명과 핵심 개념 타이틀이 카드 상단에 표시됩니다.</p>
        </div>
        <div class="blueprint-slot">
          <span class="slot-step">SLOT 02</span>
          <div class="slot-name">개념 본문 및 요점</div>
          <p class="slot-detail">정의, 배경 설명, 시험 필수 암기 포인트가 목록 형태로 정리됩니다.</p>
        </div>
        <div class="blueprint-slot">
          <span class="slot-step">SLOT 03</span>
          <div class="slot-name">키워드 & 학습 완료 체크</div>
          <p class="slot-detail">핵심 태그와 함께 공부한 개념을 완료 체크하며 진도를 관리합니다.</p>
        </div>
      `
      : `
        <div class="blueprint-slot">
          <span class="slot-step">SLOT 01</span>
          <div class="slot-name">실전 문제 및 지문</div>
          <p class="slot-detail">단원별 출제 예상 문제와 보기 지문이 깔끔한 카드 형태로 배치됩니다.</p>
        </div>
        <div class="blueprint-slot">
          <span class="slot-step">SLOT 02</span>
          <div class="slot-name">객관식 선지 선택</div>
          <p class="slot-detail">선지를 클릭하면 즉시 정답(초록) 또는 오답(빨강) 여부가 채점됩니다.</p>
        </div>
        <div class="blueprint-slot">
          <span class="slot-step">SLOT 03</span>
          <div class="slot-name">정답 및 오답 해설</div>
          <p class="slot-detail">채점 직후 하단에 핵심 근거와 오답 풀이가 자동으로 펼쳐집니다.</p>
        </div>
      `;

    const iconSvg = isConcept
      ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h6"/><path d="M8 11h8"/></svg>`
      : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`;

    contentPanelEl.innerHTML = `
      <div class="empty-state-panel" id="empty-state-${subject.id}-${state.activeMode}">
        <div class="empty-icon-wrap" aria-hidden="true">
          ${iconSvg}
        </div>
        <h3 class="empty-title">아직 등록된 ${subject.name} ${modeLabel} 자료가 없습니다</h3>
        <p class="empty-desc">
          추후 <strong>${subject.name}</strong> 과목의 ${modeLabel} 자료를 제공해 주시면 이곳에 자동으로 채워집니다.<br />
          우측 상단의 <strong>‘레이아웃 예시 보기’</strong> 버튼을 누르면 자료가 들어갔을 때의 카드 디자인을 미리 확인할 수 있습니다.
        </p>

        <div class="structure-blueprint">
          <div class="blueprint-header">
            <span class="blueprint-label">${subject.name} · ${modeLabel} 구성 설계도</span>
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
        <p class="concept-summary">${item.summary || ""}</p>
        ${pointsHtml ? `<ul class="concept-points">${pointsHtml}</ul>` : ""}
        ${keywordsHtml ? `<div class="keyword-row">${keywordsHtml}</div>` : ""}
      `;

      const checkBtn = card.querySelector(".check-btn");
      checkBtn.addEventListener("click", () => {
        state.completedConcepts[itemKey] = !state.completedConcepts[itemKey];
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
          <span class="quiz-type-label">객관식 4~5지선다</span>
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

  function renderContent() {
    const subject = getActiveSubject();
    const rawItems = getActiveItems(subject);

    const pdfList = !state.previewSample && subject.pdfs && subject.pdfs[state.activeMode];
    if (pdfList && pdfList.length) {
      const key = subject.id + state.activeMode;
      const idx = Math.min(state.pdfIndex[key] || 0, pdfList.length - 1);
      summaryStatsEl.innerHTML = `<span class="stat-item">원본 자료 <strong>${pdfList.length}</strong>개</span>`;
      contentPanelEl.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
          ${pdfList.map((p, i) => `<button type="button" data-pdf="${i}" style="padding:6px 10px;border-radius:8px;border:1px solid #888;cursor:pointer;${i === idx ? "font-weight:700;background:#4f6df5;color:#fff" : "background:transparent;color:inherit"}">${p.title}</button>`).join("")}
        </div>
        <iframe src="${encodeURI(pdfList[idx].file)}" title="${pdfList[idx].title}" style="width:100%;height:85vh;border:1px solid #888;border-radius:8px;background:#fff"></iframe>
        <p><a href="${encodeURI(pdfList[idx].file)}" target="_blank">새 창에서 열기</a></p>`;
      contentPanelEl.querySelectorAll("[data-pdf]").forEach((b) =>
        b.addEventListener("click", () => {
          state.pdfIndex[key] = Number(b.dataset.pdf);
          renderContent();
        })
      );
      return;
    }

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
      summaryStatsEl.innerHTML = `
        <span class="stat-item">등록된 개념 <strong>${rawItems.length}</strong>개</span>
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
      syncUrlHash();
      renderAll();
    }
  });

  modeQuizBtn.addEventListener("click", () => {
    if (state.activeMode !== "quiz") {
      state.activeMode = "quiz";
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

  window.addEventListener("hashchange", () => {
    applyHashFromUrl();
    renderAll();
  });

  // Initialize
  applyHashFromUrl();
  renderAll();
})();

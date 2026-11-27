(function () {
  const subjects = window.STUDY_DATA || [];

  // Attach extracted science concept notes if loaded
  if (Array.isArray(window.SCIENCE_CONCEPTS)) {
    const sci = subjects.find((s) => s.id === "science");
    if (sci) sci.concepts = window.SCIENCE_CONCEPTS;
  }

  const CONCEPT_STORE_KEY = "study-concept-done-v1";
  const EXAM_RECORDS_KEY = "study-exam-records-v1";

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

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = String(Math.floor(s / 60)).padStart(2, "0");
    const r = String(s % 60).padStart(2, "0");
    return `${m}:${r}`;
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
    activeMode: "concept",
    searchQuery: "",
    completedConcepts: loadJson(CONCEPT_STORE_KEY, {})
  };

  // DOM Elements
  const subjectNavEl = document.getElementById("subject-tablist");
  const subjectTitleEl = document.getElementById("active-subject-title");
  const modeConceptBtn = document.getElementById("mode-btn-concept");
  const modeQuizBtn = document.getElementById("mode-btn-quiz");
  const conceptCountBadge = document.getElementById("badge-concept-count");
  const quizCountBadge = document.getElementById("badge-quiz-count");
  const searchInputEl = document.getElementById("content-search-input");
  const summaryStatsEl = document.getElementById("content-summary-stats");
  const contentPanelEl = document.getElementById("study-content-panel");

  function getActiveSubject() {
    return subjects.find((s) => s.id === state.activeSubjectId) || subjects[0];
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
      countSpan.textContent = totalItems;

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
    subjectTitleEl.textContent = subject.name;

    conceptCountBadge.textContent = getConceptCount(subject);
    quizCountBadge.textContent = getQuizCount(subject);

    const isConcept = state.activeMode === "concept";
    modeConceptBtn.setAttribute("aria-selected", isConcept ? "true" : "false");
    modeQuizBtn.setAttribute("aria-selected", !isConcept ? "true" : "false");

    searchInputEl.placeholder = isConcept
      ? `${subject.name} 개념 검색...`
      : `${subject.name} 시험 세트 검색...`;
  }

  function renderEmpty(text) {
    contentPanelEl.innerHTML = `
      <div class="empty-state-panel">
        <p class="empty-title">${text}</p>
      </div>`;
  }

  function renderConcepts(subject, items) {
    const listEl = document.createElement("div");
    listEl.className = "concept-list";

    items.forEach((item, idx) => {
      const itemKey = `${subject.id}-${item.id || idx}`;
      const isDone = Boolean(state.completedConcepts[itemKey]);

      const card = document.createElement("article");
      card.className = "concept-card anim-card";
      card.style.setProperty("--i", Math.min(idx, 10));

      const pointsHtml = (item.points || [])
        .map((pt) => `<li>${pt}</li>`)
        .join("");

      const keywordsHtml = (item.keywords || [])
        .map((kw) => `<span class="keyword-chip">#${kw}</span>`)
        .join("");

      const imagesHtml = (item.images || [])
        .map(
          (src) => `
          <figure class="concept-img-frame">
            <img src="images/${subject.id}/${src}" alt="${item.title} 요약" loading="lazy" data-zoom-src="images/${subject.id}/${src}" />
          </figure>`
        )
        .join("");

      card.innerHTML = `
        <div class="concept-card-header">
          <div>
            <span class="concept-unit">${item.unit || "개념"}</span>
            <h3 class="concept-title">${item.title}</h3>
          </div>
          <button type="button" class="check-btn" aria-pressed="${isDone ? "true" : "false"}">
            ${isDone ? "✓ 완료" : "완료 체크"}
          </button>
        </div>
        ${item.summary ? `<p class="concept-summary">${nl2br(item.summary)}</p>` : ""}
        ${imagesHtml ? `<div class="concept-images">${imagesHtml}</div>` : ""}
        ${pointsHtml ? `<ul class="concept-points">${pointsHtml}</ul>` : ""}
        ${keywordsHtml ? `<div class="keyword-row">${keywordsHtml}</div>` : ""}
      `;

      card.querySelector(".check-btn").addEventListener("click", () => {
        state.completedConcepts[itemKey] = !state.completedConcepts[itemKey];
        saveJson(CONCEPT_STORE_KEY, state.completedConcepts);
        renderContent();
      });

      listEl.appendChild(card);
    });

    contentPanelEl.innerHTML = "";
    contentPanelEl.appendChild(listEl);
  }

  function renderExamLauncher(subject) {
    const sets = getQuizSets(subject);
    const records = loadJson(EXAM_RECORDS_KEY, {});
    const query = state.searchQuery.trim().toLowerCase();

    const filteredSets = query
      ? sets.filter((s) =>
          `${s.unit} ${s.title}`.toLowerCase().includes(query)
        )
      : sets;

    const totalQ = sets.reduce((sum, s) => sum + s.questions.length, 0);
    const completedSets = sets.filter(
      (s) => records[`${subject.id}/${s.id}`]
    ).length;

    summaryStatsEl.innerHTML = `
      <span class="stat-item">총 <strong>${totalQ}</strong>문항</span>
      <span class="stat-item">응시 <strong>${completedSets}</strong>/${sets.length}세트</span>
    `;

    if (filteredSets.length === 0) {
      renderEmpty("검색 결과가 없습니다.");
      return;
    }

    const units = [];
    filteredSets.forEach((s) => {
      let u = units.find((x) => x.unit === s.unit);
      if (!u) units.push((u = { unit: s.unit, sets: [] }));
      u.sets.push(s);
    });

      const html = `
      <div class="exam-launcher">
        ${(() => {
          let cardIdx = 0;
          return units
            .map(
              (u) => `
          <section class="exam-unit-section">
            <h3 class="exam-unit-title">${u.unit}</h3>
            <div class="exam-set-grid">
              ${u.sets
                .map((s) => {
                  const rec = records[`${subject.id}/${s.id}`];
                  const recText = rec
                    ? `${rec.score}점 (${rec.ok}/${rec.total}) · ${formatSec(rec.elapsed)}`
                    : "미응시";
                  const href = `./exam.html?subject=${encodeURIComponent(
                    subject.id
                  )}&set=${encodeURIComponent(s.id)}`;
                  const ci = Math.min(cardIdx++, 10);
                  return `
                    <article class="exam-set-card anim-card" style="--i:${ci}">
                      <div class="exam-set-top">
                        <div class="exam-set-name">${s.title}</div>
                        <span class="exam-set-count">${s.questions.length}문항</span>
                      </div>
                      <div class="exam-set-bottom">
                        <span class="exam-set-record${rec ? " has-score" : ""}">${recText}</span>
                        <div class="exam-set-btns">
                          <a href="${href}&view=sheet" class="pill-btn">시험지</a>
                          <a href="${href}" class="pill-btn pill-btn-primary">${rec ? "다시 응시" : "시험 시작"}</a>
                        </div>
                      </div>
                    </article>`;
                })
                .join("")}
            </div>
          </section>`
            )
            .join("");
        })()}
      </div>`;

    contentPanelEl.innerHTML = html;
  }

  function renderContent() {
    const subject = getActiveSubject();

    if (state.activeMode === "quiz") {
      const sets = getQuizSets(subject);
      if (sets.length === 0) {
        summaryStatsEl.innerHTML = `<span class="stat-item">등록된 문제 <strong>0</strong>문항</span>`;
        renderEmpty(`${subject.name} 문제 자료가 아직 없습니다.`);
        return;
      }
      renderExamLauncher(subject);
      return;
    }

    const rawItems = subject.concepts || [];
    const query = state.searchQuery.trim().toLowerCase();
    const filtered = query
      ? rawItems.filter((item) => {
          const textBlob = [
            item.unit,
            item.title,
            item.summary,
            ...(item.points || []),
            ...(item.keywords || [])
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return textBlob.includes(query);
        })
      : rawItems;

    const doneCount = rawItems.filter(
      (item, idx) => state.completedConcepts[`${subject.id}-${item.id || idx}`]
    ).length;

    summaryStatsEl.innerHTML =
      rawItems.length > 0
        ? `<span class="stat-item">개념 <strong>${rawItems.length}</strong>개</span>
           <span class="stat-item">완료 <strong>${doneCount}</strong>/${rawItems.length}</span>`
        : `<span class="stat-item">개념 <strong>0</strong>개</span>`;

    if (rawItems.length === 0) {
      renderEmpty(`${subject.name} 개념 자료가 아직 없습니다.`);
      return;
    }

    if (filtered.length === 0) {
      renderEmpty("검색 결과가 없습니다.");
      return;
    }

    renderConcepts(subject, filtered);
  }

  function renderAll() {
    const subject = getActiveSubject();
    renderSubjectTabs();
    renderSubjectHeader(subject);
    renderContent();
  }

  // Events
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

  // Image zoom lightbox for concept summary sheets
  document.addEventListener("click", (e) => {
    const img = e.target.closest("[data-zoom-src]");
    if (img) {
      const overlay = document.createElement("div");
      overlay.className = "img-lightbox";
      overlay.innerHTML = `<img src="${img.dataset.zoomSrc}" alt="확대 보기" />`;
      overlay.addEventListener("click", () => overlay.remove());
      document.body.appendChild(overlay);
      return;
    }
  });

  // Material Ripple Feedback
  document.addEventListener("pointerdown", (e) => {
    const target = e.target.closest(".pill-btn, .subject-tab, .mode-btn, .check-btn");
    if (!target || target.disabled) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.4;
    const span = document.createElement("span");
    span.className = "m3-ripple";
    span.style.width = span.style.height = `${size}px`;
    span.style.left = `${e.clientX - rect.left - size / 2}px`;
    span.style.top = `${e.clientY - rect.top - size / 2}px`;
    target.appendChild(span);
    span.addEventListener("animationend", () => span.remove(), { once: true });
  });

  window.addEventListener("hashchange", () => {
    applyHashFromUrl();
    renderAll();
  });

  applyHashFromUrl();
  renderAll();
})();

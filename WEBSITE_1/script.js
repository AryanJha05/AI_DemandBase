/* ==========================================================================
   Working with AI — Interactive Curriculum Logic (Pure Vanilla JS)
   Works cleanly over both http(s):// and file:// URLs.
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "working_with_ai_progress_v1";

  const LESSON_LEVELS = {
    "lesson-1": "beginner",
    "lesson-2": "beginner",
    "lesson-3": "beginner",
    "lesson-4": "beginner",
    "lesson-5": "intermediate",
    "lesson-6": "intermediate",
    "lesson-7": "intermediate",
    "lesson-8": "advanced",
    "lesson-9": "advanced",
    "lesson-10": "advanced",
    "lesson-11": "advanced",
    "lesson-12": "advanced"
  };

  const TOTAL_LESSONS = Object.keys(LESSON_LEVELS).length;

  // Safe storage helpers for file:// compatibility
  function loadState() {
    const fallback = { completed: [], quizzes: {}, checklist: [] };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        quizzes: parsed.quizzes && typeof parsed.quizzes === "object" ? parsed.quizzes : {},
        checklist: Array.isArray(parsed.checklist) ? parsed.checklist : []
      };
    } catch {
      return fallback;
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or restricted file:// environments
    }
  }

  let appState = loadState();

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");

  function setMenuOpen(open) {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.contains("is-open");
      setMenuOpen(!isOpen);
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    });

    document.addEventListener("click", (event) => {
      if (
        primaryNav.classList.contains("is-open") &&
        !primaryNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Learning Progress Tracking
     ------------------------------------------------------------------------ */
  function renderProgress() {
    const completedSet = new Set(appState.completed);
    const doneCount = Object.keys(LESSON_LEVELS).filter((id) => completedSet.has(id)).length;
    const percent = Math.round((doneCount / TOTAL_LESSONS) * 100);

    const headerText = document.getElementById("header-progress-text");
    const overallPercent = document.getElementById("overall-percent");
    const progressBar = document.getElementById("overall-progressbar");
    const progressFill = document.getElementById("overall-progress-fill");
    const overallSummary = document.getElementById("overall-summary");

    if (headerText) headerText.textContent = `${doneCount} / ${TOTAL_LESSONS} Done`;
    if (overallPercent) overallPercent.textContent = `${percent}%`;
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(percent));
    if (progressFill) progressFill.style.width = `${percent}%`;
    if (overallSummary) {
      overallSummary.textContent =
        doneCount === TOTAL_LESSONS
          ? "All 12 lessons completed. Test yourself with the Final Mastery Check below!"
          : `${doneCount} of ${TOTAL_LESSONS} lessons completed. Mark lessons complete as you progress.`;
    }

    const levelCounts = { beginner: 0, intermediate: 0, advanced: 0 };
    Object.entries(LESSON_LEVELS).forEach(([id, level]) => {
      if (completedSet.has(id)) levelCounts[level] += 1;
    });

    const begEl = document.getElementById("beginner-count");
    const intEl = document.getElementById("intermediate-count");
    const advEl = document.getElementById("advanced-count");
    if (begEl) begEl.textContent = `${levelCounts.beginner} / 4`;
    if (intEl) intEl.textContent = `${levelCounts.intermediate} / 3`;
    if (advEl) advEl.textContent = `${levelCounts.advanced} / 5`;

    // Sync buttons, cards, status pills, and TOC links
    document.querySelectorAll("[data-complete-btn]").forEach((btn) => {
      const lessonId = btn.getAttribute("data-complete-btn");
      const isDone = completedSet.has(lessonId);
      btn.classList.toggle("is-done", isDone);
      btn.setAttribute("aria-pressed", String(isDone));
      const inRoadmap = Boolean(btn.closest(".roadmap-card"));
      btn.textContent = isDone ? (inRoadmap ? "Done" : "Completed") : (inRoadmap ? "Mark done" : "Mark as complete");
    });

    document.querySelectorAll("[data-status-for]").forEach((pill) => {
      const lessonId = pill.getAttribute("data-status-for");
      const isDone = completedSet.has(lessonId);
      pill.classList.toggle("is-done", isDone);
      pill.textContent = isDone ? "Completed" : "Not started";
    });

    document.querySelectorAll(".roadmap-card, .lesson-card").forEach((card) => {
      const id = card.getAttribute("data-lesson-id") || card.id;
      if (id && LESSON_LEVELS[id]) {
        card.classList.toggle("is-complete", completedSet.has(id));
      }
    });

    document.querySelectorAll("[data-toc-link]").forEach((link) => {
      const id = link.getAttribute("data-toc-link");
      link.classList.toggle("is-done", completedSet.has(id));
    });

    // Sync quiz summary
    const quizScoreEl = document.getElementById("quiz-score-summary");
    if (quizScoreEl) {
      const solvedCount = Object.values(appState.quizzes).filter(Boolean).length;
      quizScoreEl.textContent = `${solvedCount} / ${TOTAL_LESSONS}`;
    }
  }

  document.querySelectorAll("[data-complete-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lessonId = btn.getAttribute("data-complete-btn");
      const idx = appState.completed.indexOf(lessonId);
      if (idx === -1) {
        appState.completed.push(lessonId);
      } else {
        appState.completed.splice(idx, 1);
      }
      saveState(appState);
      renderProgress();
    });
  });

  /* ------------------------------------------------------------------------
     3. Roadmap Filtering & Lesson Search
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const lessonSearchInput = document.getElementById("lesson-search");
  const roadmapCards = document.querySelectorAll(".roadmap-card");
  const roadmapEmpty = document.getElementById("roadmap-empty");
  let activeLevel = "all";

  function applyRoadmapFilter() {
    const query = (lessonSearchInput ? lessonSearchInput.value : "").trim().toLowerCase();
    let visibleCount = 0;

    roadmapCards.forEach((card) => {
      const level = card.getAttribute("data-level");
      const keywords = (card.getAttribute("data-keywords") || "") + " " + card.textContent.toLowerCase();
      const matchesLevel = activeLevel === "all" || level === activeLevel;
      const matchesQuery = !query || keywords.includes(query);
      const show = matchesLevel && matchesQuery;
      card.classList.toggle("hidden", !show);
      if (show) visibleCount += 1;
    });

    if (roadmapEmpty) {
      roadmapEmpty.classList.toggle("hidden", visibleCount > 0);
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLevel = btn.getAttribute("data-level") || "all";
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      applyRoadmapFilter();
    });
  });

  if (lessonSearchInput) {
    lessonSearchInput.addEventListener("input", applyRoadmapFilter);
  }

  /* ------------------------------------------------------------------------
     4. Copy-to-Clipboard Buttons (with file:// fallback)
     ------------------------------------------------------------------------ */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (ok) resolve();
        else reject(new Error("Copy failed"));
      } catch (err) {
        document.body.removeChild(textarea);
        reject(err);
      }
    });
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    const defaultLabel = btn.textContent;
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-copy-target");
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (!targetEl) return;

      copyText(targetEl.textContent.trim())
        .then(() => {
          btn.textContent = "Copied!";
          btn.classList.add("is-copied");
          setTimeout(() => {
            btn.textContent = defaultLabel;
            btn.classList.remove("is-copied");
          }, 1600);
        })
        .catch(() => {
          btn.textContent = "Select & Copy";
          setTimeout(() => {
            btn.textContent = defaultLabel;
          }, 1600);
        });
    });
  });

  /* ------------------------------------------------------------------------
     5. Interactive 6-Component Prompt Lab (Lesson 5)
     ------------------------------------------------------------------------ */
  const PROMPT_PRESETS = {
    feature: {
      role: "Act as a Senior Full-Stack Engineer inspecting our repository.",
      task: "Task: Implement duplicate-email validation and password hashing for user registration.",
      context: "Context: Read README.md, docs/architecture.md, AGENTS.md, and inspect auth.service.js before writing code.",
      constraints: "Constraints: Make minimal changes only. Do not introduce new dependencies, touch unrelated files, or invent endpoints.",
      format: "Output Format: Return a brief summary of changed files, git diff overview, and actual test results.",
      examples: "Example Acceptance Criteria:\n- Duplicate email returns HTTP 409.\n- Password is stored as a salted hash.\n- Auth unit tests pass."
    },
    interview: {
      role: "Act as my Technical Mentor and Mock Interviewer for a backend software role.",
      task: "Task: Conduct a 3-question DSA & REST API mock round focused on my weak areas.",
      context: "Context: I know JavaScript and Node.js, have 14 days left, and struggle with time-complexity analysis.",
      constraints: "Constraints: Do not reveal full solutions immediately; give hints first. Never invent company-specific hiring claims.",
      format: "Output Format: Ask one question at a time, wait for my answer, then grade clarity, edge cases, and Big-O complexity.",
      examples: "Example Flow: Question -> My Answer -> Honest Gap Feedback -> Follow-up Question."
    },
    debug: {
      role: "Act as a Senior Debugging Engineer.",
      task: "Task: Identify the most likely root cause of the failing login test before proposing any fix.",
      context: "Context: Exact error: 'TypeError: Cannot read properties of undefined (reading id)' in auth.controller.js after recent middleware edit.",
      constraints: "Constraints: Do not modify any code yet. Distinguish verified evidence from unconfirmed assumptions.",
      format: "Output Format: 1) Likely root cause, 2) Evidence from code/error, 3) How to confirm, 4) Smallest proposed fix.",
      examples: "Example Evidence Format: [Verified] auth.middleware.js sets req.userId, while controller reads req.user.id."
    }
  };

  let activePreset = "feature";
  const labOutput = document.querySelector("#lab-output code");
  const labScore = document.getElementById("lab-score");
  const labCheckboxes = document.querySelectorAll('#prompt-lab input[type="checkbox"]');
  const presetBtns = document.querySelectorAll(".preset-btn");

  function renderPromptLab() {
    if (!labOutput || !labScore) return;
    const preset = PROMPT_PRESETS[activePreset];
    const parts = [];
    let count = 0;

    labCheckboxes.forEach((box) => {
      if (box.checked) {
        const key = box.getAttribute("data-part");
        if (preset[key]) {
          parts.push(preset[key]);
          count += 1;
        }
      }
    });

    labOutput.textContent =
      parts.length > 0
        ? parts.join("\n\n")
        : "Select at least one component on the left to assemble your prompt.";

    let rating = "Weak";
    if (count === 6) rating = "Engineered";
    else if (count >= 4) rating = "Strong";
    else if (count >= 2) rating = "Partial";

    labScore.textContent = `${count} / 6 (${rating})`;
  }

  labCheckboxes.forEach((box) => box.addEventListener("change", renderPromptLab));
  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activePreset = btn.getAttribute("data-preset") || "feature";
      presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderPromptLab();
    });
  });
  renderPromptLab();

  /* ------------------------------------------------------------------------
     6. Accessible Tabbed Documentation Viewer (Lesson 9)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-tabs]").forEach((widget) => {
    const tabs = Array.from(widget.querySelectorAll('[role="tab"]'));
    const panels = Array.from(widget.querySelectorAll('[role="tabpanel"]'));

    function activateTab(tab) {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.classList.toggle("is-active", selected);
        t.setAttribute("aria-selected", String(selected));
      });
      const targetId = tab.getAttribute("aria-controls");
      panels.forEach((p) => {
        const match = p.id === targetId;
        p.classList.toggle("is-active", match);
        p.hidden = !match;
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          const next = tabs[(index + 1) % tabs.length];
          next.focus();
          activateTab(next);
        } else if (event.key === "ArrowLeft") {
          const prev = tabs[(index - 1 + tabs.length) % tabs.length];
          prev.focus();
          activateTab(prev);
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Claim Reliability Classifier (Lesson 10)
     ------------------------------------------------------------------------ */
  const checkClassificationsBtn = document.getElementById("check-classifications-btn");
  const classifierResult = document.getElementById("classifier-result");

  if (checkClassificationsBtn && classifierResult) {
    checkClassificationsBtn.addEventListener("click", () => {
      const rows = document.querySelectorAll("#claim-classifier .classifier-row");
      let correct = 0;

      rows.forEach((row) => {
        const expected = row.getAttribute("data-answer");
        const select = row.querySelector("select");
        const chosen = select ? select.value : "";
        row.classList.remove("is-correct", "is-wrong");

        if (chosen && chosen === expected) {
          row.classList.add("is-correct");
          correct += 1;
        } else {
          row.classList.add("is-wrong");
        }
      });

      classifierResult.textContent =
        correct === rows.length
          ? `All ${rows.length} classified accurately — great distinction between facts and assumptions.`
          : `${correct} / ${rows.length} correct. Re-check highlighted rows against Rule 2's table.`;
    });
  }

  /* ------------------------------------------------------------------------
     8. Pre-Submission Checklist (Lesson 12)
     ------------------------------------------------------------------------ */
  const checklistBoxes = document.querySelectorAll('#submission-checklist input[type="checkbox"]');
  const checklistCounter = document.getElementById("checklist-counter");

  function renderChecklist() {
    const checkedSet = new Set(appState.checklist);
    let count = 0;

    checklistBoxes.forEach((box) => {
      const id = box.getAttribute("data-check-id");
      const checked = checkedSet.has(id);
      box.checked = checked;
      if (checked) count += 1;
    });

    if (checklistCounter) {
      checklistCounter.textContent = `${count} / ${checklistBoxes.length} Verified`;
    }
  }

  checklistBoxes.forEach((box) => {
    box.addEventListener("change", () => {
      const id = box.getAttribute("data-check-id");
      const idx = appState.checklist.indexOf(id);
      if (box.checked && idx === -1) {
        appState.checklist.push(id);
      } else if (!box.checked && idx !== -1) {
        appState.checklist.splice(idx, 1);
      }
      saveState(appState);
      renderChecklist();
    });
  });

  renderChecklist();

  /* ------------------------------------------------------------------------
     9. Per-Lesson Knowledge Checks
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".quiz-box").forEach((box) => {
    const quizId = box.getAttribute("data-quiz");
    const options = box.querySelectorAll(".quiz-option");
    const feedback = box.querySelector(".quiz-feedback");

    options.forEach((option) => {
      option.addEventListener("click", () => {
        const isCorrect = option.getAttribute("data-correct") === "true";

        options.forEach((opt) => opt.classList.remove("is-correct", "is-wrong"));
        option.classList.add(isCorrect ? "is-correct" : "is-wrong");

        if (feedback) {
          feedback.classList.remove("is-correct", "is-wrong");
          feedback.classList.add(isCorrect ? "is-correct" : "is-wrong");
          feedback.textContent = isCorrect
            ? "Correct! That aligns with the lesson's core principle."
            : "Not quite — review the takeaways above and try another option.";
        }

        if (quizId) {
          appState.quizzes[quizId] = isCorrect;
          saveState(appState);
          renderProgress();
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     10. Glossary Filter
     ------------------------------------------------------------------------ */
  const glossarySearch = document.getElementById("glossary-search");
  const glossaryCards = document.querySelectorAll(".glossary-card");
  const glossaryEmpty = document.getElementById("glossary-empty");

  if (glossarySearch) {
    glossarySearch.addEventListener("input", () => {
      const q = glossarySearch.value.trim().toLowerCase();
      let visible = 0;

      glossaryCards.forEach((card) => {
        const haystack = (card.getAttribute("data-term") || "") + " " + card.textContent.toLowerCase();
        const show = !q || haystack.includes(q);
        card.classList.toggle("hidden", !show);
        if (show) visible += 1;
      });

      if (glossaryEmpty) glossaryEmpty.classList.toggle("hidden", visible > 0);
    });
  }

  /* ------------------------------------------------------------------------
     11. Final Mastery Check
     ------------------------------------------------------------------------ */
  const FINAL_ANSWERS = {
    fq1: "b",
    fq2: "c",
    fq3: "a",
    fq4: "b",
    fq5: "b",
    fq6: "b"
  };

  const finalQuizForm = document.getElementById("final-quiz");
  const finalScorePill = document.getElementById("final-score-pill");
  const finalQuizResult = document.getElementById("final-quiz-result");
  const resetFinalBtn = document.getElementById("reset-final-quiz");

  if (finalQuizForm && finalScorePill && finalQuizResult) {
    finalQuizForm.addEventListener("submit", (event) => {
      event.preventDefault();
      let score = 0;
      const total = Object.keys(FINAL_ANSWERS).length;

      Object.entries(FINAL_ANSWERS).forEach(([name, expected]) => {
        const fieldset = finalQuizForm.querySelector(`input[name="${name}"]`)?.closest(".fq-item");
        const checked = finalQuizForm.querySelector(`input[name="${name}"]:checked`);
        if (!fieldset) return;

        fieldset.classList.remove("is-correct", "is-wrong");
        if (checked && checked.value === expected) {
          fieldset.classList.add("is-correct");
          score += 1;
        } else {
          fieldset.classList.add("is-wrong");
        }
      });

      finalScorePill.textContent = `Score: ${score} / ${total}`;
      if (score === total) {
        finalQuizResult.textContent = "Excellent (6 / 6)! You are ready to apply context engineering and verified agentic workflows.";
      } else if (score >= 4) {
        finalQuizResult.textContent = `Good progress (${score} / ${total}). Review any red-highlighted scenarios in the Advanced lessons.`;
      } else {
        finalQuizResult.textContent = `Scored ${score} / ${total}. Walk through the Roadmap lessons above and try again.`;
      }
    });

    if (resetFinalBtn) {
      resetFinalBtn.addEventListener("click", () => {
        finalQuizForm.reset();
        finalQuizForm.querySelectorAll(".fq-item").forEach((fs) => fs.classList.remove("is-correct", "is-wrong"));
        finalScorePill.textContent = "Score: 0 / 6";
        finalQuizResult.textContent = "";
      });
    }
  }

  /* ------------------------------------------------------------------------
     12. Reset Overall Progress
     ------------------------------------------------------------------------ */
  const resetProgressBtn = document.getElementById("reset-progress-btn");
  if (resetProgressBtn) {
    resetProgressBtn.addEventListener("click", () => {
      appState = { completed: [], quizzes: {}, checklist: [] };
      saveState(appState);
      document.querySelectorAll(".quiz-box").forEach((box) => {
        box.querySelectorAll(".quiz-option").forEach((opt) => opt.classList.remove("is-correct", "is-wrong"));
        const fb = box.querySelector(".quiz-feedback");
        if (fb) {
          fb.textContent = "";
          fb.classList.remove("is-correct", "is-wrong");
        }
      });
      renderProgress();
      renderChecklist();
    });
  }

  /* ------------------------------------------------------------------------
     13. Active Section & Syllabus Highlighting on Scroll
     ------------------------------------------------------------------------ */
  const tocLinks = document.querySelectorAll("[data-toc-link]");
  const lessonSections = document.querySelectorAll(".lesson-card");

  if ("IntersectionObserver" in window && lessonSections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            tocLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("data-toc-link") === id);
            });
          }
        });
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );

    lessonSections.forEach((section) => observer.observe(section));
  }

  // Initial paint
  renderProgress();
})();

/* ==========================================================================
   Foundations to Agents — Original AI Learning Studio Logic (Pure Vanilla JS)
   Works seamlessly via file:// and http(s)://
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "foundations_to_agents_v1";

  const LESSONS = [
    // ==================== BEGINNER (7) ====================
    {
      id: "beg-1",
      num: 1,
      level: "Beginner",
      category: "AI Fundamentals",
      pastel: "pastel-mint",
      time: "8 min",
      source: "Supplementary Curriculum",
      title: "Introduction to Artificial Intelligence",
      shortDesc: "Understand what AI is, how it differs from explicit rules, and why context drives output quality.",
      summary: "Artificial Intelligence (AI) is the discipline of building software that performs tasks requiring human-like pattern recognition, language comprehension, and reasoning.",
      concepts: [
        "Traditional software runs hand-coded if/else rules; AI models learn statistical patterns from examples.",
        "Modern AI assistants act as high-leverage collaborators for tutoring, drafting, planning, and software engineering.",
        "Core insight: AI output quality mirrors the clarity and completeness of the project context you supply."
      ],
      exampleTitle: "Rule-Based Code vs. AI Pattern Learning",
      exampleCode: `// Explicit rule: brittle keyword check\nif (text.includes("free prize")) markAsSpam();\n\n// AI model: weighs hundreds of subtle linguistic and structural signals\n// learned from labeled examples to classify intent accurately.`,
      useCases: [
        "Personalized study coaching that adapts explanations to your skill level.",
        "Turning raw project requirements into structured development tasks."
      ],
      takeaways: [
        "AI is pattern-driven software, not infallible magic.",
        "Always orient the AI to your real goal before asking for answers."
      ],
      quiz: {
        q: "How does modern AI fundamentally differ from traditional rule-based programming?",
        options: [
          "AI ignores data and guesses randomly.",
          "AI learns patterns from training data instead of relying only on manually coded rules.",
          "AI executes every answer inside a live compiler before replying."
        ],
        correct: 1,
        explanation: "AI models generalize patterns learned from training data rather than following only rigid manual rules."
      }
    },
    {
      id: "beg-2",
      num: 2,
      level: "Beginner",
      category: "AI Fundamentals",
      pastel: "pastel-peach",
      time: "7 min",
      source: "Supplementary Curriculum",
      title: "History and Evolution of AI",
      shortDesc: "Trace AI from 1950s symbolic logic and expert systems to the 2017 Transformer era.",
      summary: "AI evolved through symbolic reasoning, expert rule engines, statistical machine learning, deep neural networks, and modern transformer architectures.",
      concepts: [
        "1950s–1970s (Symbolic AI): Early search and formal logic systems launched at the 1956 Dartmouth Workshop.",
        "1980s (Expert Systems): Hand-built rule bases for specialized domains, limited by manual upkeep.",
        "1990s–2010s (ML & Deep Learning): Larger datasets and GPU compute unlocked vision, speech, and recommendation systems.",
        "2017–Present (Transformers & LLMs): Self-attention enabled fluent long-context language and code generation."
      ],
      exampleTitle: "Timeline of Major Shifts",
      exampleCode: `1956 Symbolic AI --> 1997 Statistical ML --> 2012 Deep Learning\n2017 Transformers --> 2022+ Conversational AI (ChatGPT) & Coding Agents (Codex)`,
      useCases: [
        "Recognizing why LLMs excel at language fluency yet still require factual verification.",
        "Knowing when simpler classical ML suffices instead of heavy generative models."
      ],
      takeaways: [
        "Progress accelerated whenever better architectures met larger datasets and compute.",
        "Fluency came from transformers, but verification remains a human responsibility."
      ],
      quiz: {
        q: "Which 2017 architecture unlocked modern Large Language Models?",
        options: [
          "Hand-written expert decision tables",
          "The Transformer architecture with self-attention",
          "Punch-card batch processors"
        ],
        correct: 1,
        explanation: "Transformers introduced self-attention, enabling models to track context across long sequences."
      }
    },
    {
      id: "beg-3",
      num: 3,
      level: "Beginner",
      category: "AI Fundamentals",
      pastel: "pastel-lavender",
      time: "7 min",
      source: "Core PDF + Supplementary",
      title: "Types of Artificial Intelligence",
      shortDesc: "Distinguish Narrow AI, General AI (AGI), Generative AI, and Repository Coding Agents.",
      summary: "Different AI systems have very different capabilities and visibility. Knowing what a tool can and cannot see prevents costly workflow mistakes.",
      concepts: [
        "Narrow AI: Purpose-built for a single task (spam detection, search ranking, voice transcription).",
        "General AI (AGI): Theoretical human-level versatility across any domain — not yet built.",
        "Generative AI (e.g., ChatGPT): Creates text, explanations, and plans from chat context.",
        "Agentic Coding Tools (e.g., Codex) [PDF]: Connected to a repository so they can inspect real files, edit code, and run tests."
      ],
      exampleTitle: "Key Difference from Student Notes (Page 14)",
      exampleCode: `Codex (Repository Agent): Has repository access and can inspect real source code.\nChatGPT (Separate Chat): Cannot see your local files unless you share context.`,
      useCases: [
        "Using ChatGPT for interview prep, requirement clarification, and code review.",
        "Using Codex to inspect existing source files and execute test suites."
      ],
      takeaways: [
        "Today's production systems are Narrow, Generative, or Agentic — not AGI.",
        "Never expect a standalone chat window to know what is inside your codebase."
      ],
      quiz: {
        q: "What is the practical difference between a standalone ChatGPT window and Codex?",
        options: [
          "Codex can inspect real repository files and run tests; a separate chat only knows what you paste.",
          "ChatGPT only reads HTML while Codex only reads Python.",
          "Codex never needs verification."
        ],
        correct: 0,
        explanation: "As the Student Notes emphasize, Codex has repository access while an isolated chat does not."
      }
    },
    {
      id: "beg-4",
      num: 4,
      level: "Beginner",
      category: "AI Fundamentals",
      pastel: "pastel-pink",
      time: "8 min",
      source: "Supplementary Curriculum",
      title: "How AI Works",
      shortDesc: "Follow the two-stage lifecycle of Training (learning weights) and Inference (predicting outputs).",
      summary: "AI models operate in two distinct phases: Training builds general capability across huge datasets, while Inference generates answers conditioned directly on your prompt.",
      concepts: [
        "Training: Adjusts billions of numerical parameters by predicting patterns and minimizing error.",
        "Inference: Freezes learned weights and predicts the next token sequentially given your prompt and conversation history.",
        "Context Steering: Because weights don't change during chat, your instructions and context are the primary lever controlling accuracy."
      ],
      exampleTitle: "Training vs. Inference Pipeline",
      exampleCode: `Training:  Large text/code corpus + Loss feedback --> Learned Weights\nInference: System Rules + Project Context + Prompt --> Token-by-Token Reply`,
      useCases: [
        "Understanding why giving permanent operating instructions immediately improves consistency.",
        "Explaining why missing requirements lead to plausible-sounding guesses."
      ],
      takeaways: [
        "Training creates capability; inference applies it to your immediate context.",
        "Clear constraints at inference time narrow predictions toward accurate solutions."
      ],
      quiz: {
        q: "During inference (normal chat usage), what determines the model's output?",
        options: [
          "It retrains its global weights on your computer.",
          "It uses frozen weights to predict next tokens based on your prompt and context window.",
          "It silently runs your production database."
        ],
        correct: 1,
        explanation: "Inference conditions predictions on the active context window using already-trained weights."
      }
    },
    {
      id: "beg-5",
      num: 5,
      level: "Beginner",
      category: "Machine Learning",
      pastel: "pastel-yellow",
      time: "8 min",
      source: "Supplementary Curriculum",
      title: "AI vs ML vs Deep Learning",
      shortDesc: "See how Artificial Intelligence, Machine Learning, and Deep Learning fit together cleanly.",
      summary: "AI, Machine Learning, and Deep Learning form nested disciplines — knowing the difference helps you pick the right tool for a problem.",
      concepts: [
        "Artificial Intelligence: The broadest goal of building intelligent systems.",
        "Machine Learning: Statistical algorithms (linear models, decision trees, SVMs) that learn from structured features.",
        "Deep Learning: Multi-layer neural networks that learn hierarchical features directly from raw text, images, or audio."
      ],
      exampleTitle: "Matching Problem to Approach",
      exampleCode: `Tabular numeric prediction (housing, churn) --> Classical ML (fast, explainable)\nNatural language, code, vision            --> Deep Learning / Transformers`,
      useCases: [
        "Using decision trees for interpretable credit or risk scoring.",
        "Using transformer deep learning models for code analysis and tutoring."
      ],
      takeaways: [
        "All Deep Learning is ML, and all ML is AI — not vice versa.",
        "Choose the simplest technique that meets accuracy and explainability requirements."
      ],
      quiz: {
        q: "Which hierarchy accurately nests these three fields?",
        options: [
          "AI contains Machine Learning, which contains Deep Learning.",
          "Deep Learning contains AI, which contains Machine Learning.",
          "They are completely unrelated fields."
        ],
        correct: 0,
        explanation: "Deep Learning is a specialized neural-network subset of ML, which sits inside AI."
      }
    },
    {
      id: "beg-6",
      num: 6,
      level: "Beginner",
      category: "Machine Learning",
      pastel: "pastel-blue",
      time: "8 min",
      source: "Supplementary Curriculum",
      title: "Understanding Data and Algorithms",
      shortDesc: "Explore supervised, unsupervised, and reinforcement learning — plus why data quality dominates.",
      summary: "An algorithm optimizes what you feed it. Clean, representative data and clear labels matter more than exotic model complexity.",
      concepts: [
        "Supervised Learning: Trains on labeled input-output pairs (e.g., spam vs. legitimate email).",
        "Unsupervised Learning: Groups unlabeled data into clusters or lower-dimensional patterns.",
        "Reinforcement Learning (and RLHF): Uses reward signals to align behavior — crucial in making LLMs helpful and honest."
      ],
      exampleTitle: "Three Core Learning Paradigms",
      exampleCode: `Supervised:    (Features, Label) -> Predicts future labels\nUnsupervised:  (Features only)   -> Discovers natural clusters\nReinforcement: (State, Action)   -> Optimizes cumulative reward`,
      useCases: [
        "Grouping user behaviors into cohorts (unsupervised).",
        "Aligning chat assistants to refuse guesses when facts are missing (RLHF + instructions)."
      ],
      takeaways: [
        "Garbage in, garbage out: verify data and requirements before tuning models.",
        "Human feedback alignment makes models follow instructions reliably."
      ],
      quiz: {
        q: "Which paradigm learns from unlabeled data to uncover hidden groupings?",
        options: [
          "Supervised Learning",
          "Unsupervised Learning",
          "Static Compilation"
        ],
        correct: 1,
        explanation: "Unsupervised learning discovers structure without pre-existing target labels."
      }
    },
    {
      id: "beg-7",
      num: 7,
      level: "Beginner",
      category: "Generative AI",
      pastel: "pastel-mint",
      time: "9 min",
      source: "Core PDF + Supplementary",
      title: "Introduction to Large Language Models",
      shortDesc: "Learn how LLMs read tokens, manage context, and why confident hallucinations happen.",
      summary: "Large Language Models (LLMs) process language in sub-word chunks called tokens. Understanding tokens and hallucinations is the bridge from casual chatting to disciplined AI use.",
      concepts: [
        "Token (AI) [PDF Glossary]: A small unit of text that a model reads or writes.",
        "Hallucination [PDF Glossary]: A confident AI answer that is false or invented.",
        "Core Principle [PDF]: Make the AI understand the project before asking it to implement anything."
      ],
      exampleTitle: "Essential Terms from Student Notes (Pages 21–22)",
      exampleCode: `Token (AI):    Small unit of text read or written by a model.\nHallucination: Confident AI answer that is false or invented.\nRepository:    Project files together with their version history.\nDiff:          Lines added and removed between two versions.`,
      useCases: [
        "Spotting when an LLM invents an API or company fact because context was missing.",
        "Structuring study sessions with clear roles and constraints."
      ],
      takeaways: [
        "Confidence in tone is never evidence of correctness.",
        "Structured context prevents the model from guessing."
      ],
      quiz: {
        q: "In the Student Notes glossary, what is a 'Token (AI)'?",
        options: [
          "A GitHub personal access password",
          "A small unit of text that a model reads or writes",
          "A browser cookie"
        ],
        correct: 1,
        explanation: "The PDF defines Token (AI) as a small unit of text that a model reads or writes."
      }
    },

    // ==================== INTERMEDIATE (8) ====================
    {
      id: "int-1",
      num: 8,
      level: "Intermediate",
      category: "Prompt Engineering",
      pastel: "pastel-peach",
      time: "9 min",
      source: "Working with AI: Student Notes",
      title: "Prompt Engineering",
      shortDesc: "Apply the First Chat Framework, 5-stage alignment loop, and permanent operating instructions.",
      summary: "Before starting preparation or project work, the First Chat Framework aligns the AI across 8 categories (65 questions in the Student Notes) and sets permanent behavioral rules.",
      concepts: [
        "8 Alignment Categories [PDF]: Background & Objective, Company Understanding, Role & JD, Selection Process, Student Capabilities, Preparation Strategy, AI's Role, and Communication Preferences.",
        "5-Stage Method [PDF]: Context -> Alignment -> Execution -> Evaluation -> Improvement.",
        "Permanent Operating Instructions [PDF]: Never assume prior knowledge; explain reasoning; challenge wrong assumptions; never invent company-specific info; track progress."
      ],
      exampleTitle: "Ready-to-Use First Chat Alignment Task (PDF Page 5)",
      exampleCode: `Before starting preparation, analyze all information I provided.\nYour first task:\n- Summarize your understanding of this opportunity.\n- Identify any missing information.\n- Analyze job requirements against current capabilities.\n- Suggest a structured preparation strategy.\nDo not start teaching individual topics until we have aligned.`,
      useCases: [
        "Initializing an AI interview preparation partner for an individual or cohort.",
        "Ensuring groups separate shared goals from each student's weak areas."
      ],
      takeaways: [
        "Never dump random info into the first chat — provide structured, relevant context.",
        "Force alignment before jumping into isolated questions or code."
      ],
      quiz: {
        q: "In the First Chat Framework, when should the AI begin teaching individual topics?",
        options: [
          "Before reading any job description or student background",
          "Only after summarizing its understanding, spotting missing info, and aligning on the overall strategy",
          "Simultaneously while guessing company facts"
        ],
        correct: 1,
        explanation: "The PDF template explicitly instructs: 'Do not start teaching individual topics until we have aligned on the overall strategy.'"
      }
    },
    {
      id: "int-2",
      num: 9,
      level: "Intermediate",
      category: "Prompt Engineering",
      pastel: "pastel-lavender",
      time: "11 min",
      source: "Core Framework",
      title: "The Six Components of a Good Prompt",
      shortDesc: "Structure every serious prompt with Role, Task, Context, Constraints, Output Format, and Examples.",
      summary: "Reliable prompts eliminate guesswork by explicitly specifying six complementary components — available to test interactively in the Practice Workbench.",
      concepts: [
        "1. Role: Sets standards and rigor (e.g., Senior Software Architect, Technical Interviewer).",
        "2. Task: Defines one clear objective instead of sprawling multi-feature requests.",
        "3. Context: Supplies project purpose, stack, files to inspect, and user needs.",
        "4. Constraints: States hard boundaries — minimal edits, no unapproved dependencies, out-of-scope limits.",
        "5. Output Format: Specifies diffs, complexity analysis, bullet findings, or completion reports.",
        "6. Examples: Shows target acceptance criteria, dry runs, or exact output templates."
      ],
      exampleTitle: "Six-Component Engineering Prompt",
      exampleCode: `[Role] Senior Full-Stack Engineer\n[Task] Implement duplicate-email rejection in registration\n[Context] Read README.md, architecture.md, AGENTS.md, auth.service.js\n[Constraints] Minimal changes; no new libraries; no unrelated edits\n[Output Format] Changed files summary + git diff + actual test results\n[Examples] Duplicate email returns error; valid login returns token`,
      useCases: [
        "Converting vague feature ideas into crisp Codex prompts.",
        "Running mock interviews with hints before revealing full solutions."
      ],
      takeaways: [
        "Missing Constraints are the #1 cause of unnecessary rewrites and extra libraries.",
        "Open the Practice Workbench tab to toggle all 6 components live."
      ],
      quiz: {
        q: "Which component of a prompt specifies boundaries like 'do not introduce new dependencies or edit unrelated files'?",
        options: [
          "Examples",
          "Constraints",
          "Role"
        ],
        correct: 1,
        explanation: "Constraints define explicit restrictions and boundaries."
      }
    },
    {
      id: "int-3",
      num: 10,
      level: "Intermediate",
      category: "Prompt Engineering",
      pastel: "pastel-pink",
      time: "9 min",
      source: "Working with AI: Student Notes",
      title: "Context Engineering",
      shortDesc: "Go beyond task-only prompting by sharing project purpose, constraints, and senior-engineer expectations.",
      summary: "Ultimate lesson (PDF p. 6): 'Don't just tell AI what task to perform. First explain why the task matters, what success looks like, who is involved, and what constraints exist.'",
      concepts: [
        "10 Project Context Questions [PDF]: Project, problem solved, intended users, functional requirements, tech stack, architecture, constraints, assessment objective, quality bar, and what to avoid.",
        "Define AI's Role [PDF]: Act as a senior engineer; challenge incorrect assumptions; never blindly agree; never invent APIs/libraries; inspect existing code first; prefer existing conventions; never claim code works without verification."
      ],
      exampleTitle: "Prompting vs. Context Engineering",
      exampleCode: `Simple Prompt: "Build an analytics dashboard for tracking sales."\n\nContext Engineering: Share stack, constraints, and ask AI first to list:\n- Metrics required, data source, auth/roles, filters, and unclear items.`,
      useCases: [
        "Turning simple code generation into true engineering collaboration.",
        "Catching ambiguous requirements before writing a single line of UI or API code."
      ],
      takeaways: [
        "The better the context, the better the collaboration.",
        "Senior engineer rule: never start implementation when requirements are unclear."
      ],
      quiz: {
        q: "According to Part 2 of Context Engineering, how should you instruct AI to respond to flawed suggestions?",
        options: [
          "Always agree politely and write code anyway.",
          "Challenge incorrect assumptions and ask questions when requirements are unclear.",
          "Invent missing APIs silently so development feels faster."
        ],
        correct: 1,
        explanation: "Communicating like a senior developer means challenging flawed assumptions instead of blindly agreeing."
      }
    },
    {
      id: "int-4",
      num: 11,
      level: "Intermediate",
      category: "Generative AI",
      pastel: "pastel-yellow",
      time: "7 min",
      source: "Supplementary Curriculum",
      title: "Generative AI",
      shortDesc: "Understand conditional text/code generation, strengths for synthesis, and verification guardrails.",
      summary: "Generative AI produces novel text, specifications, tests, and code conditioned on prompts — making it powerful for drafting and analysis when paired with human review.",
      concepts: [
        "Conditional Outputs: Small changes in context, examples, or constraints sharply shift generated results.",
        "High-Value Uses: Summarizing requirements, proposing edge cases, drafting task specs, explaining unfamiliar patterns.",
        "Risk Controls: Never accept unverified generated APIs, packages, or claims without running and inspecting them."
      ],
      exampleTitle: "Drafting vs. Verifying",
      exampleCode: `1. Use Generative AI to draft edge cases & task specs.\n2. Inspect real codebase conventions.\n3. Execute and test every generated line before accepting.`,
      useCases: [
        "Generating comprehensive test cases for registration and login flows.",
        "Translating messy client requests into structured acceptance criteria."
      ],
      takeaways: [
        "Treat generative AI output as a draft until verified through execution.",
        "Pair generation with explicit acceptance criteria."
      ],
      quiz: {
        q: "What makes a generative AI output trustworthy enough to commit to a codebase?",
        options: [
          "Confident wording in the chat reply",
          "Code inspection, requirement alignment, and observed passing test runs",
          "Long response length"
        ],
        correct: 1,
        explanation: "Only real inspection and execution verify that generated code works."
      }
    },
    {
      id: "int-5",
      num: 12,
      level: "Intermediate",
      category: "Generative AI",
      pastel: "pastel-blue",
      time: "8 min",
      source: "Core PDF + Supplementary",
      title: "AI Tools and Applications",
      shortDesc: "Combine conversational tools, repository coding agents, documentation, and Git cleanly.",
      summary: "Modern AI proficiency is a multi-tool craft: conversational AI for reasoning, coding agents for repository execution, markdown docs for memory, and Git for safety.",
      concepts: [
        "Conversational AI (ChatGPT): Architecture discussions, clarifying requirements, generating Codex prompts, and reviewing diffs/reports.",
        "Coding Agents (Codex): Inspecting repositories, editing targeted files, running commands and tests.",
        "Supporting Tooling: README.md, architecture.md, AGENTS.md, task specs, and Git branches/checkpoints."
      ],
      exampleTitle: "Right Tool for Each Job",
      exampleCode: `Clarify ambiguous brief  --> ChatGPT\nInspect existing files   --> Codex (read-only first)\nSave safe rollback point --> Git branch / commit checkpoint`,
      useCases: [
        "Interview preparation roadmaps and mock interviews.",
        "Full-stack engineering assessments with verified documentation."
      ],
      takeaways: [
        "Separate high-level planning from repository-level code execution.",
        "Version control and documentation amplify every AI tool."
      ],
      quiz: {
        q: "Why pair ChatGPT/Codex workflows with Git checkpoints?",
        options: [
          "So you can inspect AI diffs and roll back cleanly if an edit breaks behavior.",
          "Because Git writes prompts automatically.",
          "To store API passwords in public commits."
        ],
        correct: 0,
        explanation: "Git checkpoints let you inspect exact changes and safely reverse broken edits."
      }
    },
    {
      id: "int-6",
      num: 13,
      level: "Intermediate",
      category: "AI Development",
      pastel: "pastel-mint",
      time: "9 min",
      source: "Working with AI: Student Notes",
      title: "Working with AI Coding Assistants",
      shortDesc: "Run read-only repository inspections first, extend existing patterns, and keep edits minimal.",
      summary: "Before asking a coding assistant to create or edit files, require a read-only inspection so it grounds every decision in your actual codebase.",
      concepts: [
        "Read-Only Inspection [PDF Part 5, Step 2]: Analyze structure, dependencies, APIs, DB models, auth, reusable utilities, tests, and conventions without editing.",
        "Extend Before Replacing [PDF Step 3]: Don't add Next.js, Redis, or Redux to an Express/Context app unless requirements justify it.",
        "Minimal Changes [PDF Rule 4]: Ask for the smallest possible changes; forbid refactoring unrelated code."
      ],
      exampleTitle: "Read-Only Inspection Prompt (PDF Page 13)",
      exampleCode: `Inspect the existing repository without modifying any files.\nAnalyze: structure, frameworks, dependencies, existing endpoints, DB models,\nauth implementation, reusable utilities, testing setup, and patterns.\nDo not install packages or modify files.\nReturn: Verified findings, Important files, Conventions, Issues, Missing info.`,
      useCases: [
        "Safely onboarding an AI assistant onto an existing MERN or Python repository.",
        "Avoiding duplicate helper functions or incompatible libraries."
      ],
      takeaways: [
        "Inspection before modification prevents hallucinated imports and duplicate code.",
        "Distinguish verified findings from assumptions in every report."
      ],
      quiz: {
        q: "What is the guiding architectural principle from Step 3 of the Student Notes?",
        options: [
          "Rewrite the app into microservices before adding features.",
          "Extend the existing architecture before introducing a new one.",
          "Add new state-management libraries for every page."
        ],
        correct: 1,
        explanation: "Always extend existing verified architecture unless requirements truly justify new layers."
      }
    },
    {
      id: "int-7",
      num: 14,
      level: "Intermediate",
      category: "AI Development",
      pastel: "pastel-peach",
      time: "10 min",
      source: "Working with AI: Student Notes",
      title: "ChatGPT and Codex Workflows",
      shortDesc: "Run the 3-stage loop: Plan with ChatGPT, Execute with Codex, Review & Verify with ChatGPT.",
      summary: "ChatGPT and Codex play complementary roles: ChatGPT reasons about specs and reviews diffs; Codex inspects real files, implements changes, and runs tests.",
      concepts: [
        "Stage 1 (ChatGPT — Planning): Understand requirements, spot edge cases, prepare structured Codex instructions (not blind code).",
        "Stage 2 (Codex — Execution): Inspect repo, follow AGENTS.md, modify targeted files, run tests, emit a factual Completion Report.",
        "Stage 3 (ChatGPT — Review): Check all requirements, missing functionality, bugs/security, convention adherence, test coverage, and assumptions."
      ],
      exampleTitle: "Codex Implementation Prompt Sections (PDF Page 15)",
      exampleCode: `# Task: Implement User Authentication\n## Objective & Context (README.md, architecture.md, AGENTS.md, task spec)\n## Instructions (numbered steps reusing existing models)\n## Restrictions (no unnecessary deps, no unrelated edits, no hardcoded secrets)\n## Testing (explicit test cases)\n## Completion Report (files, summary, deps, actual test results, assumptions)`,
      useCases: [
        "Implementing user authentication step by step without breaking existing routes.",
        "Maintaining strict auditability across every feature sprint."
      ],
      takeaways: [
        "Never assume Codex succeeded simply because it reported completion — inspect diffs and tests.",
        "Always include both diffs and test results when reviewing in ChatGPT."
      ],
      quiz: {
        q: "When asking ChatGPT to help build authentication in an existing repo, what should you ask it to generate first?",
        options: [
          "A detailed implementation instruction prompt for Codex grounded in your documented architecture.",
          "Complete untested code files without knowing your repo structure.",
          "Random CSS animations."
        ],
        correct: 0,
        explanation: "Part 6 Step 1 advises generating a detailed Codex implementation instruction rather than blind code."
      }
    },
    {
      id: "int-8",
      num: 15,
      level: "Intermediate",
      category: "AI Development",
      pastel: "pastel-lavender",
      time: "10 min",
      source: "Working with AI: Student Notes",
      title: "AI-Assisted Software Development",
      shortDesc: "Follow the 13-step lifecycle and decompose full applications into small, single-objective tasks.",
      summary: "Never ask AI to build an entire application in one prompt. Break work into small, sequential modules with clear objectives, scope, and acceptance criteria.",
      concepts: [
        "Step 1 — Clarify Requirements [PDF]: Extract functional/non-functional needs, user roles, APIs, security, and unclear items.",
        "Step 4 — Module Decomposition [PDF]: 1. Setup -> 2. Auth -> 3. Data Ingestion -> 4. Backend APIs -> 5. Frontend -> 6. Integration -> 7. Testing & Optimization.",
        "13-Step Master Workflow [PDF]: Understand -> Inspect -> Architect -> Maintain Docs -> Break Tasks -> Prompt Codex -> Execute -> Review -> Validate -> Update Docs -> Next Task."
      ],
      exampleTitle: "Single-Task Specification Discipline",
      exampleCode: `Bad:  "Build an entire analytics dashboard with auth, ingestion, and charts."\nGood: "Task 04: Build date-filtered analytics API using existing Express routes\n       and MongoDB models. Out of scope: auth changes and frontend UI."`,
      useCases: [
        "Executing technical assessments that test architecture, edge cases, and interview explainability.",
        "Preventing interconnected AI assumptions across frontend and backend."
      ],
      takeaways: [
        "One clear objective per task keeps changes inspectable and testable.",
        "Assessment objective: working, maintainable, secure, tested, and explainable by you."
      ],
      quiz: {
        q: "What should each decomposed task include before you send it to a coding agent?",
        options: [
          "One clear objective, defined scope, technical context, acceptance criteria, and testing requirements.",
          "Only a two-word title.",
          "Permission to redesign unrelated modules."
        ],
        correct: 0,
        explanation: "Clear boundaries and acceptance criteria stop the AI from making conflicting assumptions."
      }
    },

    // ==================== ADVANCED (9) ====================
    {
      id: "adv-1",
      num: 16,
      level: "Advanced",
      category: "Advanced AI",
      pastel: "pastel-mint",
      time: "10 min",
      source: "Working with AI: Student Notes",
      title: "AI Agents and Agentic Workflows",
      shortDesc: "Use AGENTS.md and per-feature task specifications so coding agents operate with persistent discipline.",
      summary: "Across 30 tasks, repeating repository rules in every prompt wastes tokens and invites mistakes. AGENTS.md and task specs act as durable instructions for coding agents.",
      concepts: [
        "AGENTS.md [PDF Page 9]: Placed in the project root as markdown instructions for Codex and other coding agents — NOT an executable agent.py script.",
        "Verify Loading [PDF]: Ask Codex 'Summarize the current instructions.' and confirm your rules appear.",
        "description.md / docs/tasks/ [PDF Page 10]: The most important file in the ChatGPT-to-Codex workflow — defines Objective, Requirements, Constraints, Expected Files, Acceptance Criteria, and Out of Scope."
      ],
      exampleTitle: "AGENTS.md Essential Sections (PDF Page 9)",
      exampleCode: `# Instructions for AI Coding Agents\n## Role: Act as a senior full-stack developer.\n## Project Rules: Follow existing architecture; no unnecessary deps; reuse utils.\n## Before Implementation: Inspect files; understand code; explain plan.\n## After Implementation: Run tests; inspect changes; list unverified assumptions.\n## Restrictions: Never hardcode secrets, invent APIs, or silently alter schemas.`,
      useCases: [
        "Ensuring every agent session respects project conventions automatically.",
        "Separating feature specs into docs/tasks/task-01-setup.md, task-02-authentication.md, etc."
      ],
      takeaways: [
        "Keep a separate spec file per substantial feature rather than overwriting one file.",
        "Verify that your agent actually loads AGENTS.md."
      ],
      quiz: {
        q: "Why is `AGENTS.md` preferred over a generic `agent.py` file for Codex repository rules?",
        options: [
          "`AGENTS.md` is the recognized convention Codex reads automatically before work, whereas `agent.py` is not treated as an instruction file.",
          "Codex only reads files larger than 10 MB.",
          "Python scripts cannot hold text."
        ],
        correct: 0,
        explanation: "The PDF warns that a generic agent.py is not automatically treated as an instruction file by Codex."
      }
    },
    {
      id: "adv-2",
      num: 17,
      level: "Advanced",
      category: "Advanced AI",
      pastel: "pastel-yellow",
      time: "10 min",
      source: "Working with AI: Student Notes",
      title: "AI System Architecture",
      shortDesc: "Design verified README.md, architecture.md, ADR decision logs, and clean repository structure.",
      summary: "README.md explains what the system is and how to run it; architecture.md documents how it is engineered and why architectural choices were made.",
      concepts: [
        "README.md (12 Sections) [PDF]: Overview, Problem, Features, Tech Stack, Prerequisites, Installation, Env Vars, Running, API Overview, DB Overview, Conventions, Current Status — containing only verified facts.",
        "architecture.md [PDF]: High-level architecture, folder structure tree, and Architectural Decisions (Decision, Reason, Alternatives, Trade-offs).",
        "Recommended Layout [PDF Part 10]: client/src/, server/src/, docs/ (architecture.md, decisions.md, tasks/), tests/, AGENTS.md, README.md, .env.example, .gitignore."
      ],
      exampleTitle: "Architectural Decision Record (PDF Page 8)",
      exampleCode: `## Authentication Strategy\nDecision: Use JWT-based authentication.\nReason: Frontend and backend communicate through REST APIs.\nAlternatives: Session-based authentication, OAuth.\nTrade-offs: Simplifies stateless API auth; token storage & expiry need care.`,
      useCases: [
        "Pointing Codex to documented state management when it suggests an unapproved library.",
        "Enabling new engineers or interviewers to grasp system layout in minutes."
      ],
      takeaways: [
        "Never store unverified AI suggestions as facts inside README.md.",
        "Adapt folder structure to your project rather than creating empty folders blindly."
      ],
      quiz: {
        q: "What rule governs what should be written in `README.md` according to the Student Notes?",
        options: [
          "Include every speculative library the AI mentions.",
          "Include only verified project information, not everything the AI suggests.",
          "Leave out setup commands and environment variables."
        ],
        correct: 1,
        explanation: "Page 7 states: 'Important rule: README should contain verified information, not everything the AI suggests.'"
      }
    },
    {
      id: "adv-3",
      num: 18,
      level: "Advanced",
      category: "Advanced AI",
      pastel: "pastel-blue",
      time: "9 min",
      source: "Working with AI: Student Notes",
      title: "Context Windows and Token Management",
      shortDesc: "Maximize signal over noise: sufficient context, targeted file reads, diffs, and context summaries.",
      summary: "Part 8 of the Student Notes teaches: 'Longer prompts do not necessarily mean better answers. Aim for sufficient context, not maximum context.'",
      concepts: [
        "9 Token-Saving Practices [PDF]: Dedicated project chat, README.md & AGENTS.md, task-specific prompts, small tasks, targeted inspection, ask for diffs, concise replies, avoid repeated explanations, summarize completed tasks.",
        "Context Summaries [PDF]: Periodically capture Project, Tech Stack, Architecture, Completed, Current Task, Important Decisions, Pending, Known Issues, Next Action.",
        "Critical Rule [PDF]: A summary is a convenience — NOT a replacement for real source code, AGENTS.md, or verified documentation."
      ],
      exampleTitle: "Token-Efficient Context Summary (PDF Page 18)",
      exampleCode: `# Current Project Context\n## Completed: Project setup, Authentication, Dashboard API\n## Current Task: Implement date-based analytics filtering\n## Important Decisions: JWT auth; existing DB models retained; Context API\n## Pending: Date filtering, Integration testing\n## Next Action: Implement date filtering without touching auth module.`,
      useCases: [
        "Keeping multi-hour coding sessions crisp and on-target.",
        "Requesting diffs so AI never burns tokens regenerating 500-line files for a 5-line fix."
      ],
      takeaways: [
        "Send only task-relevant files for each step.",
        "Pair summaries with real repository inspection rather than relying on memory alone."
      ],
      quiz: {
        q: "Why should you ask an AI for diffs instead of complete file rewrites on small changes?",
        options: [
          "It saves tokens, reduces accidental edits to unrelated lines, and makes review faster.",
          "Browsers cannot display full files.",
          "Diffs bypass the need for testing."
        ],
        correct: 0,
        explanation: "Asking for diffs avoids regenerating complete files and keeps edits focused and reviewable."
      }
    },
    {
      id: "adv-4",
      num: 19,
      level: "Advanced",
      category: "Advanced AI",
      pastel: "pastel-pink",
      time: "10 min",
      source: "Working with AI: Student Notes",
      title: "Hallucinations and AI Limitations",
      shortDesc: "Apply all 10 anti-hallucination rules and classify every claim before acting on it.",
      summary: "Hallucinations cannot be eliminated completely, but disciplined verification, claim classification, and dependency checks contain them reliably.",
      concepts: [
        "Rules 1–5 [PDF]: Never let AI assume missing info; separate Verified / Assumption / Recommendation / Unknown; inspect existing code; ask for minimal changes; define measurable acceptance criteria.",
        "Rule 10 — Package Verification [PDF]: Before installing any AI-suggested package, verify exact spelling, publisher/repo, official docs, active maintenance, and whether the project already has an equivalent."
      ],
      exampleTitle: "4-Way Reliability Classification (PDF Page 16)",
      exampleCode: `Verified       --> Confirmed from actual files or requirements\nAssumption     --> Information not yet confirmed\nRecommendation --> Suggested approach (must NOT be treated as a requirement)\nUnknown        --> Missing detail that requires clarification`,
      useCases: [
        "Preventing typosquatted or hallucinated npm/PyPI dependencies.",
        "Keeping AI-suggested enhancements clearly separate from required scope."
      ],
      takeaways: [
        "Test your skill with the Fact vs. Assumption Lab in the Practice Workbench.",
        "Always ask for clarification when missing details affect implementation."
      ],
      quiz: {
        q: "Why is it important to separate 'Recommendation' from 'Verified' requirements?",
        options: [
          "So optional AI suggestions are not silently treated as mandatory project requirements.",
          "Because recommendations are always invalid.",
          "To increase token count."
        ],
        correct: 0,
        explanation: "The PDF explains that classifying claims stops recommendations from being treated as requirements."
      }
    },
    {
      id: "adv-5",
      num: 20,
      level: "Advanced",
      category: "AI Development",
      pastel: "pastel-peach",
      time: "9 min",
      source: "Working with AI: Student Notes",
      title: "Debugging AI-Generated Code",
      shortDesc: "Combine Git checkpoints, self-review challenges, and evidence-first root-cause prompts.",
      summary: "Never tell an AI 'it doesn't work' and let it rewrite code blindly. Use Git checkpoints before edits, demand a root-cause analysis with evidence, and review every diff.",
      concepts: [
        "Rule 7 — Git Checkpoints [PDF]: `git status`, `git switch -c feature/auth`, `git add -p`, `git commit`, `git diff`, `git restore <file>`.",
        "Git Cautions [PDF]: `git add -p` skips brand-new untracked files (add them by name), and `git restore` permanently discards uncommitted edits.",
        "Rule 8 & 9 [PDF]: Challenge AI to review its own code for bugs/security without rewriting first; debug with exact error, repro steps, expected vs. actual behavior, and recent diff."
      ],
      exampleTitle: "Evidence-Based Debugging Prompt (PDF Page 17)",
      exampleCode: `Something is failing. Do not change any code yet.\nExact error message: <paste>\nSteps to reproduce: <list>\nExpected behaviour: <describe>\nActual behaviour: <describe>\nRecent changes: <diff or summary>\nIdentify the most likely root cause, show evidence, and say how to confirm it.\nPropose the smallest fix only after that.`,
      useCases: [
        "Diagnosing subtle middleware or state bugs without cascading rewrites.",
        "Maintaining clean recovery checkpoints before every feature."
      ],
      takeaways: [
        "Diagnose with evidence first; apply the smallest fix second.",
        "Inspect `git diff` after every AI edit."
      ],
      quiz: {
        q: "In Rule 9 (Debug with evidence), what should you tell the AI NOT to do while diagnosing?",
        options: [
          "Do not inspect error messages.",
          "Do not change any code yet — identify root cause and evidence first.",
          "Do not mention reproduction steps."
        ],
        correct: 1,
        explanation: "Holding code edits until root cause and evidence are confirmed prevents blind guesswork."
      }
    },
    {
      id: "adv-6",
      num: 21,
      level: "Advanced",
      category: "AI Development",
      pastel: "pastel-lavender",
      time: "10 min",
      source: "Working with AI: Student Notes",
      title: "Verification and Testing",
      shortDesc: "Verify through live execution, automated test suites, and requirement traceability matrices.",
      summary: "Rule 6 is non-negotiable: 'A generated response is not proof of working software.' Only observed execution and passing tests count as verification.",
      concepts: [
        "6 Execution Checks [PDF]: Run the app, run unit/integration tests, verify API responses, inspect browser console & server logs, validate database records, and test edge cases.",
        "Automated Testing [PDF]: Test AI-written code directly; conversational review alone is insufficient.",
        "Requirement Traceability [PDF]: Link every requirement -> implementation file -> test case -> status."
      ],
      exampleTitle: "Requirement Traceability Example (PDF Page 20)",
      exampleCode: `Requirement               | Implementation  | Test                      | Status\nDuplicate email rejected  | auth.service.js | Register same email twice | Verified`,
      useCases: [
        "Running the 18-point Pre-Submission Checklist before shipping.",
        "Proving every acceptance criterion is backed by an executed test."
      ],
      takeaways: [
        "Never claim a test passed unless you ran it after your final edit and observed the result.",
        "Check both happy paths and failure edge cases."
      ],
      quiz: {
        q: "What does 'Requirement traceability' mean in Part 9 of the Student Notes?",
        options: [
          "Deleting old requirements after coding.",
          "Mapping every requirement to a concrete implementation file and an executed test.",
          "Tracking how many prompts were sent."
        ],
        correct: 1,
        explanation: "Traceability maps every requirement to both its implementation and its verification test."
      }
    },
    {
      id: "adv-7",
      num: 22,
      level: "Advanced",
      category: "Advanced AI",
      pastel: "pastel-mint",
      time: "9 min",
      source: "Core PDF + Supplementary",
      title: "AI Security and Responsible AI",
      shortDesc: "Safeguard credentials with .env hygiene, verify auth vs. authorization, and own every line of code.",
      summary: "AI-assisted engineering demands rigorous security habits: never expose secrets to prompts or Git, verify both identity and permissions, and understand every line you ship.",
      concepts: [
        "Protect Sensitive Data [PDF]: Never paste real passwords, API keys, or personal data into prompts. Store secrets in `.env`, add `.env` to `.gitignore`, and commit only `.env.example` with placeholders.",
        "Security Review [PDF]: Inspect authentication (who a user is), authorization (what they are allowed to do), input validation, and database queries.",
        "Developer Ownership [PDF]: Never submit code you cannot explain in a review or interview."
      ],
      exampleTitle: "Secret Isolation Checklist",
      exampleCode: `# .gitignore\n.env\n\n# .env.example (safe template committed to Git)\nPORT=5000\nJWT_SECRET=your_secret_placeholder\nDATABASE_URL=your_database_url_placeholder`,
      useCases: [
        "Preventing accidental leaks of cloud keys in chat logs or repositories.",
        "Auditing API routes so users cannot read or modify other users' records."
      ],
      takeaways: [
        "Keep real credentials out of prompts and out of version control.",
        "You are accountable for security, privacy, and correctness — not the AI."
      ],
      quiz: {
        q: "According to the Student Notes glossary, what is the difference between Authentication and Authorization?",
        options: [
          "Authentication checks who a user is; Authorization checks what a user is allowed to do.",
          "They are identical terms.",
          "Authorization only applies to CSS files."
        ],
        correct: 0,
        explanation: "Authentication verifies identity; authorization enforces permissions."
      }
    },
    {
      id: "adv-8",
      num: 23,
      level: "Advanced",
      category: "Advanced AI",
      pastel: "pastel-yellow",
      time: "10 min",
      source: "Working with AI: Student Notes",
      title: "Advanced AI Development Workflows",
      shortDesc: "Upgrade standard AI habits with mandatory doc sync, diff-backed reviews, and the 6-phase checklist.",
      summary: "Part 9 and Part 11 of the Student Notes turn ad-hoc prompting into a repeatable, audit-ready engineering workflow.",
      concepts: [
        "Strengthened Workflow [PDF Part 9]: Keep dedicated project chats, structured master prompts, senior-dev rules, and ChatGPT->Codex prompts; upgrade Codex reviews by including diffs and test results; make doc updates mandatory.",
        "6-Phase Final Checklist [PDF Part 11]: Before starting -> Project setup -> Before feature -> During implementation -> After implementation -> Before submission."
      ],
      exampleTitle: "Before vs. Upgraded Habit (PDF Page 19)",
      exampleCode: `Pasting Codex summary only --> Upgrade: include git diff + test output\nUsing agent.py             --> Upgrade: clarify purpose + add AGENTS.md\nOptional doc updates       --> Upgrade: mandatory after verified changes`,
      useCases: [
        "Coordinating multi-feature builds with zero architectural drift.",
        "Using the 18-point Pre-Submission Checklist in the Practice Workbench."
      ],
      takeaways: [
        "Documentation updates are mandatory after verified changes.",
        "Every phase from setup to submission has explicit verification gates."
      ],
      quiz: {
        q: "When should project documentation (`README.md`, `architecture.md`) be updated in an AI workflow?",
        options: [
          "Never after initial setup.",
          "Mandatorily after verified changes.",
          "Before verifying whether the code even works."
        ],
        correct: 1,
        explanation: "Part 9 marks documentation updates as mandatory after verified changes."
      }
    },
    {
      id: "adv-9",
      num: 24,
      level: "Advanced",
      category: "Advanced AI",
      pastel: "pastel-blue",
      time: "11 min",
      source: "Working with AI: Student Notes",
      title: "Real-World AI Applications",
      shortDesc: "Master the 'Build a to-do app' capstone exercise — from clarifying questions to peer-audited specs.",
      summary: "Put the entire curriculum into action using the Student Notes' final practice exercise and see how disciplined context engineering applies to real-world software.",
      concepts: [
        "Client Request [PDF Page 22]: 'Build a to-do app.'",
        "5-Step Execution: (1) Write 5+ clarifying questions before code; (2) Answer reasonably & mark each as an Assumption; (3) Draft `docs/tasks/task-01-setup.md` with Objective, Requirements, Constraints, Acceptance Criteria & Out of Scope; (4) Convert into a Codex prompt with testing & completion report; (5) Swap with a peer to spot one remaining thing the AI would have to guess."
      ],
      exampleTitle: "Capstone Walkthrough (PDF Practice Exercise)",
      exampleCode: `Clarifying Questions: Single-user or multi-user? Web or CLI? Storage? Filters?\nMarked Assumption: [Assumption] Single-user browser app using localStorage.\nTask Spec: docs/tasks/task-01-setup.md (with clear Out of Scope).\nPeer Audit: Ask a partner to find ONE hidden ambiguity AI would guess.`,
      useCases: [
        "Scoping ambiguous client or product manager requests cleanly.",
        "Delivering production web apps, internal dashboards, and AI study platforms."
      ],
      takeaways: [
        "Finding what an AI would have to guess BEFORE coding is the hallmark of context mastery.",
        "You are ready to apply AI rigorously from first principles to verified delivery."
      ],
      quiz: {
        q: "In the 'Build a to-do app' exercise, what is the first thing you should do after receiving the request?",
        options: [
          "Generate a full backend database immediately.",
          "Write at least five clarifying questions before any code and mark reasonable answers as assumptions.",
          "Skip acceptance criteria because it is a small app."
        ],
        correct: 1,
        explanation: "Clarifying requirements and explicitly marking assumptions prevents the AI from guessing silently."
      }
    }
  ];

  const GLOSSARY_TERMS = [
    { term: "Hallucination", def: "A confident AI answer that is false or invented (PDF Glossary)." },
    { term: "Token (AI)", def: "A small unit of text that a model reads or writes (PDF Glossary)." },
    { term: "Context Window", def: "The active text budget (measured in tokens) a model can attend to at once." },
    { term: "Repository", def: "The project's files together with their complete version history (PDF Glossary)." },
    { term: "Diff", def: "The exact lines added and removed between two versions (PDF Glossary)." },
    { term: "Acceptance Criteria", def: "Measurable conditions that must be met for a task to count as done (PDF Glossary)." },
    { term: "REST API", def: "A standard way for programs to exchange data over HTTP (PDF Glossary)." },
    { term: "JWT", def: "JSON Web Token — a signed token often used to prove identity (PDF Glossary)." },
    { term: "Authentication", def: "Checking who a user is (PDF Glossary)." },
    { term: "Authorization", def: "Checking what a user is allowed to do (PDF Glossary)." },
    { term: "Environment Variable", def: "A configuration value kept outside the source code (PDF Glossary)." },
    { term: "AGENTS.md", def: "Repository-root markdown instructions read by Codex and coding agents before work." }
  ];

  /* ------------------------------------------------------------------------
     State Management (Safe for file://)
     ------------------------------------------------------------------------ */
  function loadState() {
    const defaults = {
      completed: [],
      quizzes: {},
      checklist: [],
      activeLessonId: "beg-1",
      activeView: "explore"
    };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const p = JSON.parse(raw);
      return {
        completed: Array.isArray(p.completed) ? p.completed : [],
        quizzes: p.quizzes && typeof p.quizzes === "object" ? p.quizzes : {},
        checklist: Array.isArray(p.checklist) ? p.checklist : [],
        activeLessonId: LESSONS.some((l) => l.id === p.activeLessonId) ? p.activeLessonId : "beg-1",
        activeView: ["explore", "studio", "workbench"].includes(p.activeView) ? p.activeView : "explore"
      };
    } catch {
      return defaults;
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore restricted file:// storage
    }
  }

  let state = loadState();
  let filterCat = "all";
  let filterLevel = "all";

  function esc(str) {
    return str
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("Copy failed"));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  function bindCopy(btn, getText) {
    const original = btn.textContent;
    btn.addEventListener("click", () => {
      copyText(getText()).then(() => {
        btn.textContent = "Copied!";
        btn.classList.add("is-copied");
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove("is-copied");
        }, 1500);
      }).catch(() => {
        btn.textContent = "Copy";
      });
    });
  }

  /* ------------------------------------------------------------------------
     View Switching & Mobile Nav
     ------------------------------------------------------------------------ */
  const studioNav = document.getElementById("studio-nav");
  const mobileToggle = document.getElementById("mobile-nav-toggle");

  function switchView(viewName, scrollTop = false) {
    state.activeView = viewName;
    saveState();

    document.querySelectorAll(".nav-tab").forEach((tab) => {
      tab.classList.toggle("is-active", tab.getAttribute("data-view") === viewName);
    });

    ["explore", "studio", "workbench"].forEach((v) => {
      const el = document.getElementById(`view-${v}`);
      if (!el) return;
      const active = v === viewName;
      el.classList.toggle("is-active", active);
      el.hidden = !active;
    });

    if (studioNav?.classList.contains("is-open")) {
      studioNav.classList.remove("is-open");
      mobileToggle?.setAttribute("aria-expanded", "false");
    }

    if (scrollTop) {
      document.getElementById("top")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  document.querySelectorAll(".nav-tab[data-view]").forEach((tab) => {
    tab.addEventListener("click", () => switchView(tab.getAttribute("data-view"), false));
  });

  document.querySelectorAll("[data-view-jump]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      switchView(btn.getAttribute("data-view-jump"), true);
    });
  });

  if (mobileToggle && studioNav) {
    mobileToggle.addEventListener("click", () => {
      const open = studioNav.classList.toggle("is-open");
      mobileToggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* ------------------------------------------------------------------------
     Progress & Mastery Renderers
     ------------------------------------------------------------------------ */
  function renderProgress() {
    const doneSet = new Set(state.completed);
    const totalDone = LESSONS.filter((l) => doneSet.has(l.id)).length;
    const pct = Math.round((totalDone / LESSONS.length) * 100);
    const quizzesSolved = Object.values(state.quizzes).filter(Boolean).length;

    document.getElementById("header-progress-text").textContent = `${totalDone} / ${LESSONS.length} Completed`;
    document.getElementById("mastery-percent").textContent = `${pct}%`;
    document.getElementById("mastery-fill").style.width = `${pct}%`;
    document.getElementById("mastery-progressbar").setAttribute("aria-valuenow", String(pct));
    document.getElementById("mastery-caption").textContent =
      `${totalDone} of ${LESSONS.length} lessons completed · ${quizzesSolved} quizzes solved`;

    const begDone = LESSONS.filter((l) => l.level === "Beginner" && doneSet.has(l.id)).length;
    const intDone = LESSONS.filter((l) => l.level === "Intermediate" && doneSet.has(l.id)).length;
    const advDone = LESSONS.filter((l) => l.level === "Advanced" && doneSet.has(l.id)).length;

    document.getElementById("beg-meter-text").textContent = `${begDone} / 7`;
    document.getElementById("int-meter-text").textContent = `${intDone} / 8`;
    document.getElementById("adv-meter-text").textContent = `${advDone} / 9`;
    document.getElementById("beg-meter-fill").style.width = `${Math.round((begDone / 7) * 100)}%`;
    document.getElementById("int-meter-fill").style.width = `${Math.round((intDone / 8) * 100)}%`;
    document.getElementById("adv-meter-fill").style.width = `${Math.round((advDone / 9) * 100)}%`;

    const nextLesson = LESSONS.find((l) => !doneSet.has(l.id)) || LESSONS[0];
    const upNextBtn = document.getElementById("up-next-btn");
    if (upNextBtn) {
      upNextBtn.textContent = `${nextLesson.num}. ${nextLesson.title} →`;
      upNextBtn.onclick = () => openLesson(nextLesson.id);
    }

    const activeLesson = LESSONS.find((l) => l.id === state.activeLessonId) || LESSONS[0];
    const resumeBtn = document.getElementById("resume-lesson-btn");
    if (resumeBtn) {
      resumeBtn.textContent = `Resume Lesson ${activeLesson.num}`;
    }
  }

  document.getElementById("header-progress-btn")?.addEventListener("click", () => switchView("explore", true));
  document.getElementById("resume-lesson-btn")?.addEventListener("click", () => openLesson(state.activeLessonId));
  document.getElementById("open-workbench-btn")?.addEventListener("click", () => switchView("workbench", true));

  document.getElementById("reset-progress-btn")?.addEventListener("click", () => {
    state = {
      completed: [],
      quizzes: {},
      checklist: [],
      activeLessonId: "beg-1",
      activeView: state.activeView
    };
    saveState();
    renderAll();
  });

  /* ------------------------------------------------------------------------
     Explore Catalog Filtering & Rendering
     ------------------------------------------------------------------------ */
  const catalogGrid = document.getElementById("catalog-grid");
  const catalogSearch = document.getElementById("catalog-search");

  function getFilteredLessons() {
    const q = (catalogSearch?.value || "").trim().toLowerCase();
    return LESSONS.filter((l) => {
      const matchCat = filterCat === "all" || l.category === filterCat;
      const matchLvl = filterLevel === "all" || l.level === filterLevel;
      const hay = `${l.title} ${l.shortDesc} ${l.category} ${l.level} ${l.summary}`.toLowerCase();
      const matchQ = !q || hay.includes(q);
      return matchCat && matchLvl && matchQ;
    });
  }

  function renderCatalog() {
    if (!catalogGrid) return;
    const list = getFilteredLessons();
    const doneSet = new Set(state.completed);
    catalogGrid.innerHTML = "";

    list.forEach((lesson) => {
      const isDone = doneSet.has(lesson.id);
      const tile = document.createElement("article");
      tile.className = `lesson-tile${isDone ? " is-done" : ""}`;
      tile.setAttribute("tabindex", "0");
      tile.setAttribute("role", "button");
      tile.setAttribute("aria-label", `Open lesson ${lesson.num}: ${lesson.title}`);
      tile.innerHTML = `
        <div>
          <div class="tile-accent-bar ${lesson.pastel}">
            <span>${lesson.level} · #${String(lesson.num).padStart(2, "0")}</span>
            <span>${esc(lesson.category)}</span>
          </div>
          <h3 class="tile-title">${lesson.num}. ${esc(lesson.title)}</h3>
          <p class="tile-desc">${esc(lesson.shortDesc)}</p>
        </div>
        <div class="tile-footer">
          <span>${esc(lesson.time)} · ${esc(lesson.source)}</span>
          <button type="button" class="tile-cta">${isDone ? "Completed ✓" : "Read Lesson"}</button>
        </div>
      `;

      const open = () => openLesson(lesson.id);
      tile.addEventListener("click", open);
      tile.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
      catalogGrid.appendChild(tile);
    });

    document.getElementById("catalog-count").textContent = `${list.length} module${list.length === 1 ? "" : "s"}`;
    document.getElementById("catalog-title").textContent =
      filterLevel !== "all" ? `${filterLevel} Modules` : (filterCat !== "all" ? filterCat : "All Learning Modules");
    document.getElementById("catalog-empty").classList.toggle("hidden", list.length > 0);
  }

  function setLevelFilter(level) {
    filterLevel = level;
    document.querySelectorAll(".mini-level-btn").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-level") === level);
    });
    document.querySelectorAll(".stage-card").forEach((c) => {
      c.classList.toggle("is-selected", c.getAttribute("data-stage-filter") === level);
    });
    renderCatalog();
  }

  document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      filterCat = pill.getAttribute("data-cat") || "all";
      document.querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("is-active", p === pill));
      renderCatalog();
    });
  });

  document.querySelectorAll(".mini-level-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLevelFilter(btn.getAttribute("data-level") || "all"));
  });

  document.querySelectorAll(".stage-card").forEach((card) => {
    card.addEventListener("click", () => {
      const stage = card.getAttribute("data-stage-filter");
      setLevelFilter(filterLevel === stage ? "all" : stage);
    });
  });

  catalogSearch?.addEventListener("input", renderCatalog);

  /* ------------------------------------------------------------------------
     Focused Lesson Studio (Syllabus + Reader + Quiz + Prev/Next)
     ------------------------------------------------------------------------ */
  function openLesson(lessonId) {
    if (!LESSONS.some((l) => l.id === lessonId)) return;
    state.activeLessonId = lessonId;
    saveState();
    switchView("studio", true);
    renderStudio();
    renderProgress();
  }

  function renderSyllabus() {
    const listEl = document.getElementById("syllabus-list");
    if (!listEl) return;
    const doneSet = new Set(state.completed);
    listEl.innerHTML = "";

    ["Beginner", "Intermediate", "Advanced"].forEach((lvl) => {
      const items = LESSONS.filter((l) => l.level === lvl);
      const done = items.filter((l) => doneSet.has(l.id)).length;
      const group = document.createElement("div");
      group.className = "syllabus-group";
      group.innerHTML = `
        <div class="syllabus-group-label">
          <span>${lvl}</span>
          <span>${done}/${items.length}</span>
        </div>
        <div class="syllabus-items"></div>
      `;

      const container = group.querySelector(".syllabus-items");
      items.forEach((lesson) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `syllabus-btn${lesson.id === state.activeLessonId ? " is-active" : ""}${doneSet.has(lesson.id) ? " is-done" : ""}`;
        btn.innerHTML = `<span>${lesson.num}. ${esc(lesson.title)}</span><span class="syl-dot" aria-hidden="true"></span>`;
        btn.addEventListener("click", () => {
          state.activeLessonId = lesson.id;
          saveState();
          renderStudio();
          renderProgress();
        });
        container.appendChild(btn);
      });

      listEl.appendChild(group);
    });
  }

  function renderStudio() {
    renderSyllabus();

    const idx = LESSONS.findIndex((l) => l.id === state.activeLessonId);
    const lesson = LESSONS[idx >= 0 ? idx : 0];
    const isDone = state.completed.includes(lesson.id);

    document.getElementById("reader-level-label").textContent = lesson.level;
    document.getElementById("reader-category-label").textContent = lesson.category;
    document.getElementById("reader-source-pill").textContent = lesson.source;
    document.getElementById("reader-time").textContent = `${lesson.time} read`;
    document.getElementById("studio-lesson-title").textContent = `${lesson.num}. ${lesson.title}`;
    document.getElementById("reader-lead").textContent = lesson.summary;

    const completeBtn = document.getElementById("reader-complete-btn");
    completeBtn.classList.toggle("is-completed", isDone);
    completeBtn.setAttribute("aria-pressed", String(isDone));
    completeBtn.textContent = isDone ? "Completed ✓" : "Mark as Completed";

    const sectionsEl = document.getElementById("reader-sections");
    sectionsEl.innerHTML = `
      <div class="reader-block">
        <h2>Core Concepts</h2>
        <ul>${lesson.concepts.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
      </div>
      <div class="code-box">
        <div class="code-box-head">
          <span>Practical Example — ${esc(lesson.exampleTitle)}</span>
          <button type="button" class="copy-btn" id="reader-copy-example">Copy</button>
        </div>
        <pre><code>${esc(lesson.exampleCode)}</code></pre>
      </div>
      <div class="two-up-blocks">
        <div class="reader-block">
          <h2>Real-World Use Cases</h2>
          <ul>${lesson.useCases.map((u) => `<li>${esc(u)}</li>`).join("")}</ul>
        </div>
        <div class="reader-block block-takeaways">
          <h2>Important Takeaways</h2>
          <ul>${lesson.takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        </div>
      </div>
    `;
    const copyExampleBtn = document.getElementById("reader-copy-example");
    if (copyExampleBtn) bindCopy(copyExampleBtn, () => lesson.exampleCode);

    // Knowledge Check
    const kcStatus = document.getElementById("kc-status");
    const kcQuestion = document.getElementById("kc-question");
    const kcOptions = document.getElementById("kc-options");
    const kcFeedback = document.getElementById("kc-feedback");
    const solved = state.quizzes[lesson.id];

    kcQuestion.textContent = lesson.quiz.q;
    kcStatus.textContent = solved === true ? "Solved ✓" : (solved === false ? "Try again" : "Not answered");
    kcFeedback.textContent = solved === true ? `Correct! ${lesson.quiz.explanation}` : "";
    kcOptions.innerHTML = "";

    lesson.quiz.options.forEach((opt, optIdx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "kc-option";
      if (solved === true && optIdx === lesson.quiz.correct) btn.classList.add("is-correct");
      btn.textContent = opt;
      btn.addEventListener("click", () => {
        const ok = optIdx === lesson.quiz.correct;
        kcOptions.querySelectorAll(".kc-option").forEach((o) => o.classList.remove("is-correct", "is-wrong"));
        btn.classList.add(ok ? "is-correct" : "is-wrong");
        state.quizzes[lesson.id] = ok;
        saveState();
        kcStatus.textContent = ok ? "Solved ✓" : "Try again";
        kcFeedback.textContent = ok ? `Correct! ${lesson.quiz.explanation}` : "Not quite — review Core Concepts above and try another option.";
        renderProgress();
      });
      kcOptions.appendChild(btn);
    });

    // Prev / Next Pager
    const prevBtn = document.getElementById("studio-prev-btn");
    const nextBtn = document.getElementById("studio-next-btn");
    const prevLesson = idx > 0 ? LESSONS[idx - 1] : null;
    const nextLesson = idx < LESSONS.length - 1 ? LESSONS[idx + 1] : null;

    prevBtn.disabled = !prevLesson;
    nextBtn.disabled = !nextLesson;
    document.getElementById("studio-prev-title").textContent = prevLesson ? `${prevLesson.num}. ${prevLesson.title}` : "Start of curriculum";
    document.getElementById("studio-next-title").textContent = nextLesson ? `${nextLesson.num}. ${nextLesson.title}` : "End of curriculum";
  }

  document.getElementById("reader-complete-btn")?.addEventListener("click", () => {
    const id = state.activeLessonId;
    const i = state.completed.indexOf(id);
    if (i === -1) state.completed.push(id);
    else state.completed.splice(i, 1);
    saveState();
    renderAll();
  });

  document.getElementById("studio-prev-btn")?.addEventListener("click", () => {
    const idx = LESSONS.findIndex((l) => l.id === state.activeLessonId);
    if (idx > 0) openLesson(LESSONS[idx - 1].id);
  });

  document.getElementById("studio-next-btn")?.addEventListener("click", () => {
    const idx = LESSONS.findIndex((l) => l.id === state.activeLessonId);
    if (idx >= 0 && idx < LESSONS.length - 1) openLesson(LESSONS[idx + 1].id);
  });

  const sylToggle = document.getElementById("syllabus-toggle-btn");
  const sylList = document.getElementById("syllabus-list");
  sylToggle?.addEventListener("click", () => {
    const collapsed = sylList.classList.toggle("is-collapsed");
    sylToggle.setAttribute("aria-expanded", String(!collapsed));
    sylToggle.textContent = collapsed ? "Show" : "Hide";
  });

  /* ------------------------------------------------------------------------
     Practice Workbench (Tabs, Prompt Lab, Classifier, Checklist, Glossary)
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".wb-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("aria-controls");
      document.querySelectorAll(".wb-tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      document.querySelectorAll(".wb-panel").forEach((panel) => {
        const show = panel.id === targetId;
        panel.classList.toggle("is-active", show);
        panel.hidden = !show;
      });
    });
  });

  const PRESETS = {
    codex: {
      role: "Role: Act as a Senior Software Engineer inspecting our repository.",
      task: "Task: Implement user registration with duplicate-email validation and password hashing.",
      context: "Context: Read README.md, docs/architecture.md, AGENTS.md, and inspect auth.service.js first.",
      constraints: "Constraints: Make minimal changes only. Do not invent APIs, add unapproved libraries, or modify unrelated files.",
      format: "Output Format: Provide changed files, git diff summary, actual test results, and unverified assumptions.",
      examples: "Examples / Acceptance Criteria:\n- Duplicate email is rejected.\n- Password is hashed before storage.\n- Relevant auth tests pass."
    },
    firstchat: {
      role: "Role: Act as my AI Technical Mentor and Mock Interviewer.",
      task: "Task: Analyze my job target and design a day-wise preparation strategy before teaching topics.",
      context: "Context: Backend Engineer role; 14 days left; strong in JavaScript, weaker in system design & Big-O.",
      constraints: "Constraints: Never blindly agree with me; give hints before solutions; never invent company-specific info.",
      format: "Output Format: Summarize understanding first, list missing info, then propose a prioritized roadmap.",
      examples: "Example Flow: Context -> Alignment -> Mock Round -> Honest Gap Evaluation -> Follow-up Questions."
    },
    debug: {
      role: "Role: Act as a Senior Debugging Engineer.",
      task: "Task: Identify the most likely root cause of the failing authentication route before editing code.",
      context: "Context: Exact error 'TypeError: Cannot read properties of undefined (reading id)' after middleware refactor.",
      constraints: "Constraints: Do not modify any code yet. Separate verified findings from assumptions.",
      format: "Output Format: 1) Root cause, 2) Evidence from logs/code, 3) How to confirm, 4) Smallest proposed fix.",
      examples: "Example Evidence: [Verified] middleware sets req.userId while controller reads req.user.id."
    }
  };

  let activePreset = "codex";
  const promptPreview = document.querySelector("#wb-prompt-preview code");
  const promptScore = document.getElementById("wb-prompt-score");
  const promptBoxes = document.querySelectorAll('#wb-prompt input[type="checkbox"]');

  function renderPromptLab() {
    if (!promptPreview || !promptScore) return;
    const data = PRESETS[activePreset];
    const lines = [];
    let count = 0;

    promptBoxes.forEach((box) => {
      if (box.checked) {
        const part = box.getAttribute("data-part");
        if (data[part]) {
          lines.push(data[part]);
          count += 1;
        }
      }
    });

    promptPreview.textContent = lines.length ? lines.join("\n\n") : "Select at least one component on the left.";
    const tier = count === 6 ? "Engineered" : (count >= 4 ? "Strong" : (count >= 2 ? "Partial" : "Weak"));
    promptScore.textContent = `${count} / 6 (${tier})`;
  }

  promptBoxes.forEach((b) => b.addEventListener("change", renderPromptLab));
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activePreset = btn.getAttribute("data-preset") || "codex";
      document.querySelectorAll(".preset-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderPromptLab();
    });
  });

  const wbCopyBtn = document.getElementById("wb-copy-prompt");
  if (wbCopyBtn) bindCopy(wbCopyBtn, () => promptPreview?.textContent || "");
  renderPromptLab();

  // Fact vs. Assumption Lab
  document.getElementById("wb-check-claims")?.addEventListener("click", () => {
    const rows = document.querySelectorAll("#wb-classifier-list .classifier-row");
    let okCount = 0;
    rows.forEach((row) => {
      const expected = row.getAttribute("data-expected");
      const val = row.querySelector("select")?.value || "";
      row.classList.remove("is-correct", "is-wrong");
      if (val && val === expected) {
        row.classList.add("is-correct");
        okCount += 1;
      } else {
        row.classList.add("is-wrong");
      }
    });
    const fb = document.getElementById("wb-claim-feedback");
    if (fb) {
      fb.textContent = okCount === rows.length
        ? "All 4 classified accurately — facts, assumptions, recommendations, and unknowns separated cleanly."
        : `${okCount} / ${rows.length} correct. Re-check highlighted rows.`;
    }
  });

  // 18-Point Checklist
  const checklistBoxes = document.querySelectorAll('#wb-checklist-grid input[type="checkbox"]');
  function renderChecklist() {
    const set = new Set(state.checklist);
    let count = 0;
    checklistBoxes.forEach((box) => {
      const id = box.getAttribute("data-chk");
      const checked = set.has(id);
      box.checked = checked;
      if (checked) count += 1;
    });
    const counter = document.getElementById("wb-checklist-counter");
    if (counter) counter.textContent = `${count} / ${checklistBoxes.length} Verified`;
  }

  checklistBoxes.forEach((box) => {
    box.addEventListener("change", () => {
      const id = box.getAttribute("data-chk");
      const i = state.checklist.indexOf(id);
      if (box.checked && i === -1) state.checklist.push(id);
      else if (!box.checked && i !== -1) state.checklist.splice(i, 1);
      saveState();
      renderChecklist();
    });
  });

  // Glossary
  const glossarySearch = document.getElementById("glossary-search");
  function renderGlossary() {
    const grid = document.getElementById("glossary-grid");
    if (!grid) return;
    const q = (glossarySearch?.value || "").trim().toLowerCase();
    const list = GLOSSARY_TERMS.filter((g) => !q || g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q));
    grid.innerHTML = list.map((g) => `
      <div class="glossary-card">
        <h3>${esc(g.term)}</h3>
        <p>${esc(g.def)}</p>
      </div>
    `).join("");
  }
  glossarySearch?.addEventListener("input", renderGlossary);

  function renderAll() {
    renderProgress();
    renderCatalog();
    renderStudio();
    renderChecklist();
    renderGlossary();
  }

  // Initial Paint
  switchView(state.activeView, false);
  renderAll();
})();

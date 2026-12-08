/* ==========================================================================
   AI Learning Platform — Interactive Dashboard & 24-Lesson Curriculum
   Pure Vanilla JS · Works seamlessly over file:// and http(s)://
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "ai_learning_platform_v2";

  const LESSONS = [
    // ==================== BEGINNER (7) ====================
    {
      id: "beg-1",
      num: 1,
      level: "Beginner",
      category: "AI Fundamentals",
      pastel: "pastel-pink",
      time: "8 min",
      source: "Supplementary Curriculum",
      title: "Introduction to Artificial Intelligence",
      shortDesc: "Understand what AI is, why it matters today, and how software systems model intelligent behavior.",
      summary: "Artificial Intelligence (AI) is the branch of computer science focused on building systems capable of performing tasks that typically require human intelligence — such as understanding language, recognizing patterns, reasoning, and assisting with decisions.",
      concepts: [
        "Traditional software follows explicit step-by-step rules written by programmers (if X, do Y).",
        "AI systems learn patterns or decision boundaries from data, enabling them to generalize to inputs they have never seen verbatim.",
        "Modern AI acts as a collaborator — accelerating research, drafting, analysis, and software workflows when given proper context."
      ],
      exampleTitle: "Rule-Based Code vs. AI Pattern Recognition",
      exampleCode: `// Traditional rule: rigid keyword check\nif (email.includes("free prize")) markAsSpam();\n\n// AI approach: learns subtle signals across thousands of examples\n// (tone, sender reputation, phrasing, structure) to classify intent.`,
      useCases: [
        "Smart tutors that adapt explanations to a student's current skill level.",
        "Automated document summarization and interview preparation coaching.",
        "Code comprehension assistants that explain unfamiliar repositories."
      ],
      takeaways: [
        "AI is pattern-driven software, not magic or human consciousness.",
        "Clear goals and accurate context determine how useful an AI response is."
      ],
      quiz: {
        q: "What best distinguishes modern AI from traditional rule-based programming?",
        options: [
          "AI never needs data and runs without instructions.",
          "AI learns patterns from data rather than relying solely on manually coded if/else rules.",
          "AI executes every answer inside a physical compiler before replying."
        ],
        correct: 1,
        explanation: "Traditional code executes explicit rules; AI models infer patterns from training data."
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
      shortDesc: "Trace AI from 1950s symbolic logic and expert systems to modern transformer models.",
      summary: "AI evolved across waves of optimism, 'AI winters', statistical learning, deep neural networks, and today's transformer-based foundation models.",
      concepts: [
        "1950s–1970s (Symbolic AI): Hand-crafted logic rules and early search algorithms (Dartmouth Conference, 1956).",
        "1980s (Expert Systems): Domain-specific rule engines for medicine and finance, limited by brittle manual maintenance.",
        "1990s–2010s (Statistical ML & Deep Learning): Massive datasets and GPUs enabled neural networks to excel at vision and speech.",
        "2017–Present (Transformers & LLMs): Self-attention architectures unlocked fluent reasoning, synthesis, and coding assistance."
      ],
      exampleTitle: "Evolution Snapshot",
      exampleCode: `1956 Symbolic Rules  -->  1997 Statistical ML (Deep Blue)\n2012 Deep Learning (AlexNet)  -->  2017 Transformers\n2022+ Conversational & Agentic AI (ChatGPT, Codex)`,
      useCases: [
        "Understanding why modern models excel at language fluency yet still struggle with unverified factual recall.",
        "Choosing lightweight ML classifiers when simple tabular predictions are sufficient."
      ],
      takeaways: [
        "Each AI breakthrough came from combining better algorithms, more data, and stronger compute.",
        "Knowing AI history explains why verification remains essential even with modern LLMs."
      ],
      quiz: {
        q: "Which 2017 architectural breakthrough powers today's Large Language Models?",
        options: [
          "Expert rule tables",
          "The Transformer architecture (self-attention)",
          "Punch-card compilers"
        ],
        correct: 1,
        explanation: "Transformers introduced self-attention, enabling models to process long-range context effectively."
      }
    },
    {
      id: "beg-3",
      num: 3,
      level: "Beginner",
      category: "AI Fundamentals",
      pastel: "pastel-lavender",
      time: "7 min",
      source: "Supplementary Curriculum",
      title: "Types of Artificial Intelligence",
      shortDesc: "Compare Narrow AI, General AI (AGI), Generative AI, and Agentic AI tools.",
      summary: "Classifying AI by capability and workspace access clarifies what today's tools can do reliably and where human oversight is required.",
      concepts: [
        "Narrow AI (Weak AI): Designed for one specific domain — spam filters, recommendation engines, speech-to-text.",
        "Artificial General Intelligence (AGI): Theoretical human-level adaptability across any cognitive task (not yet achieved).",
        "Generative AI: Creates text, code, images, or audio in response to prompts.",
        "Agentic AI: Combines a model with tools (file readers, terminals, test runners) to inspect repositories and execute multi-step tasks."
      ],
      exampleTitle: "Conversational Chat vs. Repository Coding Agent (Student Notes)",
      exampleCode: `Conversational AI (ChatGPT): Great for planning, clarifying requirements,\nand interview prep — cannot see your local repo unless you share context.\n\nCoding Agent (Codex): Has repository access to read real files,\napply targeted edits, and run tests.`,
      useCases: [
        "Using Narrow AI for fraud scoring and search ranking.",
        "Pairing Conversational AI (planning) with Agentic AI (execution) in software projects."
      ],
      takeaways: [
        "All deployed AI systems today are specialized or generative/agentic tools — not AGI.",
        "Match the AI tool to what it can actually observe (chat context vs. repository files)."
      ],
      quiz: {
        q: "Which type of AI can inspect project files, run commands, and execute multi-step workflows with tools?",
        options: [
          "Agentic AI",
          "Static Narrow Filter",
          "Artificial Superintelligence"
        ],
        correct: 0,
        explanation: "Agentic AI pairs a language model with tools to inspect environments, edit files, and run checks."
      }
    },
    {
      id: "beg-4",
      num: 4,
      level: "Beginner",
      category: "AI Fundamentals",
      pastel: "pastel-mint",
      time: "8 min",
      source: "Supplementary Curriculum",
      title: "How AI Works",
      shortDesc: "Follow the pipeline from inputs, training data, parameters, and inference to outputs.",
      summary: "Every AI system operates in two main phases: Training (learning patterns from large datasets) and Inference (using learned weights to generate a prediction for your prompt).",
      concepts: [
        "Training: The model adjusts billions of numerical weights by predicting patterns across massive datasets and measuring error.",
        "Inference: When you submit a prompt, weights are frozen — the model computes probabilities for the next token step by step.",
        "Why context steers output: Your prompt sits directly inside the model's active context window during inference."
      ],
      exampleTitle: "Training vs. Inference Loop",
      exampleCode: `[Training Phase]  Massive text/code + Error feedback --> Tuned Model Weights\n[Inference Phase] Your Prompt + System Rules + Context --> Predicted Output`,
      useCases: [
        "Explaining why adding project constraints at prompt time immediately alters output quality.",
        "Understanding why models do not automatically remember yesterday's chat unless context is preserved."
      ],
      takeaways: [
        "Training builds capability; inference applies it to your current context.",
        "Because inference predicts plausible continuations, vague prompts yield guesswork."
      ],
      quiz: {
        q: "During inference (when you chat with an AI), what is the model primarily doing?",
        options: [
          "Rewriting its permanent training dataset on disk",
          "Using its learned weights to predict the next output tokens based on your current prompt",
          "Executing unit tests on your local machine automatically"
        ],
        correct: 1,
        explanation: "Inference uses fixed weights to generate probabilistic token predictions from your current context."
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
      shortDesc: "Clarify how Artificial Intelligence, Machine Learning, and Deep Learning nest together.",
      summary: "AI, Machine Learning, and Deep Learning are nested layers — not interchangeable buzzwords.",
      concepts: [
        "Artificial Intelligence (Outer Circle): Any technique enabling machines to mimic intelligent behavior.",
        "Machine Learning (Middle Circle): Algorithms (like decision trees or regression) that learn patterns from data without explicit rules.",
        "Deep Learning (Inner Circle): Multi-layered artificial neural networks capable of learning complex representations directly from raw text, images, or audio."
      ],
      exampleTitle: "Choosing the Right Layer",
      exampleCode: `Predicting house prices from 5 numeric columns --> Classic ML (e.g., Regression / Trees)\nClassifying medical scans or generating code    --> Deep Learning / LLMs`,
      useCases: [
        "Selecting simple, explainable ML models for structured spreadsheets.",
        "Using Deep Learning transformers for unstructured natural language and code."
      ],
      takeaways: [
        "All Deep Learning is Machine Learning, and all Machine Learning is AI — but not all AI is Deep Learning.",
        "Simpler ML models are often faster, cheaper, and easier to audit on tabular data."
      ],
      quiz: {
        q: "Which statement accurately describes the relationship between AI, ML, and Deep Learning?",
        options: [
          "Deep Learning is a subset of Machine Learning, which is a subset of AI.",
          "AI is a small subset of Deep Learning.",
          "Machine Learning only refers to hardware chips."
        ],
        correct: 0,
        explanation: "AI is the broadest umbrella, containing ML, which in turn contains Deep Learning neural networks."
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
      shortDesc: "Learn how data quality, features, labels, and algorithms shape every model's accuracy.",
      summary: "An algorithm is only as reliable as the data it learns from. Understanding supervised, unsupervised, and reinforcement learning prevents 'garbage in, garbage out'.",
      concepts: [
        "Supervised Learning: Learns from labeled input-output pairs (e.g., emails tagged spam vs. safe).",
        "Unsupervised Learning: Discovers hidden clusters or structure in unlabeled data.",
        "Reinforcement Learning (and RLHF): Learns actions through reward signals — used to align LLMs with helpful, safe responses."
      ],
      exampleTitle: "Data Quality Principle",
      exampleCode: `Biased or noisy data + Best Algorithm = Unreliable Predictions\nClean, representative data + Simple Algorithm = Dependable Results`,
      useCases: [
        "Customer segmentation (unsupervised clustering).",
        "Predicting student mastery or churn (supervised classification)."
      ],
      takeaways: [
        "Data quality and clear problem framing outweigh algorithm complexity.",
        "Supervised learning needs accurate labels; RLHF aligns AI behavior with human preferences."
      ],
      quiz: {
        q: "Which learning paradigm trains a model using labeled input-output examples?",
        options: [
          "Supervised Learning",
          "Unsupervised Clustering",
          "Manual Compilation"
        ],
        correct: 0,
        explanation: "Supervised learning maps inputs to known target labels."
      }
    },
    {
      id: "beg-7",
      num: 7,
      level: "Beginner",
      category: "Generative AI",
      pastel: "pastel-pink",
      time: "9 min",
      source: "Core PDF + Supplementary",
      title: "Introduction to Large Language Models",
      shortDesc: "See how LLMs break text into tokens, use context windows, and why confident answers can still be wrong.",
      summary: "Large Language Models (LLMs) read and write text in small units called tokens. Knowing how tokenization and confidence work explains both their power and their pitfalls.",
      concepts: [
        "Token (AI) [PDF Glossary]: A small unit of text that a model reads or writes (parts of words, spaces, or symbols).",
        "Hallucination [PDF Glossary]: A confident AI answer that is false or invented.",
        "Core Lesson [PDF]: Make the AI understand your project before asking it to implement anything — otherwise it fills missing details with plausible guesses."
      ],
      exampleTitle: "PDF Core Glossary Essentials",
      exampleCode: `Token (AI): A small unit of text a model reads or writes.\nHallucination: A confident AI answer that is false or invented.\nDiff: The lines added and removed between two versions.`,
      useCases: [
        "Drafting structured interview preparation plans with clear constraints.",
        "Summarizing specifications and spotting unclear requirements early."
      ],
      takeaways: [
        "Fluency does not equal verification — always check facts, code, and references.",
        "Supplying structured context guides token prediction toward your real requirements."
      ],
      quiz: {
        q: "According to the Student Notes glossary, what is a 'Hallucination'?",
        options: [
          "A syntax error caught by the browser console",
          "A confident AI answer that is false or invented",
          "A compressed binary file inside Git"
        ],
        correct: 1,
        explanation: "A hallucination is a confident-sounding response containing invented or false information."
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
      shortDesc: "Learn the First Chat Framework, operating instructions, and structured interview/project alignment.",
      summary: "Effective prompting starts before you ask for answers. The Student Notes introduce the First Chat Framework — aligning AI with your goal, background, and strict operating instructions first.",
      concepts: [
        "First Chat Framework [PDF]: Cover Background & Objective, Company Understanding, Role/JD, Selection Process, Student Capabilities, Strategy, AI's Role, and Communication Preferences.",
        "Method [PDF]: Context -> Alignment -> Execution -> Evaluation -> Improvement.",
        "Operating Instructions [PDF]: Never assume I know a concept; explain reasoning; challenge wrong assumptions; never invent company-specific information."
      ],
      exampleTitle: "First Chat Alignment Instruction (PDF Ready-to-Use Template)",
      exampleCode: `Before starting preparation, analyze all information I provided.\nYour first task:\n- Summarize your understanding of this opportunity.\n- Identify any missing information.\n- Analyze job requirements against current capabilities.\n- Suggest a structured preparation strategy.\nDo not start teaching individual topics until we have aligned.`,
      useCases: [
        "Onboarding an AI mentor for technical interview preparation (individual or group).",
        "Preventing generic, unfocused answers by forcing alignment before execution."
      ],
      takeaways: [
        "Don't dump random information into the first chat — structure context cleanly.",
        "Require AI to summarize understanding and surface missing facts before acting."
      ],
      quiz: {
        q: "What is the correct 5-stage sequence in the Student Notes' preparation method?",
        options: [
          "Execution -> Guessing -> Publishing -> Context -> Testing",
          "Context -> Alignment -> Execution -> Evaluation -> Improvement",
          "Prompt -> Copy -> Paste -> Submit"
        ],
        correct: 1,
        explanation: "The PDF defines: Context -> Alignment -> Execution -> Evaluation -> Improvement."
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
      shortDesc: "Master Role, Task, Context, Constraints, Output Format, and Examples using our Prompt Lab.",
      summary: "Every dependable engineering or learning prompt combines six deliberate components so the AI never has to guess tone, scope, boundaries, or structure.",
      concepts: [
        "1. Role: Define who the AI should act as (e.g., Senior Software Engineer, Technical Interviewer).",
        "2. Task: Give one clear objective rather than asking for an entire app at once.",
        "3. Context: Explain why the task matters, tech stack, users, and existing files.",
        "4. Constraints: Specify what to avoid (no unapproved libraries, no unrelated edits, no invented APIs).",
        "5. Output Format: Request diffs, structured checklists, time/space complexity, or completion reports.",
        "6. Examples: Provide acceptance criteria, sample dry runs, or target format blueprints."
      ],
      exampleTitle: "Try the Interactive 6-Component Prompt Lab Below",
      exampleCode: `[Role] Senior Full-Stack Engineer\n[Task] Implement duplicate-email rejection in registration\n[Context] Read README.md, architecture.md, auth.service.js\n[Constraints] Minimal changes; no new libraries; no unrelated edits\n[Format] Diff summary + actual test results\n[Examples] Duplicate email returns HTTP 409; valid login returns token`,
      useCases: [
        "Writing crisp feature specifications for coding agents.",
        "Designing mock-interview prompts that give hints instead of spoilers."
      ],
      takeaways: [
        "Constraints prevent over-engineering and unrequested dependencies.",
        "You can test toggling each component live in the Practice Labs section below."
      ],
      quiz: {
        q: "Which of the six prompt components keeps an AI from installing unapproved packages or modifying unrelated files?",
        options: [
          "Role",
          "Constraints",
          "Examples"
        ],
        correct: 1,
        explanation: "Constraints define explicit boundaries and prohibitions."
      }
    },
    {
      id: "int-3",
      num: 10,
      level: "Intermediate",
      category: "Prompt Engineering",
      pastel: "pastel-mint",
      time: "9 min",
      source: "Working with AI: Student Notes",
      title: "Context Engineering",
      shortDesc: "Move beyond simple prompting by engineering full project purpose, role, and constraints.",
      summary: "Ultimate lesson from the PDF: 'Don't just tell AI what task to perform. First explain why the task matters, what success looks like, who is involved, and what constraints exist.'",
      concepts: [
        "Part 1 — 10 Project Context Questions [PDF]: What is the project? What problem are we solving? Intended users? Functional requirements? Tech stack? Architecture? Constraints? Assessment objective? Expected quality? What to avoid?",
        "Part 2 — Senior Engineer Role [PDF]: Challenge incorrect assumptions; never blindly agree; never invent APIs/libraries; inspect existing code first; prefer existing conventions; never claim code works without verification.",
        "Groups [PDF]: Distinguish shared team goals from individual strengths and weaknesses."
      ],
      exampleTitle: "Simple Prompting vs. Context Engineering",
      exampleCode: `Simple Prompt: "Build an analytics dashboard for tracking sales."\n\nContext Engineering: "Share stack (MERN), existing REST APIs, state strategy\n(Context API), target metrics, and ask AI to list unclear requirements FIRST."`,
      useCases: [
        "Turning an AI from a passive code-generation machine into an engineering collaborator.",
        "Initializing dedicated project chats that retain context across tasks."
      ],
      takeaways: [
        "The better the context, the better the collaboration.",
        "Explicitly telling AI what to avoid is essential for clean architecture."
      ],
      quiz: {
        q: "What turns simple code generation into true engineering collaboration according to the Student Notes?",
        options: [
          "Engineering complete project context and instructing AI to act like a senior developer who challenges assumptions",
          "Writing one-word prompts to save typing",
          "Accepting the AI's very first code output without inspection"
        ],
        correct: 0,
        explanation: "Context engineering combines project purpose/constraints with senior-engineer collaboration rules."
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
      shortDesc: "Understand how generative models create text, code, and structured artifacts — and their limits.",
      summary: "Generative AI refers to models capable of producing original text, code, summaries, and multimedia conditioned on prompts and context.",
      concepts: [
        "Conditional Generation: Every output depends heavily on the prompt framing, temperature/sampling, and reference context.",
        "Strengths: Rapid prototyping, structural scaffolding, summarizing dense specs, brainstorming edge cases.",
        "Limits: Can fabricate plausible-looking citations, deprecated APIs, or unverified security assumptions if left unchecked."
      ],
      exampleTitle: "High-Leverage vs. Risky Generative Usage",
      exampleCode: `High-Leverage: "Analyze these requirements and list 5 edge cases we missed."\nRisky:         "Generate a complete payment integration from scratch without docs."`,
      useCases: [
        "Drafting task specifications (description.md) and test cases.",
        "Generating starter data models that you review and verify against requirements."
      ],
      takeaways: [
        "Treat generative outputs as drafts requiring inspection and execution verification.",
        "Use generative AI to sharpen thinking and specifications, not replace understanding."
      ],
      quiz: {
        q: "Why should generative AI output in software projects always be treated as an unverified draft first?",
        options: [
          "Because generative models only output plain text",
          "Because fluent generated code can still contain fabricated APIs, logic bugs, or security gaps",
          "Because browsers cannot run code written with AI assistance"
        ],
        correct: 1,
        explanation: "Generated responses are probabilistic and must be inspected and tested before trust."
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
      shortDesc: "Survey conversational assistants, coding agents, and practical student/developer workflows.",
      summary: "Effective AI practitioners combine specialized tools: conversational reasoning assistants for planning and review, and repository-connected agents for inspecting and editing codebases.",
      concepts: [
        "Conversational Interfaces (e.g., ChatGPT): Best for requirements clarification, architecture trade-offs, learning concepts, and code review.",
        "Repository Coding Agents (e.g., Codex): Best for searching real files, applying minimal diffs, and running test suites.",
        "Documentation & Version Control Tools: Markdown specs + Git checkpoints keep every AI tool grounded."
      ],
      exampleTitle: "Tool Selection Matrix",
      exampleCode: `Clarify unclear client specs   --> Conversational AI (ChatGPT)\nInspect codebase & run tests   --> Coding Agent (Codex)\nReview diff & catch edge cases --> Conversational AI + Developer`,
      useCases: [
        "Interview preparation (mock interviews, gap analysis, study roadmaps).",
        "Full-stack development assessments with traceable requirements."
      ],
      takeaways: [
        "Don't ask a tool without repo access to invent repository edits.",
        "Use Git alongside every AI coding tool for safe checkpoints."
      ],
      quiz: {
        q: "Which tool is best suited for inspecting real source files in your workspace and running tests?",
        options: [
          "A standalone chat window with no repository access",
          "A repository-connected coding agent such as Codex",
          "A plain text notepad"
        ],
        correct: 1,
        explanation: "Coding agents like Codex have repository access to read real files and execute tests."
      }
    },
    {
      id: "int-6",
      num: 13,
      level: "Intermediate",
      category: "AI Development",
      pastel: "pastel-pink",
      time: "9 min",
      source: "Working with AI: Student Notes",
      title: "Working with AI Coding Assistants",
      shortDesc: "Apply the senior engineer rule: inspect read-only first, make minimal changes, and never skip verification.",
      summary: "Working effectively with a coding assistant requires strict discipline before, during, and after edits.",
      concepts: [
        "Read-Only Inspection First [PDF]: Tell the coding agent to analyze structure, dependencies, endpoints, models, and tests WITHOUT modifying files.",
        "Extend Existing Architecture [PDF]: Do not introduce Next.js, Redis, or Redux if the codebase already uses React + Context API unless justified.",
        "Minimal Changes [PDF]: Unnecessary refactoring is a major source of AI bugs — request the smallest change required."
      ],
      exampleTitle: "Read-Only Inspection Prompt (PDF Part 5, Step 2)",
      exampleCode: `Inspect the existing repository without modifying any files.\nAnalyze: 1. Frontend/backend structure 2. Frameworks 3. Dependencies\n4. Existing API endpoints 5. DB models 6. Auth 7. Reusable utilities\n8. Testing setup 9. Architectural patterns.\nReturn: Verified findings, Important files, Conventions, Issues, Missing info.`,
      useCases: [
        "Onboarding onto an unfamiliar codebase during an assessment or internship.",
        "Preventing duplicate utility functions or conflicting state libraries."
      ],
      takeaways: [
        "Inspection before editing prevents broken assumptions.",
        "Always ask coding assistants to separate verified findings from assumptions."
      ],
      quiz: {
        q: "What should your very first task to a coding assistant be on an existing repository?",
        options: [
          "Ask it to rewrite all modules immediately.",
          "Give it an inspection-only task without modifying any files.",
          "Ask it to install 10 new npm packages first."
        ],
        correct: 1,
        explanation: "Step 2 of the PDF workflow mandates a read-only inspection first."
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
      shortDesc: "Master the 3-stage loop: Plan with ChatGPT, Execute with Codex, Review & Verify with ChatGPT.",
      summary: "Part 3 and Part 6 of the Student Notes define a clean division of responsibility between ChatGPT (planning and review) and Codex (repository execution).",
      concepts: [
        "Stage 1 — Planning & Reasoning (ChatGPT): Clarify requirements, identify edge cases, and generate structured implementation instructions for Codex (not raw blind code).",
        "Stage 2 — Repository Execution (Codex): Read docs, inspect real files, apply targeted edits, run tests, and emit a factual Completion Report.",
        "Stage 3 — Review & Verification (ChatGPT + You): Paste diffs and test results back to audit requirements, security, coverage, and assumptions."
      ],
      exampleTitle: "Structured Codex Prompt Blueprint (PDF Part 6)",
      exampleCode: `# Task: Implement User Authentication\n## Objective: Implement registration & login.\n## Context: Read README.md, docs/architecture.md, AGENTS.md, task spec.\n## Restrictions: No unnecessary deps; no unrelated edits; no hardcoded secrets.\n## Testing: Test valid registration, duplicate email, invalid login.\n## Completion Report: Files changed, tests executed & actual results, assumptions.`,
      useCases: [
        "Building multi-file features cleanly without context drift.",
        "Ensuring every Codex change is audited before moving to the next task."
      ],
      takeaways: [
        "Ask ChatGPT for an implementation prompt for Codex rather than blind code.",
        "Include both diffs and real test output when reviewing Codex's work."
      ],
      quiz: {
        q: "In the 3-stage ChatGPT + Codex workflow, which tool is responsible for inspecting real repository files and running tests?",
        options: [
          "Codex (Stage 2: Repository execution)",
          "ChatGPT in an isolated browser tab with no files",
          "Neither — tests are skipped"
        ],
        correct: 0,
        explanation: "Codex handles repository execution, file edits, command execution, and reporting test results."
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
      shortDesc: "Follow the 13-step development lifecycle and break large apps into small, testable tasks.",
      summary: "Never ask AI to build an entire application in one prompt. Break the system into focused modules with clear objectives, scope, acceptance criteria, and tests.",
      concepts: [
        "Step 1 — Clarify Requirements [PDF]: Extract functional/non-functional needs, user roles, APIs, security, and unclear items before coding.",
        "Step 2–3 — Inspect & Align Architecture [PDF]: Document verified design in architecture.md.",
        "Step 4 — Task Breakdown [PDF]: Setup -> Authentication -> Data Ingestion -> Backend APIs -> Frontend -> Integration -> Testing."
      ],
      exampleTitle: "13-Step Development Workflow (PDF Part 4)",
      exampleCode: `1. Understand requirements  2. Analyze existing repo  3. Establish architecture\n4. Maintain README.md  5. Maintain architecture.md  6. Create AGENTS.md\n7. Break into small tasks  8. Prepare Codex prompts  9. Execute in Codex\n10. Review report  11. Validate via code & tests  12. Update docs  13. Next task`,
      useCases: [
        "Executing full-stack assessments or capstone software projects.",
        "Keeping complex features modular so AI makes fewer interconnected assumptions."
      ],
      takeaways: [
        "Senior engineer rule: never start implementation until requirements are understood.",
        "Each task needs one clear objective, defined scope, and measurable acceptance criteria."
      ],
      quiz: {
        q: "Why should you never ask an AI to build an entire multi-module application in a single prompt?",
        options: [
          "It forces the AI to make too many interconnected assumptions at once, increasing bugs.",
          "AI models only allow one prompt per day.",
          "Markdown files cannot describe more than one feature."
        ],
        correct: 0,
        explanation: "Breaking work into small, scoped tasks prevents cascading assumptions and simplifies verification."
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
      shortDesc: "Configure repository-level agent memory with AGENTS.md and structured task specifications.",
      summary: "Autonomous and semi-autonomous coding agents perform dramatically better when repository rules live in persistent files rather than being repeated in every prompt.",
      concepts: [
        "AGENTS.md [PDF]: Convention used by Codex and coding agents for repository-level instructions in the project root (not an executable agent.py script).",
        "How to Verify Loading [PDF]: Ask Codex 'Summarize the current instructions.' — your AGENTS.md rules should appear.",
        "description.md / docs/tasks/ [PDF]: Individual feature specs defining Objective, Requirements, Constraints, Expected Files, Acceptance Criteria, and Out of Scope."
      ],
      exampleTitle: "AGENTS.md Core Structure (PDF Page 9)",
      exampleCode: `# Instructions for AI Coding Agents\n## Role: Act as a senior full-stack developer.\n## Project Rules: Follow existing architecture; no unnecessary deps; reuse utils.\n## Before Implementation: Inspect files; understand existing code; explain plan.\n## After Implementation: Run tests; inspect changes; list unverified assumptions.\n## Restrictions: Never hardcode secrets, invent APIs, or silently alter schemas.`,
      useCases: [
        "Running 30+ sequential tasks without repeating coding standards every time.",
        "Preventing scope creep with explicit Out of Scope lists in docs/tasks/."
      ],
      takeaways: [
        "Always confirm your coding agent actually reads AGENTS.md.",
        "Keep one task specification file per substantial feature inside docs/tasks/."
      ],
      quiz: {
        q: "How do you verify that Codex has loaded your repository's AGENTS.md rules?",
        options: [
          "Rename AGENTS.md to agent.py and run python3 agent.py.",
          "Ask Codex to 'Summarize the current instructions' and check that your project rules appear.",
          "Assume it loaded automatically without checking."
        ],
        correct: 1,
        explanation: "The Student Notes explicitly recommend asking Codex to summarize current instructions to verify loading."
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
      shortDesc: "Document verified architecture, folder layouts, and Architectural Decision Records (ADRs).",
      summary: "README.md explains what the project does; architecture.md documents how it is technically built and why key decisions were made.",
      concepts: [
        "README.md [PDF]: 12 verified sections covering overview, features, tech stack, setup, env vars, API/DB overviews, conventions, and current status.",
        "architecture.md [PDF]: High-level architecture (client/server/DB/integrations), folder tree, and Architectural Decisions (Decision, Reason, Alternatives, Trade-offs).",
        "Recommended Project Structure [PDF Part 10]: client/, server/, docs/ (architecture.md, decisions.md, tasks/), tests/, AGENTS.md, README.md, .env.example, .gitignore."
      ],
      exampleTitle: "Architectural Decision Record Format (PDF Page 8)",
      exampleCode: `## Authentication Strategy\nDecision: Use JWT-based authentication.\nReason: Frontend and backend communicate through stateless REST APIs.\nAlternatives: Session-based authentication, OAuth.\nTrade-offs: Simplifies stateless auth, but token storage & expiration need care.`,
      useCases: [
        "Stopping coding agents from swapping Redux in when Context API is already documented.",
        "Giving new teammates or reviewers instant clarity on system boundaries."
      ],
      takeaways: [
        "Documentation must reflect verified reality, not unverified AI guesses.",
        "Adapt folder structure to the actual project rather than blindly copying templates."
      ],
      quiz: {
        q: "What four fields should every important Architectural Decision record in architecture.md?",
        options: [
          "Color, Font, Margin, Padding",
          "Decision, Reason, Alternatives considered, and Trade-offs",
          "Password, API Key, Token, Secret"
        ],
        correct: 1,
        explanation: "Recording Decision, Reason, Alternatives, and Trade-offs keeps future AI edits consistent."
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
      shortDesc: "Optimize token efficiency: sufficient context over maximum context, diffs, and context summaries.",
      summary: "Part 8 of the Student Notes emphasizes: 'Longer prompts do not necessarily mean better answers. Aim for sufficient context, not maximum context.'",
      concepts: [
        "Token Efficiency Practices [PDF]: Dedicated project conversation, README.md & AGENTS.md, task-specific prompts, small tasks, targeted file inspection, ask for diffs, concise responses, summarize completed tasks.",
        "Context Summaries [PDF]: After long work sessions, summarize Project, Tech Stack, Architecture, Completed, Current Task, Important Decisions, Pending, Known Issues, Next Action.",
        "Critical Caveat [PDF]: A summary is a convenience — NOT a replacement for real source code, AGENTS.md, or verified documentation."
      ],
      exampleTitle: "Project Context Summary Blueprint (PDF Page 18)",
      exampleCode: `# Current Project Context\n## Project & Stack: Analytics Dashboard (React, Node, Express, MongoDB)\n## Completed: Project setup, Authentication, Dashboard API\n## Current Task: Implement date-based analytics filtering\n## Important Decisions: JWT auth; existing DB models retained; Context API\n## Next Action: Implement date filtering without modifying auth module.`,
      useCases: [
        "Preventing long multi-hour AI conversations from losing focus or wasting tokens.",
        "Keeping prompts crisp by sending only task-relevant files instead of the whole repo."
      ],
      takeaways: [
        "Send only relevant context and ask for diffs rather than regenerating entire files.",
        "Summaries refresh chat momentum, but code inspection remains authoritative."
      ],
      quiz: {
        q: "What is the guiding token-management principle in Part 8 of the Student Notes?",
        options: [
          "Paste every file in your repository into every prompt.",
          "Aim for sufficient, task-relevant context rather than maximum context.",
          "Never use README.md or AGENTS.md."
        ],
        correct: 1,
        explanation: "Sufficient, targeted context improves accuracy and reduces unnecessary token usage."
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
      shortDesc: "Apply the 10 anti-hallucination rules and classify every claim as Verified, Assumption, Recommendation, or Unknown.",
      summary: "Hallucinations cannot be eliminated completely, but context management, claim classification, package checks, and execution verification reduce them dramatically.",
      concepts: [
        "Rule 1–2 [PDF]: Never let AI assume missing info; classify claims into Verified, Assumption, Recommendation, or Unknown.",
        "Rule 3–5 [PDF]: Inspect existing code first, demand minimal changes, and require measurable acceptance criteria.",
        "Rule 10 — Check Packages Before Installing [PDF]: Verify exact spelling, publisher/repo, official docs, active maintenance, and whether an existing dependency already solves it."
      ],
      exampleTitle: "Fact vs. Assumption Classification Table (PDF Page 16)",
      exampleCode: `Verified:       Confirmed from actual files or requirements\nAssumption:     Information not yet confirmed\nRecommendation: Suggested approach (not a requirement!)\nUnknown:        Missing information that needs clarification`,
      useCases: [
        "Catching phantom npm/Python packages before installing malicious or non-existent names.",
        "Stopping AI recommendations from quietly turning into unapproved scope."
      ],
      takeaways: [
        "Use the Fact vs. Assumption Lab below to practice labeling AI statements.",
        "Never install an AI-suggested package without verifying its real registry entry."
      ],
      quiz: {
        q: "Which 5 checks should you perform before installing a package suggested by an AI?",
        options: [
          "Only check if the name sounds cool",
          "Exact spelling, publisher/repo, official docs, maintenance status, and whether the project already has it",
          "Install it globally with sudo first and check later"
        ],
        correct: 1,
        explanation: "Rule 10 requires verifying exact name, publisher, docs, maintenance, and existing project tools."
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
      shortDesc: "Use Git checkpoints, diff inspection, self-review prompts, and evidence-based root-cause debugging.",
      summary: "When AI-generated code fails, never say 'it doesn't work' and let the model blindly rewrite files. Diagnose with concrete evidence and protect work with Git checkpoints.",
      concepts: [
        "Git Checkpoints [PDF Rule 7]: Create a branch/commit before big AI edits (`git switch -c`, `git add -p`, `git commit`, `git diff`, `git restore`).",
        "Git Caution [PDF]: `git add -p` skips new untracked files (add those by name); `git restore` permanently discards uncommitted edits.",
        "Rule 8 & 9 [PDF]: Ask AI to review its own code for bugs/security first without rewriting; debug using exact error, repro steps, expected vs. actual behavior, and recent diff."
      ],
      exampleTitle: "Debug with Evidence Prompt (PDF Page 17)",
      exampleCode: `Something is failing. Do not change any code yet.\nExact error message: <paste>\nSteps to reproduce: <list>\nExpected behaviour: <describe>\nActual behaviour: <describe>\nRecent changes: <diff or summary>\nIdentify the most likely root cause, show evidence, and propose the smallest fix.`,
      useCases: [
        "Safely reversing broken AI refactors via Git checkpoints.",
        "Pinpointing root causes in Express/React apps without introducing cascading regressions."
      ],
      takeaways: [
        "Require root-cause evidence before allowing any code edit.",
        "Always inspect `git diff` after an agent finishes editing."
      ],
      quiz: {
        q: "What important caution applies when using `git add -p` and `git restore <file>`?",
        options: [
          "`git add -p` automatically pushes to origin.",
          "`git add -p` skips brand-new untracked files, and `git restore` permanently discards uncommitted edits.",
          "`git restore` creates a new branch."
        ],
        correct: 1,
        explanation: "The PDF highlights both cautions so students don't accidentally miss new files or lose edits."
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
      shortDesc: "Enforce non-negotiable execution verification, automated tests, and requirement traceability.",
      summary: "Rule 6 from the Student Notes is non-negotiable: 'A generated response is not proof of working software.' Verification requires real execution and measurable evidence.",
      concepts: [
        "6 Execution Checks [PDF]: Run the app, run unit/integration tests, check API responses, inspect browser console & server logs, validate DB records, test edge cases.",
        "Automated Testing [PDF]: Never rely solely on conversational review; execute real test suites.",
        "Requirement Traceability [PDF]: Map every requirement -> implementation file -> test -> status."
      ],
      exampleTitle: "Requirement Traceability Matrix (PDF Page 20)",
      exampleCode: `Requirement                | Implementation  | Test                        | Status\nDuplicate email rejected   | auth.service.js | Register same email twice   | Verified`,
      useCases: [
        "Auditing Codex's Completion Report before committing changes.",
        "Preparing for final submission using the 18-item Pre-Submission Checklist."
      ],
      takeaways: [
        "Never claim a test passed unless you ran it after the final edit and observed the result.",
        "Traceability ensures zero requirements slip through the cracks."
      ],
      quiz: {
        q: "When is it valid to report that an AI-implemented feature works and tests pass?",
        options: [
          "As soon as ChatGPT says 'Everything looks correct.'",
          "Only after executing the app and tests yourself and observing actual passing results.",
          "Whenever the code compiles without looking at runtime behavior."
        ],
        correct: 1,
        explanation: "Execution and observed test results are non-negotiable proof."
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
      shortDesc: "Protect secrets with .env hygiene, audit auth/validation, and apply responsible AI principles.",
      summary: "Shipping AI-assisted software safely requires strict secret protection, security code reviews, and responsible human accountability.",
      concepts: [
        "Protect Sensitive Data [PDF]: Never paste real passwords, API keys, or personal data into prompts. Store secrets in `.env`, add `.env` to `.gitignore`, and commit only `.env.example` placeholders.",
        "Security Review [PDF]: Audit authentication (who the user is), authorization (what they are allowed to do), input validation, and database access.",
        "Developer Understanding & Accountability [PDF]: Never submit code you cannot explain line by line; verify fairness, privacy, and licensing."
      ],
      exampleTitle: "Safe Environment Variable Setup",
      exampleCode: `# .gitignore\n.env\n\n# .env.example (safe to commit)\nPORT=5000\nJWT_SECRET=replace_with_secure_random_secret\nDATABASE_URL=mongodb://localhost:27017/app_db`,
      useCases: [
        "Preventing accidental credential leaks in ChatGPT history or public GitHub repos.",
        "Catching broken authorization checks (e.g., user A reading user B's records)."
      ],
      takeaways: [
        "Authentication checks identity; authorization checks permissions — test both.",
        "You are responsible for every line of AI-assisted code you ship."
      ],
      quiz: {
        q: "How should API keys and database credentials be handled in an AI-assisted project?",
        options: [
          "Paste them into ChatGPT so it writes matching config files.",
          "Keep them in `.env`, ignore `.env` in `.gitignore`, commit `.env.example` placeholders, and never paste real secrets into prompts.",
          "Hardcode them inside `AGENTS.md`."
        ],
        correct: 1,
        explanation: "The PDF specifies `.env` + `.gitignore` + `.env.example` and strictly forbids pasting real secrets into prompts."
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
      shortDesc: "Strengthen your engineering loop with the 11 workflow recommendations and peer specification audits.",
      summary: "Part 9 and the Final Checklist (Part 11) refine everyday habits into an engineering-grade delivery pipeline.",
      concepts: [
        "Keep & Upgrade [PDF Part 9]: Keep a dedicated planning window, structured master prompt, senior-developer role, ChatGPT-generated Codex prompts, and verified docs.",
        "Mandatory Doc Updates [PDF]: Update README.md and architecture.md immediately after verified changes.",
        "6-Phase Final Checklist [PDF Part 11]: Before starting -> Project setup -> Before feature -> During implementation -> After implementation -> Before submission."
      ],
      exampleTitle: "Before vs. Strengthened Practice (PDF Table)",
      exampleCode: `Paste Codex output to ChatGPT  --> Improve: include git diffs + real test results\nagent.py                       --> Clarify purpose; use AGENTS.md for instructions\nUpdate documentation           --> Make mandatory after verified changes`,
      useCases: [
        "Running multi-week team projects without documentation drift.",
        "Preparing students to defend architectural choices in technical interviews."
      ],
      takeaways: [
        "Pair every verified feature commit with updated documentation.",
        "Use the interactive Pre-Submission Checklist in Practice Labs before turning in any project."
      ],
      quiz: {
        q: "When you paste a Codex completion report back into ChatGPT for review, what should you include?",
        options: [
          "Only the sentence 'Codex finished.'",
          "The actual git diff and observed test results.",
          "Your `.env` file."
        ],
        correct: 1,
        explanation: "Part 9 explicitly recommends including diffs and test results for accurate review."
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
      shortDesc: "Walk through the end-to-end 'Build a to-do app' client scenario from clarifying questions to verified delivery.",
      summary: "Apply everything you learned across Beginner, Intermediate, and Advanced modules to the Student Notes' capstone practice exercise.",
      concepts: [
        "Client Request [PDF Page 22]: 'Build a to-do app.'",
        "1. Clarify First: Write 5+ questions (single vs. multi-user, storage, auth, deadlines, stack) before writing any code.",
        "2. Mark Assumptions & Spec: Label reasonable answers as Assumptions, write `docs/tasks/task-01-setup.md` with Acceptance Criteria & Out of Scope, convert to a Codex prompt, and peer-audit for hidden guesses."
      ],
      exampleTitle: "Capstone Exercise Walkthrough (PDF Practice Exercise)",
      exampleCode: `1. Clarifying Questions: Persistence (localStorage vs DB)? Auth? Filters?\n2. Marked Assumptions: [Assumption] Single-user browser app using localStorage.\n3. Task Spec: Objective, Requirements, Constraints, Acceptance Criteria, Out of Scope.\n4. Codex Prompt: Inspect files -> Implement minimal task -> Run tests -> Report.\n5. Peer Audit: Find ONE thing the AI would still have to guess & close the gap.`,
      useCases: [
        "Scoping real freelance/client briefs into unambiguous engineering tasks.",
        "Applying AI safely across EdTech, SaaS dashboards, internal tools, and interview prep."
      ],
      takeaways: [
        "The highest-skill AI habit is spotting what the AI would have to guess before you run a single prompt.",
        "You now have the complete workflow from first principles to verified AI engineering."
      ],
      quiz: {
        q: "In the 'Build a to-do app' capstone exercise, what is the purpose of swapping specs with a classmate?",
        options: [
          "To copy their CSS colors",
          "To find at least one remaining ambiguity that the AI would have to guess",
          "To skip writing acceptance criteria"
        ],
        correct: 1,
        explanation: "Finding what the AI would still have to guess validates the completeness of your specification."
      }
    }
  ];

  // Category icon SVGs matching the clean outline icons in the reference screenshot
  const CATEGORY_ICONS = {
    "AI Fundamentals": `<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="6.5"/><path d="M10 6.5v3.5l2.5 1.5"/></svg>`,
    "Prompt Engineering": `<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 6h12M4 10h8M4 14h10"/></svg>`,
    "Machine Learning": `<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="5" cy="10" r="2"/><circle cx="15" cy="5.5" r="2"/><circle cx="15" cy="14.5" r="2"/><path d="M7 9l6-3M7 11l6 3"/></svg>`,
    "Generative AI": `<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6z"/></svg>`,
    "AI Development": `<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 6L3.5 10 7 14M13 6l3.5 4L13 14"/></svg>`,
    "Advanced AI": `<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M10 3l6 3.5v7L10 17l-6-3.5v-7z"/></svg>`
  };

  /* ------------------------------------------------------------------------
     State Persistence (Safe for file://)
     ------------------------------------------------------------------------ */
  function loadState() {
    const defaults = {
      completed: [],
      quizzes: {},
      checklist: [],
      activeLessonId: "beg-1",
      recentIds: ["beg-1", "int-2", "adv-1"],
      studentName: "Alex Morgan",
      period: "Month",
      selectedBarIndex: 6
    };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        completed: Array.isArray(parsed.completed) ? parsed.completed : defaults.completed,
        quizzes: parsed.quizzes && typeof parsed.quizzes === "object" ? parsed.quizzes : defaults.quizzes,
        checklist: Array.isArray(parsed.checklist) ? parsed.checklist : defaults.checklist,
        activeLessonId: LESSONS.some((l) => l.id === parsed.activeLessonId) ? parsed.activeLessonId : defaults.activeLessonId,
        recentIds: Array.isArray(parsed.recentIds) && parsed.recentIds.length ? parsed.recentIds : defaults.recentIds,
        studentName: typeof parsed.studentName === "string" && parsed.studentName.trim() ? parsed.studentName : defaults.studentName,
        period: parsed.period === "Week" ? "Week" : "Month",
        selectedBarIndex: typeof parsed.selectedBarIndex === "number" ? parsed.selectedBarIndex : 6
      };
    } catch {
      return defaults;
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage restriction in private/file contexts
    }
  }

  let state = loadState();
  let activeCategory = "all";
  let activeLevel = "all";

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return str
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function copyToClipboard(text) {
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
        else reject(new Error("copy failed"));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  function attachCopyHandler(btn, getText) {
    const initial = btn.textContent;
    btn.addEventListener("click", () => {
      copyToClipboard(getText()).then(() => {
        btn.textContent = "Copied!";
        btn.classList.add("is-copied");
        setTimeout(() => {
          btn.textContent = initial;
          btn.classList.remove("is-copied");
        }, 1500);
      }).catch(() => {
        btn.textContent = "Copy text";
      });
    });
  }

  /* ------------------------------------------------------------------------
     1. Mobile Menu & Left Sidebar Navigation
     ------------------------------------------------------------------------ */
  const leftSidebar = document.getElementById("left-sidebar");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileProfileBtn = document.getElementById("mobile-profile-btn");

  if (mobileMenuBtn && leftSidebar) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = leftSidebar.classList.toggle("is-open");
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  if (mobileProfileBtn) {
    mobileProfileBtn.addEventListener("click", () => {
      document.getElementById("right-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  document.querySelectorAll(".sidebar-btn[data-scroll-target], .avatar-btn[data-scroll-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-scroll-target");
      if (btn.hasAttribute("data-nav")) {
        document.querySelectorAll(".sidebar-btn[data-nav]").forEach((b) => b.classList.toggle("is-active", b === btn));
      }
      if (leftSidebar && leftSidebar.classList.contains("is-open")) {
        leftSidebar.classList.remove("is-open");
        mobileMenuBtn?.setAttribute("aria-expanded", "false");
      }
      if (targetId) {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ------------------------------------------------------------------------
     2. Render Popular Learning Modules Grid (Filtered by Category, Level, Search)
     ------------------------------------------------------------------------ */
  const modulesGrid = document.getElementById("modules-grid");
  const modulesCaption = document.getElementById("modules-caption");
  const modulesEmpty = document.getElementById("modules-empty");
  const searchInput = document.getElementById("module-search");

  function getFilteredLessons() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    return LESSONS.filter((lesson) => {
      const matchCat = activeCategory === "all" || lesson.category === activeCategory;
      const matchLevel = activeLevel === "all" || lesson.level === activeLevel;
      const haystack = `${lesson.title} ${lesson.shortDesc} ${lesson.category} ${lesson.level} ${lesson.summary}`.toLowerCase();
      const matchQuery = !query || haystack.includes(query);
      return matchCat && matchLevel && matchQuery;
    });
  }

  function renderModulesGrid() {
    if (!modulesGrid) return;
    const filtered = getFilteredLessons();
    const completedSet = new Set(state.completed);

    modulesGrid.innerHTML = "";
    filtered.forEach((lesson) => {
      const isDone = completedSet.has(lesson.id);
      const isSelected = lesson.id === state.activeLessonId;
      const pct = isDone ? 100 : (isSelected ? 45 : 0);

      const card = document.createElement("article");
      card.className = `module-card ${lesson.pastel}${isDone ? " is-done" : ""}${isSelected ? " is-selected" : ""}`;
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Open lesson ${lesson.num}: ${lesson.title}`);
      card.innerHTML = `
        <div class="module-top">
          <span class="module-cat-pill">
            <span class="mini-icon-wrap" aria-hidden="true">${CATEGORY_ICONS[lesson.category] || ""}</span>
            <span>${escapeHtml(lesson.category)}</span>
          </span>
          <span class="module-meta-pill">${escapeHtml(lesson.level)}</span>
        </div>
        <div>
          <h3 class="module-title">${lesson.num}. ${escapeHtml(lesson.title)}</h3>
          <p class="module-desc">${escapeHtml(lesson.shortDesc)}</p>
        </div>
        <div class="module-footer">
          <div class="module-progress-wrap">
            <div class="mini-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
            <span class="module-time-text">${escapeHtml(lesson.time)}</span>
          </div>
          <button type="button" class="open-lesson-chip">${isDone ? "Completed" : (isSelected ? "Reading" : "Open")}</button>
        </div>
      `;

      const openHandler = () => openLesson(lesson.id, true);
      card.addEventListener("click", openHandler);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openHandler();
        }
      });

      modulesGrid.appendChild(card);
    });

    if (modulesCaption) {
      modulesCaption.textContent = `Showing ${filtered.length} of ${LESSONS.length} structured lessons${activeCategory !== "all" ? ` in ${activeCategory}` : ""}${activeLevel !== "all" ? ` (${activeLevel})` : ""}.`;
    }
    if (modulesEmpty) {
      modulesEmpty.classList.toggle("hidden", filtered.length > 0);
    }
  }

  document.querySelectorAll(".cat-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeCategory = pill.getAttribute("data-category") || "all";
      document.querySelectorAll(".cat-pill").forEach((p) => p.classList.toggle("is-active", p === pill));
      renderModulesGrid();
    });
  });

  document.querySelectorAll(".level-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeLevel = chip.getAttribute("data-level") || "all";
      document.querySelectorAll(".level-chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      renderModulesGrid();
    });
  });

  searchInput?.addEventListener("input", renderModulesGrid);

  /* ------------------------------------------------------------------------
     3. Active Lesson Reader, Expandable Sections, Quiz & Pager
     ------------------------------------------------------------------------ */
  function openLesson(lessonId, scrollToReader = false) {
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (!lesson) return;

    state.activeLessonId = lessonId;
    state.recentIds = [lessonId, ...state.recentIds.filter((id) => id !== lessonId)].slice(0, 4);
    saveState();

    renderActiveLesson();
    renderModulesGrid();
    renderRoadmapTracks();
    renderRightPanel();

    if (scrollToReader) {
      document.getElementById("lesson-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function renderActiveLesson() {
    const idx = LESSONS.findIndex((l) => l.id === state.activeLessonId);
    const lesson = LESSONS[idx >= 0 ? idx : 0];
    const isDone = state.completed.includes(lesson.id);

    document.getElementById("active-level-badge").textContent = lesson.level;
    document.getElementById("active-category-badge").textContent = lesson.category;
    document.getElementById("active-source-badge").textContent = lesson.source;
    document.getElementById("active-lesson-time").textContent = `${lesson.time} read`;
    document.getElementById("active-lesson-title").textContent = `${lesson.num}. ${lesson.title}`;
    document.getElementById("active-lesson-summary").textContent = lesson.summary;

    const markBtn = document.getElementById("mark-complete-btn");
    if (markBtn) {
      markBtn.classList.toggle("is-completed", isDone);
      markBtn.setAttribute("aria-pressed", String(isDone));
      markBtn.textContent = isDone ? "Completed ✓" : "Mark as Completed";
    }

    // Expandable lesson panels
    const panelsEl = document.getElementById("lesson-panels");
    if (panelsEl) {
      panelsEl.innerHTML = `
        <details class="lesson-detail" open>
          <summary>Core Concepts &amp; Principles</summary>
          <div class="detail-body">
            <ul>${lesson.concepts.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>
          </div>
        </details>
        <details class="lesson-detail" open>
          <summary>Practical Example — ${escapeHtml(lesson.exampleTitle)}</summary>
          <div class="detail-body">
            <div class="code-preview-card">
              <div class="code-preview-head">
                <span>${escapeHtml(lesson.exampleTitle)}</span>
                <button type="button" class="copy-pill" id="active-example-copy">Copy</button>
              </div>
              <pre id="active-example-code"><code>${escapeHtml(lesson.exampleCode)}</code></pre>
            </div>
          </div>
        </details>
        <details class="lesson-detail">
          <summary>Real-World Use Cases &amp; Key Takeaways</summary>
          <div class="detail-body">
            <h4>Real-World Use Cases</h4>
            <ul>${lesson.useCases.map((u) => `<li>${escapeHtml(u)}</li>`).join("")}</ul>
            <h4>Important Takeaways</h4>
            <ul>${lesson.takeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
          </div>
        </details>
      `;

      const copyBtn = document.getElementById("active-example-copy");
      if (copyBtn) {
        attachCopyHandler(copyBtn, () => lesson.exampleCode);
      }
    }

    // Render quiz for active lesson
    const quizStatus = document.getElementById("active-quiz-status");
    const quizQuestion = document.getElementById("active-quiz-question");
    const quizChoices = document.getElementById("active-quiz-choices");
    const quizFeedback = document.getElementById("active-quiz-feedback");

    const savedAnswer = state.quizzes[lesson.id];
    if (quizQuestion) quizQuestion.textContent = lesson.quiz.q;
    if (quizStatus) {
      quizStatus.textContent =
        savedAnswer === true ? "Solved ✓" : (savedAnswer === false ? "Try again" : "Not answered");
    }
    if (quizFeedback) {
      quizFeedback.textContent = savedAnswer === true ? `Correct! ${lesson.quiz.explanation}` : "";
    }

    if (quizChoices) {
      quizChoices.innerHTML = "";
      lesson.quiz.options.forEach((optText, optIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-choice";
        if (savedAnswer === true && optIdx === lesson.quiz.correct) {
          btn.classList.add("is-correct");
        }
        btn.textContent = optText;
        btn.addEventListener("click", () => {
          const ok = optIdx === lesson.quiz.correct;
          quizChoices.querySelectorAll(".quiz-choice").forEach((c) => c.classList.remove("is-correct", "is-wrong"));
          btn.classList.add(ok ? "is-correct" : "is-wrong");

          state.quizzes[lesson.id] = ok;
          saveState();

          if (quizStatus) quizStatus.textContent = ok ? "Solved ✓" : "Try again";
          if (quizFeedback) {
            quizFeedback.textContent = ok
              ? `Correct! ${lesson.quiz.explanation}`
              : "Not quite — expand Core Concepts above and try another option.";
          }
          renderRightPanel();
        });
        quizChoices.appendChild(btn);
      });
    }

    // Pager
    const prevBtn = document.getElementById("prev-lesson-btn");
    const nextBtn = document.getElementById("next-lesson-btn");
    const posEl = document.getElementById("pager-position");
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= LESSONS.length - 1;
    if (posEl) posEl.textContent = `Lesson ${idx + 1} of ${LESSONS.length}`;
  }

  document.getElementById("mark-complete-btn")?.addEventListener("click", () => {
    const id = state.activeLessonId;
    const i = state.completed.indexOf(id);
    if (i === -1) state.completed.push(id);
    else state.completed.splice(i, 1);
    saveState();
    renderActiveLesson();
    renderModulesGrid();
    renderRoadmapTracks();
    renderRightPanel();
  });

  document.getElementById("prev-lesson-btn")?.addEventListener("click", () => {
    const idx = LESSONS.findIndex((l) => l.id === state.activeLessonId);
    if (idx > 0) openLesson(LESSONS[idx - 1].id, true);
  });

  document.getElementById("next-lesson-btn")?.addEventListener("click", () => {
    const idx = LESSONS.findIndex((l) => l.id === state.activeLessonId);
    if (idx >= 0 && idx < LESSONS.length - 1) openLesson(LESSONS[idx + 1].id, true);
  });

  /* ------------------------------------------------------------------------
     4. Complete 24-Lesson Roadmap Directory
     ------------------------------------------------------------------------ */
  function renderRoadmapTracks() {
    const container = document.getElementById("roadmap-tracks");
    if (!container) return;

    const levels = [
      { name: "Beginner", desc: "7 Foundations Lessons" },
      { name: "Intermediate", desc: "8 Prompt & Context Engineering Lessons" },
      { name: "Advanced", desc: "9 Agentic & Verification Lessons" }
    ];

    const completedSet = new Set(state.completed);
    container.innerHTML = "";

    levels.forEach((lvl) => {
      const groupLessons = LESSONS.filter((l) => l.level === lvl.name);
      const doneInGroup = groupLessons.filter((l) => completedSet.has(l.id)).length;

      const group = document.createElement("div");
      group.className = "track-group";
      group.innerHTML = `
        <div class="track-group-head">
          <div>
            <h3>${lvl.name} Track</h3>
            <span class="section-caption">${lvl.desc}</span>
          </div>
          <span class="pill-tag pill-muted">${doneInGroup} / ${groupLessons.length} done</span>
        </div>
        <div class="track-lessons-list"></div>
      `;

      const listEl = group.querySelector(".track-lessons-list");
      groupLessons.forEach((lesson) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `roadmap-row-btn${completedSet.has(lesson.id) ? " is-done" : ""}${lesson.id === state.activeLessonId ? " is-active" : ""}`;
        btn.innerHTML = `
          <span>${lesson.num}. ${escapeHtml(lesson.title)}</span>
          <span class="row-status-dot" aria-hidden="true"></span>
        `;
        btn.addEventListener("click", () => openLesson(lesson.id, true));
        listEl.appendChild(btn);
      });

      container.appendChild(group);
    });
  }

  /* ------------------------------------------------------------------------
     5. Right Profile & Activity Panel (Chart, Streak, Currently Learning, Recent)
     ------------------------------------------------------------------------ */
  const ACTIVITY_DATA = {
    Month: [
      { label: "Jun", base: [12, 10, 14, 10, 8] },
      { label: "Jul", base: [16, 12, 14, 14, 10] },
      { label: "Aug", base: [10, 14, 12, 10, 8] },
      { label: "Sep", base: [18, 14, 16, 14, 12] },
      { label: "Oct", base: [14, 10, 12, 10, 8] },
      { label: "Nov", base: [12, 10, 10, 8, 8] },
      { label: "Dec", base: [18, 16, 16, 16, 14] }
    ],
    Week: [
      { label: "Mon", base: [12, 10, 10, 8, 6] },
      { label: "Tue", base: [16, 14, 12, 12, 10] },
      { label: "Wed", base: [10, 12, 10, 10, 8] },
      { label: "Thu", base: [18, 14, 14, 12, 10] },
      { label: "Fri", base: [14, 12, 12, 10, 8] },
      { label: "Sat", base: [16, 14, 14, 14, 12] },
      { label: "Sun", base: [20, 16, 16, 14, 14] }
    ]
  };

  function renderActivityChart() {
    const chartEl = document.getElementById("activity-chart");
    const periodLabel = document.getElementById("period-label");
    const hoursEl = document.getElementById("activity-hours");
    const badgeEl = document.getElementById("activity-badge");
    if (!chartEl) return;

    const series = ACTIVITY_DATA[state.period] || ACTIVITY_DATA.Month;
    const completedBonus = Math.min(18, state.completed.length * 1.2);
    const totalHours = (3.5 + state.completed.length * 0.35).toFixed(1);

    if (periodLabel) periodLabel.textContent = state.period;
    if (hoursEl) hoursEl.textContent = `${totalHours}h`;
    if (badgeEl) {
      badgeEl.textContent = state.completed.length >= 6 ? "Strong momentum!" : "Great result!";
    }

    const colors = ["seg-pink", "seg-peach", "seg-lav", "seg-mint", "seg-blue"];
    chartEl.innerHTML = "";

    series.forEach((col, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chart-col${i === state.selectedBarIndex ? " is-active" : ""}`;
      btn.setAttribute("aria-label", `${col.label} activity column`);

      const boost = i === series.length - 1 ? completedBonus : 0;
      const segmentsHtml = col.base
        .map((h, idx) => `<span class="seg ${colors[idx]}" style="height:${Math.round(h + boost * 0.2)}px"></span>`)
        .join("");

      btn.innerHTML = `
        <div class="capsule-stack">${segmentsHtml}</div>
        <span class="chart-label">${col.label}</span>
      `;
      btn.addEventListener("click", () => {
        state.selectedBarIndex = i;
        saveState();
        renderActivityChart();
      });
      chartEl.appendChild(btn);
    });
  }

  document.getElementById("period-toggle")?.addEventListener("click", () => {
    state.period = state.period === "Month" ? "Week" : "Month";
    saveState();
    renderActivityChart();
  });

  function renderRightPanel() {
    const completedCount = state.completed.length;
    const pct = Math.round((completedCount / LESSONS.length) * 100);
    const quizzesPassed = Object.values(state.quizzes).filter(Boolean).length;

    const nameEl = document.getElementById("profile-name");
    if (nameEl) nameEl.textContent = state.studentName;

    const mobilePill = document.getElementById("mobile-progress-pill");
    if (mobilePill) mobilePill.textContent = `${completedCount} / ${LESSONS.length}`;

    const streakEl = document.getElementById("streak-text");
    const overallTextEl = document.getElementById("overall-progress-text");
    const overallPctEl = document.getElementById("overall-percent-label");
    const meterFill = document.getElementById("overall-meter-fill");
    const meterBar = document.getElementById("overall-progressbar");
    const quizzesPill = document.getElementById("quizzes-passed-pill");

    if (streakEl) streakEl.textContent = `${7 + Math.min(23, completedCount)}-Day Streak`;
    if (overallTextEl) overallTextEl.textContent = `${completedCount} / ${LESSONS.length} lessons (${pct}%)`;
    if (overallPctEl) overallPctEl.textContent = `${pct}%`;
    if (meterFill) meterFill.style.width = `${pct}%`;
    if (meterBar) meterBar.setAttribute("aria-valuenow", String(pct));
    if (quizzesPill) quizzesPill.textContent = `${quizzesPassed} Quizzes`;

    const begDone = LESSONS.filter((l) => l.level === "Beginner" && state.completed.includes(l.id)).length;
    const intDone = LESSONS.filter((l) => l.level === "Intermediate" && state.completed.includes(l.id)).length;
    const advDone = LESSONS.filter((l) => l.level === "Advanced" && state.completed.includes(l.id)).length;
    document.getElementById("beg-progress").textContent = `${begDone}/7`;
    document.getElementById("int-progress").textContent = `${intDone}/8`;
    document.getElementById("adv-progress").textContent = `${advDone}/9`;

    // Currently Learning (2 pastel cards matching reference "My courses")
    const currentlyEl = document.getElementById("currently-learning-list");
    if (currentlyEl) {
      const currentLesson = LESSONS.find((l) => l.id === state.activeLessonId) || LESSONS[0];
      const nextLesson = LESSONS.find((l) => !state.completed.includes(l.id) && l.id !== currentLesson.id) || LESSONS[1];
      const cards = [currentLesson, nextLesson];
      currentlyEl.innerHTML = "";

      cards.forEach((lesson, idx) => {
        const done = state.completed.includes(lesson.id);
        const cardBtn = document.createElement("button");
        cardBtn.type = "button";
        cardBtn.className = `mini-course-card ${idx === 0 ? "pastel-pink" : "pastel-peach"}`;
        cardBtn.innerHTML = `
          <div class="mini-course-top">
            <span class="mini-course-pill">${escapeHtml(lesson.category)}</span>
            <span class="mini-course-pill">${done ? "100%" : (idx === 0 ? "In Progress" : "Up Next")}</span>
          </div>
          <strong>${lesson.num}. ${escapeHtml(lesson.title)}</strong>
          <div class="mini-bar" aria-hidden="true"><span style="width:${done ? 100 : (idx === 0 ? 55 : 15)}%"></span></div>
        `;
        cardBtn.addEventListener("click", () => openLesson(lesson.id, true));
        currentlyEl.appendChild(cardBtn);
      });
    }

    // Recently Accessed
    const recentEl = document.getElementById("recent-lessons-list");
    if (recentEl) {
      recentEl.innerHTML = "";
      state.recentIds.forEach((id) => {
        const lesson = LESSONS.find((l) => l.id === id);
        if (!lesson) return;
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "recent-btn";
        btn.innerHTML = `<span>${lesson.num}. ${escapeHtml(lesson.title)}</span><span>&rarr;</span>`;
        btn.addEventListener("click", () => openLesson(lesson.id, true));
        li.appendChild(btn);
        recentEl.appendChild(li);
      });
    }

    renderActivityChart();
  }

  /* ------------------------------------------------------------------------
     6. Practice Labs (Tabs, Prompt Builder, Classifier, Checklist)
     ------------------------------------------------------------------------ */
  const labTabs = document.querySelectorAll(".lab-tab");
  const labPanels = document.querySelectorAll(".lab-panel");

  labTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("aria-controls");
      labTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      labPanels.forEach((p) => {
        const show = p.id === targetId;
        p.classList.toggle("is-active", show);
        p.hidden = !show;
      });
    });
  });

  // 6-Component Prompt Builder
  const PROMPT_PRESETS = {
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
      format: "Output Format: Summarize understanding first, list missing info, then propose prioritized roadmap.",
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

  let currentPreset = "codex";
  const promptOut = document.querySelector("#prompt-output code");
  const promptScoreLabel = document.getElementById("prompt-score-label");
  const promptToggles = document.querySelectorAll('#lab-prompt input[type="checkbox"]');

  function updatePromptBuilder() {
    if (!promptOut || !promptScoreLabel) return;
    const preset = PROMPT_PRESETS[currentPreset];
    const parts = [];
    let count = 0;

    promptToggles.forEach((box) => {
      if (box.checked) {
        const key = box.getAttribute("data-part");
        if (preset[key]) {
          parts.push(preset[key]);
          count += 1;
        }
      }
    });

    promptOut.textContent = parts.length ? parts.join("\n\n") : "Select at least one component to build a prompt.";
    const tier = count === 6 ? "Engineered" : (count >= 4 ? "Strong" : (count >= 2 ? "Partial" : "Weak"));
    promptScoreLabel.textContent = `${count} / 6 (${tier})`;
  }

  promptToggles.forEach((b) => b.addEventListener("change", updatePromptBuilder));
  document.querySelectorAll(".preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      currentPreset = chip.getAttribute("data-preset") || "codex";
      document.querySelectorAll(".preset-chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      updatePromptBuilder();
    });
  });

  const labCopyBtn = document.querySelector('[data-copy-id="prompt-output"]');
  if (labCopyBtn) {
    attachCopyHandler(labCopyBtn, () => promptOut?.textContent || "");
  }
  updatePromptBuilder();

  // Fact vs. Assumption Classifier
  document.getElementById("verify-claims-btn")?.addEventListener("click", () => {
    const items = document.querySelectorAll("#classifier-list .classifier-item");
    let correct = 0;
    items.forEach((item) => {
      const expected = item.getAttribute("data-expected");
      const val = item.querySelector("select")?.value || "";
      item.classList.remove("is-correct", "is-wrong");
      if (val && val === expected) {
        item.classList.add("is-correct");
        correct += 1;
      } else {
        item.classList.add("is-wrong");
      }
    });
    const msg = document.getElementById("classifier-msg");
    if (msg) {
      msg.textContent = correct === items.length
        ? "All 4 classified accurately — facts, assumptions, recommendations, and unknowns separated cleanly."
        : `${correct} / ${items.length} correct. Review the highlighted statements.`;
    }
  });

  // 18-Point Pre-Submission Checklist
  const checklistInputs = document.querySelectorAll('#checklist-grid input[type="checkbox"]');
  function renderChecklist() {
    const set = new Set(state.checklist);
    let count = 0;
    checklistInputs.forEach((box) => {
      const id = box.getAttribute("data-chk");
      const checked = set.has(id);
      box.checked = checked;
      if (checked) count += 1;
    });
    const badge = document.getElementById("checklist-badge");
    if (badge) badge.textContent = `${count} / ${checklistInputs.length} Verified`;
  }

  checklistInputs.forEach((box) => {
    box.addEventListener("change", () => {
      const id = box.getAttribute("data-chk");
      const idx = state.checklist.indexOf(id);
      if (box.checked && idx === -1) state.checklist.push(id);
      else if (!box.checked && idx !== -1) state.checklist.splice(idx, 1);
      saveState();
      renderChecklist();
    });
  });

  /* ------------------------------------------------------------------------
     7. Settings Modal (Display Name + Reset Progress)
     ------------------------------------------------------------------------ */
  const modal = document.getElementById("settings-modal");
  const nameInput = document.getElementById("student-name-input");

  function openModal() {
    if (!modal) return;
    if (nameInput) nameInput.value = state.studentName;
    modal.classList.remove("hidden");
  }

  function closeModal() {
    modal?.classList.add("hidden");
  }

  document.getElementById("sidebar-settings-btn")?.addEventListener("click", openModal);
  document.getElementById("panel-settings-btn")?.addEventListener("click", openModal);
  document.getElementById("notif-toggle-btn")?.addEventListener("click", () => {
    document.getElementById("lesson-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.getElementById("close-modal-btn")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.getElementById("save-settings-btn")?.addEventListener("click", () => {
    const val = (nameInput?.value || "").trim();
    if (val) state.studentName = val;
    saveState();
    renderRightPanel();
    closeModal();
  });

  document.getElementById("reset-all-btn")?.addEventListener("click", () => {
    state = {
      completed: [],
      quizzes: {},
      checklist: [],
      activeLessonId: "beg-1",
      recentIds: ["beg-1"],
      studentName: state.studentName,
      period: "Month",
      selectedBarIndex: 6
    };
    saveState();
    renderActiveLesson();
    renderModulesGrid();
    renderRoadmapTracks();
    renderChecklist();
    renderRightPanel();
    closeModal();
  });

  // Initial Dashboard Render
  renderModulesGrid();
  renderActiveLesson();
  renderRoadmapTracks();
  renderChecklist();
  renderRightPanel();
})();

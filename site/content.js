// All the words on the site live here.
// The page title, description and link preview are also written in index.html, because
// search engines and chat apps read them without running any script.
//
// projects[].colour is the sleeve colour. "accent" is only for a dark sleeve: the light
// colour used behind text. roles[].title is the full name shown on the skill map.
export const CONTENT = {
  "name": "Jake Roberts",
  "role": "Software Engineer",
  "year": "2027",
  "tagline": "I build software and write up how I made it: the problem, the decisions, and what I'd do differently.",
  "about": [
    "Hi, I'm Jake Roberts. I'm a Computer Science student at SRM Institute of Science and Technology, Chennai (class of 2027), working toward a career in software, AI or data.",
    "What hooked me was the structure of a programming language itself: low-level enough to control the machine, high-level enough to think in. I have been working my way up and down that ladder ever since.",
    "Most of what I build comes from a problem I ran into myself."
  ],
  "tags": [
    "Software",
    "AI",
    "Data"
  ],
  "roles": [
    {
      "role": "Software",
      "colour": "#ff5a1f",
      "figure": "2,000",
      "project": "reachinbox-scheduler",
      "line": "emails in a load test, none lost or sent twice.",
      "id": "swe",
      "title": "Software Engineer"
    },
    {
      "role": "AI",
      "colour": "#4a9bff",
      "figure": "95.3%",
      "project": "study-copilot",
      "line": "of time-sensitive questions answered correctly, up from 67.2%.",
      "id": "ai",
      "title": "AI Engineer"
    },
    {
      "role": "Data",
      "colour": "#ffd23f",
      "figure": "12.85M",
      "project": "recall-prediction",
      "line": "review logs processed, lifting AUC from 0.583 to 0.652.",
      "id": "data",
      "title": "Data Scientist"
    }
  ],
  "projects": [
    {
      "slug": "chandra-psf",
      "title": "Chandra PSF",
      "summary": "A post-service feedback system for Chandra Honda: staff send a WhatsApp link, customers answer on their phone, and admins see the results.",
      "year": 2026,
      "status": "Freelance",
      "genres": [
        "Software"
      ],
      "stack": [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Drizzle",
        "Neon Postgres",
        "Recharts",
        "Vitest",
        "Playwright"
      ],
      "repo": "https://github.com/AbrahamLinksus/chandra-psf",
      "live": "",
      "colour": "#4fd39a",
      "story": "A two-wheeler dealership with several branches ran its post-service questionnaire on paper and in Excel. I built a mobile-first web app to replace it: support staff enter a job card, send a single-use link on WhatsApp, and the customer answers a short form. Admins get a dashboard, an alert queue and an audit log.",
      "clues": [
        {
          "fact": "A link can be forwarded or reused.",
          "meant": "Each link takes one submission, expires after 7 days, and only a hash of it is stored."
        },
        {
          "fact": "Branches must not see each other's data.",
          "meant": "Role and branch rules are checked on the server for every request."
        },
        {
          "fact": "An unhappy customer shouldn't be missed.",
          "meant": "A lowest rating or a callback request raises an alert that admins work through."
        },
        {
          "fact": "Customer details are personal data.",
          "meant": "A privacy notice, limited retention, erasure on request and an audit log of changes."
        }
      ],
      "evidence": [
        {
          "label": "Questionnaire",
          "before": "",
          "after": "10 questions, 6 steps"
        },
        {
          "label": "Test files",
          "before": "",
          "after": "102"
        },
        {
          "label": "Commits",
          "before": "",
          "after": "126"
        }
      ],
      "verdict": "Built and handed over. Going live with real customers waits on the owner's setup steps.",
      "lesson": "",
      "exhibits": []
    },
    {
      "slug": "study-copilot",
      "title": "Study Copilot",
      "summary": "A study assistant that reads your coursework, answers questions with time-aware retrieval, and plans study sessions on your Google Calendar.",
      "year": 2026,
      "status": "In progress",
      "genres": [
        "AI",
        "Software"
      ],
      "stack": [
        "TypeScript",
        "Next.js",
        "LangChain",
        "LangGraph",
        "Chroma",
        "Ollama",
        "Google Calendar API"
      ],
      "repo": "https://github.com/AbrahamLinksus/Study_copilot",
      "live": "",
      "colour": "#4a9bff",
      "story": "Coursework changes over a term. Week-10 slides replace week-2 notes, and deadlines pass. Plain vector search ignores all of that: it returns whatever is most similar, even when it is out of date. I wanted an assistant that knows what is current, and can turn it into a study plan on my calendar.",
      "clues": [
        {
          "fact": "Week-10 slides replace week-2 notes.",
          "meant": "Each result scores similarity × recency × urgency, not similarity alone."
        },
        {
          "fact": "Unbounded, recency spans about 45× over a term.",
          "meant": "The recency weight is bounded, or the newest file would win every query."
        },
        {
          "fact": "A syllabus stays right all term.",
          "meant": "The decay rate is set per kind of document."
        },
        {
          "fact": "My first results flipped when I scaled the test.",
          "meant": "437 labeled queries, BEIR with human judgements, baselines, confidence intervals and significance tests."
        }
      ],
      "evidence": [
        {
          "label": "Time-sensitive questions right",
          "before": "67.2%",
          "after": "95.3%"
        },
        {
          "label": "MRR",
          "before": "",
          "after": "+0.019"
        },
        {
          "label": "Cost per token",
          "before": "",
          "after": "$0, runs on my laptop"
        }
      ],
      "verdict": "Solved. Light decay breaks ties toward what is current without overriding what is relevant.",
      "lesson": "Aggressive decay scored 100% on time questions and still made answers worse. A bigger test set reversed my first conclusion.",
      "exhibits": []
    },
    {
      "slug": "dev-team-setup",
      "title": "Dev Team Setup",
      "summary": "A Claude Code plugin that turns an idea into a working project with a team of AI agents, with a visual and your approval at every step.",
      "year": 2026,
      "status": "In progress",
      "genres": [
        "AI",
        "Software"
      ],
      "stack": [
        "Claude Code",
        "Python",
        "Bash",
        "Git",
        "GitHub Actions"
      ],
      "repo": "https://github.com/AbrahamLinksus/dev-team-setup",
      "live": "",
      "colour": "#ffd23f",
      "story": "Asking one AI session to build an app works for small things, then falls apart: it forgets earlier decisions, edits files it shouldn't, and you only find out at the end. I wanted the opposite. Type one line, answer a few questions, and approve every step while a team of agents does the work.",
      "clues": [
        {
          "fact": "One session forgets earlier decisions.",
          "meant": "An orchestrator that never writes code. It delegates, and passes file paths instead of pasting logs into its own context."
        },
        {
          "fact": "Agents wander outside their job.",
          "meant": "Each agent has a written scope. A hook blocks out-of-scope edits and fails closed."
        },
        {
          "fact": "Sessions end mid-build.",
          "meant": "Every step is checkpointed in git, so a build resumes on any device."
        },
        {
          "fact": "People change their minds.",
          "meant": "Change requests you approve, with the design docs kept true to the code."
        }
      ],
      "evidence": [
        {
          "label": "Specialist agents",
          "before": "",
          "after": "26"
        },
        {
          "label": "Stages, idea to handover",
          "before": "",
          "after": "9"
        },
        {
          "label": "Tests in CI",
          "before": "",
          "after": "33"
        }
      ],
      "verdict": "Solved at v0.5.1: a plugin where nothing reaches the repo until you approve it.",
      "lesson": "The useful part of an agent team isn't more agents. It's the structure around them: who may touch what, where a human decides, and how work survives being interrupted.",
      "exhibits": [
        {
          "src": "images/dts-result-card.webp",
          "caption": "The result card you approve after every task",
          "alt": "A result card showing goals, test results and Approve, Change and Reject buttons."
        },
        {
          "src": "images/dts-how-it-works.webp",
          "caption": "From idea to handover",
          "alt": "Diagram of the pipeline from an idea through spec, design and build to handover."
        }
      ]
    },
    {
      "slug": "recall-prediction",
      "title": "Recall Prediction",
      "summary": "Predicting whether a language learner will remember a word on their next review, as a calibrated probability a scheduler can trust.",
      "year": 2026,
      "status": "Shipped",
      "genres": [
        "Data",
        "AI"
      ],
      "stack": [
        "Python",
        "PySpark",
        "XGBoost",
        "Parquet"
      ],
      "repo": "https://github.com/AbrahamLinksus/recallPrediction",
      "live": "",
      "colour": "#f8bfc6",
      "story": "A spaced-repetition app shows you a word again right before you would forget it. To do that it needs the exact chance that you still remember, not just a ranking of which words are harder. A model that ranks well but gets the probability slightly wrong sends every review at the wrong time.",
      "clues": [
        {
          "fact": "90.45% of reviews are remembered.",
          "meant": "Accuracy is useless: always guessing \"remembered\" beats any model. I measured AUC and calibration instead."
        },
        {
          "fact": "Each row is a whole review session.",
          "meant": "Expanded into weighted right and wrong trials: 23.4M of them, nothing thrown away."
        },
        {
          "fact": "99.7% of rows share a timestamp with another row from the same learner.",
          "meant": "A silent leak: a row could see its own session. Time-based windows fixed it. No error ever fired."
        },
        {
          "fact": "The test must be on strangers.",
          "meant": "Split by learner, so 23,218 test learners never appear in training."
        }
      ],
      "evidence": [
        {
          "label": "AUC (0.5 is a coin flip)",
          "before": "0.583",
          "after": "0.652"
        },
        {
          "label": "Calibration error",
          "before": "0.00168",
          "after": "0.00055"
        },
        {
          "label": "Learners tested",
          "before": "",
          "after": "23,218 unseen"
        }
      ],
      "verdict": "Solved. XGBoost on 18 features, calibrated on its own held-out set, gives a probability a scheduler can trust.",
      "lesson": "The most dangerous bug never raised an error. I only caught the leak by asserting a value that should stay constant within a session.",
      "exhibits": [
        {
          "src": "images/recall-calibration.webp",
          "caption": "Predicted vs real recall on held-out learners",
          "alt": "Reliability curve: the calibrated XGBoost line sits on the diagonal; the baseline wanders off it."
        }
      ]
    },
    {
      "slug": "reachinbox-scheduler",
      "title": "ReachInbox Email Scheduler",
      "summary": "An email campaign scheduler that survives restarts, never sends twice, and holds every sender's hourly limit across many workers.",
      "year": 2026,
      "status": "Live",
      "genres": [
        "Software"
      ],
      "stack": [
        "TypeScript",
        "Express",
        "BullMQ",
        "Redis",
        "Postgres",
        "Drizzle",
        "Elasticsearch",
        "Next.js"
      ],
      "repo": "https://github.com/AbrahamLinksus/reachinbox-scheduler",
      "live": "https://reachinbox-scheduler-dusky.vercel.app",
      "colour": "#ff5a1f",
      "story": "Scheduling campaign emails sounds simple until things go wrong. A server restarts mid-send, two workers grab the same job, or a sender goes over its hourly limit and gets blocked. The brief was a scheduler with a dashboard in 48 hours. I set a harder goal: no email is ever dropped or sent twice, whatever crashes.",
      "clues": [
        {
          "fact": "Redis can be wiped at any moment.",
          "meant": "Postgres is the source of truth. An outbox table, a relay into Redis, and a reconciler that rebuilds anything that drifts."
        },
        {
          "fact": "Four workers want the same job.",
          "meant": "BullMQ delayed jobs only, no cron anywhere, so timing lives in one place."
        },
        {
          "fact": "Senders get blocked past their hourly limit.",
          "meant": "A Redis Lua rate limiter per sender. A full hour moves the email to the next window instead of failing it."
        },
        {
          "fact": "People retry when a request fails.",
          "meant": "Every campaign form carries an idempotency key, so a retry can never create a second campaign."
        }
      ],
      "evidence": [
        {
          "label": "Load test",
          "before": "",
          "after": "2,000 emails · 0 lost · 0 twice"
        },
        {
          "label": "Tests",
          "before": "",
          "after": "497 across 48 files"
        },
        {
          "label": "Cron jobs",
          "before": "",
          "after": "0"
        }
      ],
      "verdict": "Solved. Postgres holds the truth, Redis only does the timing, and the hourly cap holds across workers.",
      "lesson": "A mocked dependency only proves my idea of that dependency. Every integration test runs against real Postgres, Redis and BullMQ.",
      "exhibits": []
    },
    {
      "slug": "nextup",
      "title": "nextup",
      "summary": "A personal assistant that triages my Notion pages and Gmail, acts on what it's sure about, and queues the rest for me to review.",
      "year": 2026,
      "status": "In progress",
      "genres": [
        "AI",
        "Software"
      ],
      "stack": [
        "Python",
        "FastAPI",
        "Postgres",
        "pgvector",
        "Ollama",
        "Claude",
        "MCP"
      ],
      "repo": "https://github.com/AbrahamLinksus/nextup",
      "live": "",
      "colour": "#4fd39a",
      "story": "Most AI agent demos happily do things. I wanted an assistant that knows the difference between what it may do on its own and what it has to ask about. It reads my Notion pages and Gmail, works out what needs doing, and either does it or hands me a ready-made draft.",
      "clues": [
        {
          "fact": "Nobody watches the pipeline.",
          "meant": "Incoming items get narrow model calls only. Chat is the full tool-using agent, because I am there to say no."
        },
        {
          "fact": "Confidence can be faked.",
          "meant": "The prompt-injection flag overrides all four rules of the gate."
        },
        {
          "fact": "Failing the gate shouldn't waste the work.",
          "meant": "The item lands in my review queue with its partial draft attached."
        },
        {
          "fact": "Webhooks can be spoofed.",
          "meant": "Gmail is verified with OIDC, Notion with HMAC, and the API refuses to start in public without a token."
        }
      ],
      "evidence": [
        {
          "label": "Rules in the gate",
          "before": "",
          "after": "4"
        },
        {
          "label": "Model calls in the action path",
          "before": "",
          "after": "2"
        },
        {
          "label": "Without a calendar connection",
          "before": "",
          "after": "every action is a dry run"
        }
      ],
      "verdict": "Solved. It runs end to end on fixtures, and every decision and its cost can be audited.",
      "lesson": "The hard part of an agent isn't getting it to act. It's deciding when it shouldn't.",
      "exhibits": []
    },
    {
      "slug": "queuedup",
      "title": "QueuedUp",
      "summary": "A spaced-repetition system where a card can be anything you can be graded on. The scheduler is the product.",
      "year": 2026,
      "status": "Prototype",
      "genres": [
        "Software"
      ],
      "stack": [
        "TypeScript",
        "Next.js",
        "Prisma",
        "Postgres",
        "pgvector",
        "Turborepo"
      ],
      "repo": "https://github.com/AbrahamLinksus/queuedup_v2",
      "live": "",
      "colour": "#ffd23f",
      "story": "Flashcard apps assume a card is a question and an answer. I wanted a spaced-repetition system where anything you can be graded on can be a card, with a scheduler solid enough to build on.",
      "clues": [
        {
          "fact": "A review must be replayable.",
          "meant": "The scheduler can't touch the database, do I/O or read the clock. The time is passed in."
        },
        {
          "fact": "Remembering to filter by user fails eventually.",
          "meant": "Postgres row-level security does it, with the app running as one of three roles."
        },
        {
          "fact": "Architecture erodes quietly.",
          "meant": "Lint rules in CI stop modules importing what they shouldn't."
        },
        {
          "fact": "Side effects shouldn't slow a request.",
          "meant": "An outbox and a worker handle them outside the request."
        }
      ],
      "evidence": [
        {
          "label": "Database roles",
          "before": "",
          "after": "3, enforced by Postgres"
        },
        {
          "label": "Rows returned without a user scope",
          "before": "",
          "after": "0"
        }
      ],
      "verdict": "A working skeleton: sign in, make a card, review it, watch the interval move and the outbox drain.",
      "lesson": "A mocked database client proves nothing about row-level security. Those tests run against real Postgres.",
      "exhibits": []
    },
    {
      "slug": "fedlearn",
      "title": "fedLearn",
      "summary": "Federated learning for smart-home anomaly detection, with a reputation system that spots and removes poisoned clients.",
      "year": 2026,
      "status": "Prototype",
      "genres": [
        "AI",
        "Data"
      ],
      "stack": [
        "Python",
        "FastAPI",
        "PyTorch",
        "Streamlit",
        "Plotly"
      ],
      "repo": "https://github.com/AbrahamLinksus/fedLearn",
      "live": "",
      "colour": "#1f1612",
      "accent": "#f8bfc6",
      "story": "Federated learning trains a shared model without collecting anyone's raw data. Each device trains locally and sends only its updates. The catch: a compromised device can send poisoned updates and quietly wreck the model. I built a simulation to explore how a server can learn whom to trust.",
      "clues": [
        {
          "fact": "Raw data never leaves the home.",
          "meant": "100 simulated devices each train an LSTM autoencoder locally and send only updates."
        },
        {
          "fact": "Any device could be compromised.",
          "meant": "The FastAPI aggregator tracks a reputation score for every client, every round."
        },
        {
          "fact": "One bad round shouldn't ban an honest device.",
          "meant": "Graduated responses: allowed, monitored, quarantined, removed."
        },
        {
          "fact": "You can't defend what you haven't attacked.",
          "meant": "Built-in poisoning, replay and flooding attacks, shown live on a Streamlit dashboard."
        }
      ],
      "evidence": [
        {
          "label": "Simulated devices",
          "before": "",
          "after": "100"
        },
        {
          "label": "Attack types",
          "before": "",
          "after": "3"
        }
      ],
      "verdict": "Solved for the simulation. Bad clients get caught and contained, and telemetry shows how fast and what each block protects.",
      "lesson": "In a distributed system, trust has to be earned and measured all the time, not assumed at the start.",
      "exhibits": [],
      "paper": "https://ieeexplore.ieee.org/document/11746638"
    }
  ],
  "chain": [
    {
      "project": "queuedup",
      "problem": "Practising DSA and CS concepts consistently.",
      "built": "QueuedUp, a spaced-repetition tracker for practising DSA and CS concepts."
    },
    {
      "project": "nextup",
      "problem": "Keeping up with practice meant keeping up with everything else.",
      "built": "NextUp, an assistant that pulls in my Notion and Gmail, sorts each item, and schedules tasks on its own."
    },
    {
      "project": "study-copilot",
      "problem": "I wanted something to study with.",
      "built": "Study Copilot, a RAG-powered academic assistant."
    },
    {
      "project": "recall-prediction",
      "problem": "I wanted to know when I'd actually forget something.",
      "built": "Recall Prediction, a model of my own memory curve trained on Duolingo's spaced-repetition data."
    }
  ],
  "skillGroups": [
    {
      "title": "Languages",
      "colour": "#ff8a5c",
      "pun": "Fluent in several. Also fluent in error messages.",
      "skills": [
        {
          "name": "Python",
          "level": "Advanced"
        },
        {
          "name": "SQL",
          "level": "Advanced"
        },
        {
          "name": "JavaScript",
          "level": "Advanced"
        },
        {
          "name": "HTML / CSS",
          "level": "Advanced"
        },
        {
          "name": "TypeScript",
          "level": "Comfortable"
        },
        {
          "name": "C++",
          "level": "Learning"
        },
        {
          "name": "C",
          "level": "Learning"
        }
      ]
    },
    {
      "title": "Web & backend",
      "colour": "#8cc0ff",
      "pun": "From the button you click to the server that answers.",
      "skills": [
        {
          "name": "Next.js / React",
          "level": "Advanced"
        },
        {
          "name": "Node.js / Express",
          "level": "Advanced"
        },
        {
          "name": "Tailwind CSS",
          "level": "Advanced"
        },
        {
          "name": "REST APIs",
          "level": "Advanced"
        },
        {
          "name": "FastAPI",
          "level": "Comfortable"
        },
        {
          "name": "Prisma",
          "level": "Comfortable"
        },
        {
          "name": "Redis / BullMQ",
          "level": "Comfortable"
        },
        {
          "name": "Django",
          "level": "Learning"
        }
      ]
    },
    {
      "title": "AI & machine learning",
      "colour": "#8fe3c0",
      "pun": "Models, measured honestly.",
      "skills": [
        {
          "name": "LLMs & local models (Ollama)",
          "level": "Advanced"
        },
        {
          "name": "RAG / retrieval",
          "level": "Advanced"
        },
        {
          "name": "AI agents",
          "level": "Advanced"
        },
        {
          "name": "OpenAI API",
          "level": "Advanced"
        },
        {
          "name": "Model evaluation & statistics",
          "level": "Advanced"
        },
        {
          "name": "Feature engineering & calibration",
          "level": "Advanced"
        },
        {
          "name": "scikit-learn",
          "level": "Advanced"
        },
        {
          "name": "XGBoost",
          "level": "Advanced"
        },
        {
          "name": "LangChain / LangGraph",
          "level": "Comfortable"
        },
        {
          "name": "Federated learning",
          "level": "Comfortable"
        },
        {
          "name": "PyTorch",
          "level": "Learning"
        },
        {
          "name": "TensorFlow",
          "level": "Learning"
        }
      ]
    },
    {
      "title": "Data & databases",
      "colour": "#ffd23f",
      "pun": "Where the data lives, and how it gets around.",
      "skills": [
        {
          "name": "PostgreSQL",
          "level": "Advanced"
        },
        {
          "name": "MySQL",
          "level": "Advanced"
        },
        {
          "name": "MongoDB",
          "level": "Advanced"
        },
        {
          "name": "Vector databases (Chroma, pgvector)",
          "level": "Advanced"
        },
        {
          "name": "Database design (ER, normalization, indexing)",
          "level": "Advanced"
        },
        {
          "name": "pandas / NumPy",
          "level": "Advanced"
        },
        {
          "name": "Elasticsearch",
          "level": "Comfortable"
        },
        {
          "name": "PySpark",
          "level": "Comfortable"
        }
      ]
    },
    {
      "title": "Engineering & DevOps",
      "colour": "#f8a8c0",
      "pun": "The parts nobody sees until they break.",
      "skills": [
        {
          "name": "Software architecture",
          "level": "Advanced"
        },
        {
          "name": "Design patterns / SOLID",
          "level": "Advanced"
        },
        {
          "name": "Git / GitHub",
          "level": "Advanced"
        },
        {
          "name": "Linux",
          "level": "Advanced"
        },
        {
          "name": "Distributed systems",
          "level": "Comfortable"
        },
        {
          "name": "Testing & TDD",
          "level": "Comfortable"
        },
        {
          "name": "Security",
          "level": "Comfortable"
        },
        {
          "name": "CI/CD (GitHub Actions)",
          "level": "Comfortable"
        },
        {
          "name": "Docker",
          "level": "Learning"
        },
        {
          "name": "AWS",
          "level": "Learning"
        },
        {
          "name": "GCP (incl. Pub/Sub)",
          "level": "Learning"
        }
      ]
    },
    {
      "title": "CS fundamentals",
      "colour": "#c3b0f0",
      "pun": "Below the abstractions, where the real fun is.",
      "skills": [
        {
          "name": "Data structures & algorithms",
          "level": "Advanced"
        },
        {
          "name": "Operating systems",
          "level": "Advanced"
        },
        {
          "name": "Computer networks",
          "level": "Advanced"
        },
        {
          "name": "Computer architecture",
          "level": "Advanced"
        },
        {
          "name": "Compilers & code optimization",
          "level": "Advanced"
        }
      ]
    }
  ],
  "experience": [
    {
      "when": "Nov 2026",
      "role": "Chandra PSF",
      "place": "Freelance · Chandra Honda",
      "text": "A post-service feedback system for a two-wheeler dealership, from the WhatsApp link to the admin dashboard.",
      "url": "https://github.com/AbrahamLinksus/chandra-psf",
      "urlLabel": "Code on GitHub",
      "project": "chandra-psf"
    },
    {
      "when": "2026",
      "role": "Published paper",
      "place": "IEEE Xplore · ICOSICS 2026, Bengaluru",
      "text": "Adaptive Byzantine-Resilient Federated Learning Framework for Smart Home IoT Anomaly Detection. Co-authored with PonSaravanan B and Deeba K.",
      "url": "https://ieeexplore.ieee.org/document/11746638",
      "urlLabel": "Read on IEEE Xplore",
      "project": "fedlearn"
    },
    {
      "when": "Dec 2024",
      "role": "Internship",
      "place": "Drylogic Solutions",
      "text": "Built an email campaign scheduler in Python."
    }
  ],
  "certifications": [
    {
      "name": "IBM Generative AI Engineering Professional Certificate",
      "issuer": "Coursera"
    },
    {
      "name": "Web Development and React (3 courses)",
      "issuer": "Coursera"
    },
    {
      "name": "Programming in C++",
      "issuer": "Coursera"
    },
    {
      "name": "Tools of the Trade: Linux and SQL",
      "issuer": "Coursera"
    },
    {
      "name": "Intro to SQL",
      "issuer": "Coursera"
    },
    {
      "name": "Getting Started with Git and GitHub",
      "issuer": "Coursera"
    },
    {
      "name": "Compiler Design for Today’s World (workshop)",
      "issuer": "ACM"
    },
    {
      "name": "GitHub Copilot",
      "issuer": "Microsoft"
    },
    {
      "name": "Programming in Java",
      "issuer": "NPTEL"
    },
    {
      "name": "Machine Learning",
      "issuer": "NPTEL"
    }
  ],
  "activities": [
    {
      "kind": "Music",
      "photo": "images/off-music.webp",
      "colour": "#4a9bff",
      "title": "Loud and on repeat",
      "line": "Full albums, no skips. The right record makes a long build session feel short.",
      "more": [
        "images/off-music-band.webp"
      ]
    },
    {
      "kind": "Riding",
      "photo": "images/off-riding.webp",
      "colour": "#ff5a1f",
      "title": "Where it goes quiet",
      "line": "Bad day or busy mind, a ride sorts it. It's my go-to place to breathe and start over.",
      "more": [
        "images/off-riding-vstrom.webp"
      ]
    },
    {
      "kind": "Drums",
      "photo": "images/off-drums-purple-2.webp",
      "colour": "#f8bfc6",
      "title": "Thirteen years in",
      "line": "Thirteen years of drumming, from practice rooms to open stages, and it still excites me.",
      "more": [
        "images/off-drums-stage.webp"
      ]
    },
    {
      "kind": "Badminton",
      "photo": "images/off-badminton.webp",
      "colour": "#4fd39a",
      "title": "My second serve",
      "line": "Badminton is my second hobby: quick feet, close matches and always one more game."
    }
  ],
  "contactLine": "Write to me about a role, a project, or a good prog album.",
  "formEndpoint": "https://formspree.io/f/xqppodgz",
  "socials": [
    {
      "label": "GitHub",
      "url": "https://github.com/AbrahamLinksus"
    },
    {
      "label": "LinkedIn",
      "url": "https://www.linkedin.com/in/jake-roberts05/"
    }
  ]
};

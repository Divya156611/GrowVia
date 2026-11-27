import os
import json
from typing import Dict, Any, List

PYTHON_DATA_ANALYSIS_PRESET = [
    {
        "id": 1,
        "title": "Python Fundamentals & Dev Environment",
        "topics": ["Python syntax & indentation", "Variables, type casting & string formatting", "Conditionals & logical operators", "Virtual environments & pip package management"],
        "estimated_duration": "4 hours",
        "milestone": "Write an automated command-line data intake script",
        "practice_task": "Build a CLI expense-tracker that computes averages and categorizes spend",
        "recommended_resource": "Python Docs Tutorial & Real Python: Python 3 Basics",
        "completed": True
    },
    {
        "id": 2,
        "title": "Data Types & Native Structures",
        "topics": ["Lists, tuples, sets & dictionaries", "List & dict comprehensions", "Slicing, sorting & shallow vs deep copies", "Time complexity of Python collections"],
        "estimated_duration": "5 hours",
        "milestone": "Implement memory-efficient lookup pipelines with sets and dicts",
        "practice_task": "Process 10,000 raw student log entries into a clean aggregated dictionary",
        "recommended_resource": "Corey Schafer: Python Dictionaries and Data Structures Mastery",
        "completed": True
    },
    {
        "id": 3,
        "title": "Functions, Lambdas & Modular Code",
        "topics": ["*args and **kwargs", "First-class functions & lambda expressions", "Decorators & generators (yield)", "Writing docstrings & type hinting with mypy"],
        "estimated_duration": "5 hours",
        "milestone": "Write reusable ETL utility functions with error handling and logging",
        "practice_task": "Create a modular pipeline decorator that logs execution time and memory footprint",
        "recommended_resource": "Fluent Python: Chapters 5 & 7 (Callables & Decorators)",
        "completed": False
    },
    {
        "id": 4,
        "title": "NumPy & Vectorized Computing",
        "topics": ["ndarray dimensions & shapes", "Broadcasting rules & memory alignment", "Boolean indexing & filtering", "Vectorized math and matrix linear algebra"],
        "estimated_duration": "6 hours",
        "milestone": "Replace slow nested Python loops with 50x faster vectorized NumPy operations",
        "practice_task": "Compute moving averages and normalize a 2D matrix of sensor readings using NumPy broadcasting",
        "recommended_resource": "NumPy Official User Guide & Visual Introduction to NumPy",
        "completed": False
    },
    {
        "id": 5,
        "title": "Pandas Foundations: Series & DataFrames",
        "topics": ["Loading CSV, JSON, Parquet and Excel", "Index manipulation (.loc vs .iloc)", "Aggregations with .groupby() and .agg()", "Reshaping with pivot_table and melt"],
        "estimated_duration": "8 hours",
        "milestone": "Perform multi-dimensional slice-and-dice cohort analyses",
        "practice_task": "Analyze a multi-year global university dataset to compute retention rates across majors",
        "recommended_resource": "Wes McKinney: Python for Data Analysis (3rd Edition)",
        "completed": False
    },
    {
        "id": 6,
        "title": "Data Cleaning & Preparation",
        "topics": ["Handling missing values (.fillna, .dropna, interpolation)", "Outlier detection (IQR & Z-score)", "String parsing with regex (.str accessor)", "Datetime parsing, resampling & timezone conversion"],
        "estimated_duration": "6 hours",
        "milestone": "Clean messy real-world survey and transaction data into analysis-ready formats",
        "practice_task": "Take a Kaggle e-commerce log with corrupted dates and null values and produce a clean CSV",
        "recommended_resource": "DataCamp: Data Cleaning Techniques with Python",
        "completed": False
    },
    {
        "id": 7,
        "title": "Data Visualization & Storytelling",
        "topics": ["Matplotlib figure and axes hierarchy", "Seaborn relational & categorical plots", "Custom color palettes & publication styling", "Interactive charts with Plotly Express"],
        "estimated_duration": "6 hours",
        "milestone": "Create an executive dashboard chart deck communicating key business metrics",
        "practice_task": "Design a 4-panel dashboard visualizing user growth, churn rates, and geographic distribution",
        "recommended_resource": "Storytelling with Data by Cole Nussbaumer Knaflic",
        "completed": False
    },
    {
        "id": 8,
        "title": "SQL Integration & Database Querying",
        "topics": ["Connecting via SQLAlchemy & sqlite3", "Executing SELECT, JOIN, GROUP BY directly into Pandas", "Bulk uploading DataFrames with .to_sql()", "Indexing and optimizing query latency"],
        "estimated_duration": "5 hours",
        "milestone": "Integrate relational databases seamlessly into Python data pipelines",
        "practice_task": "Query a multi-table SQLite university schema and analyze student performance trends",
        "recommended_resource": "SQLAlchemy 2.0 Unified Tutorial & Mode Analytics SQL School",
        "completed": False
    },
    {
        "id": 9,
        "title": "Real-World End-to-End Capstone Project",
        "topics": ["Problem scoping & hypothesis testing", "Data ingestion & cleaning pipeline", "Exploratory Data Analysis (EDA)", "Interactive Streamlit/FastAPI reporting app", "Documenting in GitHub & portfolio presentation"],
        "estimated_duration": "10 hours",
        "milestone": "Ship a production-grade portfolio project with clean code, README, and reproducible notebook",
        "practice_task": "Build an end-to-end Student Placement & Skill Salary Predictor with interactive visualizations",
        "recommended_resource": "GrowVia Capstone Showcase Guidelines & GitHub Open Source Templates",
        "completed": False
    }
]

GENERIC_ROADMAP_TEMPLATES = {
    "web development": [
        {"title": "HTML5, Semantic Markup & Modern CSS", "topics": ["Flexbox & CSS Grid", "Responsive Design", "Accessibility (a11y)", "Tailwind CSS"], "estimated_duration": "6 hours", "milestone": "Build responsive neo-bento landing page", "practice_task": "Code a mobile-first responsive portfolio with modern animations", "recommended_resource": "MDN Web Docs & Tailwind CSS Documentation"},
        {"title": "JavaScript (ES6+) Core Fundamentals", "topics": ["Closures & Scope", "Promises & Async/Await", "DOM Manipulation", "Event Loop & Fetch API"], "estimated_duration": "8 hours", "milestone": "Create an interactive client-side app consuming public REST APIs", "practice_task": "Build a real-time weather & productivity dashboard in pure JS", "recommended_resource": "javascript.info"},
        {"title": "React.js & Component Architecture", "topics": ["JSX & Component lifecycle", "useState, useEffect, useMemo, useCallback", "Custom Hooks", "State management with Zustand"], "estimated_duration": "10 hours", "milestone": "Build modular interactive component library", "practice_task": "Develop an interactive task kanban board with drag-and-drop", "recommended_resource": "react.dev Official Docs"},
        {"title": "Next.js App Router & Server Components", "topics": ["Server vs Client Components", "Route Handlers & Server Actions", "Dynamic Routing", "Data fetching & caching"], "estimated_duration": "8 hours", "milestone": "Deploy a production-ready full-stack Next.js web application", "practice_task": "Implement a full markdown blog with search and dynamic tags", "recommended_resource": "Next.js Learn Course"},
        {"title": "Backend API Integration & Authentication", "topics": ["REST & WebSocket protocols", "JWT & OAuth2 authentication", "Database ORM with Prisma/SQLAlchemy", "Security headers & CORS"], "estimated_duration": "8 hours", "milestone": "Connect frontend to authenticated FastAPI or Node backend", "practice_task": "Build user auth with profile dashboard and session tokens", "recommended_resource": "FastAPI & NextAuth Documentation"},
        {"title": "Full-Stack Deployment & CI/CD", "topics": ["Vercel & Render deployments", "Environment secrets management", "Docker containerization basics", "Automated GitHub Actions"], "estimated_duration": "6 hours", "milestone": "Ship live web app on custom domain with zero-downtime CI/CD", "practice_task": "Deploy Next.js on Vercel with backend connected to managed PostgreSQL", "recommended_resource": "Vercel Deployment Best Practices"}
    ],
    "ui/ux": [
        {"title": "Design Thinking & User Research", "topics": ["User personas & journey maps", "Competitive analysis", "Information architecture", "Wireframing"], "estimated_duration": "5 hours", "milestone": "Conduct user interviews and design low-fidelity wireframes", "practice_task": "Create empathy map and wireframe for a peer tutoring app", "recommended_resource": "Nielsen Norman Group Articles"},
        {"title": "Figma Mastery & Component Systems", "topics": ["Auto Layout & Constraints", "Variants & Component properties", "Interactive Prototyping", "Design tokens (Colors, Typography, Spacing)"], "estimated_duration": "8 hours", "milestone": "Build an exhaustive Tactile Neo-Bento design system", "practice_task": "Create a reusable library of 20 buttons, cards, modals, and pills", "recommended_resource": "Figma YouTube Channel & Config talks"},
        {"title": "Micro-Interactions & Usability Testing", "topics": ["Smart Animate in Figma", "Heuristic evaluation", "Usability testing scripts", "Accessibility & WCAG AA contrast"], "estimated_duration": "6 hours", "milestone": "Conduct 3 recorded user tests on an interactive prototype", "practice_task": "Prototype a 2-step onboarding wizard with animated state transitions", "recommended_resource": "Refactoring UI by Adam Wathan & Steve Schoger"}
    ]
}

def generate_learning_roadmap(skill: str, current_level: str, target_level: str, hours_per_week: float, deadline: str, purpose: str) -> List[Dict[str, Any]]:
    """
    Generates a structured, editable multi-module roadmap.
    Uses Gemini API if available, otherwise returns tailored deterministic roadmaps.
    """
    skill_lower = skill.strip().lower()

    # Preset match
    if "python" in skill_lower and ("data" in skill_lower or "analys" in skill_lower or "pandas" in skill_lower or "default" in skill_lower):
        return [dict(m) for m in PYTHON_DATA_ANALYSIS_PRESET]

    # Check Gemini API if key is set
    api_key = os.getenv("GEMINI_API_KEY")
    if api_key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel("gemini-2.5-flash")
            
            prompt = f"""
Create a comprehensive, structured, production-quality learning roadmap for:
- Skill: {skill}
- Current Knowledge Level: {current_level}
- Target Level: {target_level}
- Available Hours/Week: {hours_per_week}
- Target Deadline: {deadline}
- Goal / Purpose: {purpose}

Generate between 6 and 9 progressive modules.
Output ONLY strict JSON matching this schema:
[
  {{
    "id": 1,
    "title": "Module Title",
    "topics": ["Topic 1", "Topic 2", "Topic 3", "Topic 4"],
    "estimated_duration": "X hours",
    "milestone": "Concrete hands-on milestone",
    "practice_task": "Actionable practice task",
    "recommended_resource": "High quality resource recommendation",
    "completed": false
  }}
]
"""
            response = model.generate_content(prompt)
            text_resp = response.text.strip()
            if "```json" in text_resp:
                text_resp = text_resp.split("```json")[1].split("```")[0].strip()
            elif "```" in text_resp:
                text_resp = text_resp.split("```")[1].split("```")[0].strip()
            
            modules = json.loads(text_resp)
            if isinstance(modules, list) and len(modules) >= 3:
                # Ensure each item has required keys
                for idx, mod in enumerate(modules):
                    mod["id"] = idx + 1
                    mod.setdefault("completed", False)
                return modules
        except Exception:
            pass # Fallback below

    # Deterministic fallback logic
    for key, template in GENERIC_ROADMAP_TEMPLATES.items():
        if key in skill_lower or any(word in skill_lower for word in key.split()):
            result = []
            for idx, item in enumerate(template):
                result.append({
                    "id": idx + 1,
                    "title": item["title"],
                    "topics": item["topics"],
                    "estimated_duration": item["estimated_duration"],
                    "milestone": item["milestone"],
                    "practice_task": item["practice_task"],
                    "recommended_resource": item["recommended_resource"],
                    "completed": idx == 0 # First module marked done for good feel
                })
            return result

    # Dynamic fallback generation for any other skill
    capitalized_skill = skill.title()
    return [
        {
            "id": 1,
            "title": f"{capitalized_skill} Core Foundations & Principles",
            "topics": [f"Introduction to {capitalized_skill}", "Core terminology & architecture", "Setting up modern tooling & workflow", "Fundamental concepts and mental models"],
            "estimated_duration": f"{max(3, int(hours_per_week))} hours",
            "milestone": f"Configure environment and build first basic {capitalized_skill} prototype",
            "practice_task": f"Complete a guided setup exercise implementing the 3 core patterns of {capitalized_skill}",
            "recommended_resource": f"Official {capitalized_skill} Documentation and community getting-started guides",
            "completed": True
        },
        {
            "id": 2,
            "title": f"Intermediate {capitalized_skill} Techniques",
            "topics": ["Key workflows and idioms", "Data structures and state patterns", "Handling edge cases & error boundaries", "Performance best practices"],
            "estimated_duration": f"{max(4, int(hours_per_week * 1.2))} hours",
            "milestone": f"Ship a functional utility application in {capitalized_skill}",
            "practice_task": f"Refactor initial prototype into clean, modular, tested components",
            "recommended_resource": f"Best Practice guides & GitHub community reference repositories",
            "completed": False
        },
        {
            "id": 3,
            "title": f"Real-World Problem Solving & Frameworks",
            "topics": ["Common architectural patterns", "Integrating third-party libraries & APIs", "Debugging tools and profiling", "Security & reliability checklists"],
            "estimated_duration": f"{max(5, int(hours_per_week * 1.5))} hours",
            "milestone": f"Deliver an end-to-end solution solving a student or industry problem",
            "practice_task": f"Build a practical micro-project addressing {purpose or 'real-world workflow efficiency'}",
            "recommended_resource": f"Case studies and engineering blogs on {capitalized_skill}",
            "completed": False
        },
        {
            "id": 4,
            "title": f"Testing, Optimization & Industry Standards",
            "topics": ["Automated test suites & assertion libraries", "Code review standards & linting", "Benchmarking and latency minimization", "Continuous integration setup"],
            "estimated_duration": f"{max(4, int(hours_per_week))} hours",
            "milestone": f"Achieve >85% test coverage and optimal performance metrics",
            "practice_task": f"Write integration and unit test suite verifying all critical user journeys",
            "recommended_resource": f"Testing documentation and static analysis tooling manuals",
            "completed": False
        },
        {
            "id": 5,
            "title": f"Capstone Portfolio Project & Peer Review",
            "topics": ["Full lifecycle implementation", "Technical documentation & README crafting", "Interactive demonstration deployment", "Peer feedback & iterative polishing"],
            "estimated_duration": f"{max(6, int(hours_per_week * 2))} hours",
            "milestone": f"Publish complete {target_level} capstone ready for peer review on GrowVia",
            "practice_task": f"Present live capstone project in a GrowVia peer session and document reflections",
            "recommended_resource": f"GrowVia Peer Mentorship Hub and Capstone Review rubrics",
            "completed": False
        }
    ]

def generate_post_session_assistant(title: str, skill_name: str, session_notes: str, duration_minutes: int) -> Dict[str, Any]:
    """
    Generates:
    1. Summary & Topics Covered
    2. Revision Questions & Quiz (with answer keys and explanations)
    3. Homework & Next Recommended Topic
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if api_key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel("gemini-2.5-flash")
            
            prompt = f"""
You are GrowVia's Post-Session AI Mentor Assistant.
A student peer learning session just concluded:
- Title: {title}
- Skill: {skill_name}
- Duration: {duration_minutes} minutes
- Session Notes / Code / Chat:
\"\"\"{session_notes}\"\"\"

Generate a rich, structured output formatted as strict JSON:
{{
  "summary": "Clear, markdown-formatted 3-4 paragraph summary of concepts mastered, key takeaways, and breakthroughs during the session.",
  "topics_covered": ["Topic 1", "Topic 2", "Topic 3", "Topic 4"],
  "quiz": [
    {{
      "id": 1,
      "question": "Question text testing practical understanding",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Option A",
      "explanation": "Why this answer is correct based on the session concepts"
    }},
    {{
      "id": 2,
      "question": "Question text testing practical understanding",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Option B",
      "explanation": "Why this answer is correct based on the session concepts"
    }},
    {{
      "id": 3,
      "question": "Question text testing practical understanding",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Option C",
      "explanation": "Why this answer is correct based on the session concepts"
    }}
  ],
  "homework": "Actionable, hands-on 45-minute coding/implementation challenge to solidify today's learning before the next peer exchange.",
  "next_recommended_topic": "The exact next logical module or concept to study."
}}
"""
            response = model.generate_content(prompt)
            text_resp = response.text.strip()
            if "```json" in text_resp:
                text_resp = text_resp.split("```json")[1].split("```")[0].strip()
            elif "```" in text_resp:
                text_resp = text_resp.split("```")[1].split("```")[0].strip()
            
            data = json.loads(text_resp)
            if "summary" in data and "quiz" in data:
                return data
        except Exception:
            pass # Fallback below

    # Deterministic high-yield fallback
    return {
        "summary": f"""### ⚡ Session Debrief: {title}
During this intensive {duration_minutes}-minute collaborative exchange in **{skill_name}**, the peer mentor and learner walked through core conceptual mental models, broke down syntax nuances, and built live runnable examples together.

#### Key Highlights & Breakdowns:
- **Architectural Flow:** Explored how data moves through components and pipelines with minimal overhead.
- **Hands-on Pair Programming:** Wrote and tested modular functions live in the GrowVia code editor, addressing edge cases and performance bottlenecks.
- **Takeaway:** Successfully established high-confidence foundations ready for standalone project implementation.
""",
        "topics_covered": [
            f"{skill_name} syntax and idiomatic design patterns",
            "Debugging runtime exceptions and logic errors",
            "Performance optimization and memory considerations",
            "Preparing code for real-world production deployment"
        ],
        "quiz": [
            {
                "id": 1,
                "question": f"When implementing clean modular patterns in {skill_name}, what is the primary advantage of keeping functions pure and decoupled?",
                "options": [
                    "Guaranteed faster execution time under all hardware conditions",
                    "Predictable state transitions, isolated side-effects, and simple unit testability",
                    "Eliminating the need to declare data types or variables",
                    "Automatic compilation to binary machine code without an interpreter"
                ],
                "answer": "Predictable state transitions, isolated side-effects, and simple unit testability",
                "explanation": "Pure, decoupled functions produce the same output for identical inputs with zero external side effects, making code vastly easier to reason about, test, and maintain in production."
            },
            {
                "id": 2,
                "question": f"Which approach best prevents memory leaks and unbounded growth during long-running {skill_name} routines?",
                "options": [
                    "Relying on infinite retry loops",
                    "Using generators / iterators and releasing unneeded object references",
                    "Storing all intermediate states in global static arrays",
                    "Disabling runtime garbage collection"
                ],
                "answer": "Using generators / iterators and releasing unneeded object references",
                "explanation": "Iterators and generators yield elements lazily one at a time, consuming constant O(1) memory footprint instead of holding entire payloads in RAM."
            },
            {
                "id": 3,
                "question": "What is the recommended protocol when a peer mentor flags an unexpected edge case in your implementation?",
                "options": [
                    "Ignore it if the happy path passes tests",
                    "Write an explicit unit test reproducing the edge case before patching the logic",
                    "Hardcode a bypass statement without understanding the root cause",
                    "Rewrite the entire application from scratch"
                ],
                "answer": "Write an explicit unit test reproducing the edge case before patching the logic",
                "explanation": "Reproducing bugs and edge cases with regression tests ensures you fix the underlying cause and prevents future regressions as code evolves."
            }
        ],
        "homework": f"Complete a 45-minute practice exercise: Take the code snippet authored during today's session, add docstrings/comments explaining each step, and extend it with validation for null or malformed inputs.",
        "next_recommended_topic": f"Advanced {skill_name} Pipelines & Integration Testing"
    }

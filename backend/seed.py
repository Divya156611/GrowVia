from database import engine, SessionLocal, Base
import models

def seed_database():
    """
    Initializes clean database schema with zero fake user accounts.
    Only seeds the 8 official, static campus community circles.
    """
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # If communities already exist, don't duplicate
    if db.query(models.Community).first():
        db.close()
        return

    print("Seeding clean GrowVia official community circles (0 dummy users)...")

    # 8 Official Skill-Based Community Circles
    communities_data = [
        {
            "name": "Python Beginners",
            "slug": "python-beginners",
            "description": "Zero to confident Pythonista. Get help on syntax, virtualenvs, logic errors, and practical automation scripts.",
            "category": "Web & DSA",
            "icon": "🐍",
            "banner_color": "from-emerald-400 to-teal-600",
            "weekly_challenge": "Build a command-line script that analyzes a .txt log and prints top 5 words."
        },
        {
            "name": "Data Analytics & Insights",
            "slug": "data-analytics",
            "description": "Master Pandas, SQL queries, cohort analyses, and visual storytelling with Matplotlib & Tableau.",
            "category": "Data & AI",
            "icon": "📊",
            "banner_color": "from-blue-500 to-indigo-600",
            "weekly_challenge": "Clean the Kaggle Campus Placement Dataset and identify the top 3 hiring drivers."
        },
        {
            "name": "Modern Web Development",
            "slug": "web-development",
            "description": "Next.js App Router, Tailwind CSS, TypeScript, and production REST/WebSocket backends.",
            "category": "Web & DSA",
            "icon": "🌐",
            "banner_color": "from-cyan-500 to-blue-600",
            "weekly_challenge": "Ship a tactile neo-bento landing page component with responsive CSS Grid."
        },
        {
            "name": "UI/UX & Product Design",
            "slug": "ui-ux-design",
            "description": "Design systems, auto-layout wizardry, interactive Figma prototyping, and user testing critique.",
            "category": "UI/UX & Photo",
            "icon": "🎨",
            "banner_color": "from-violet-500 to-purple-600",
            "weekly_challenge": "Create a 3-state interactive toggle button component with spring micro-interactions."
        },
        {
            "name": "Photography & Visual Media",
            "slug": "photography-media",
            "description": "Composition, Lightroom color grading, camera settings, and video editing for YouTube/Shorts.",
            "category": "UI/UX & Photo",
            "icon": "📷",
            "banner_color": "from-amber-500 to-orange-600",
            "weekly_challenge": "Submit a dramatic high-contrast street portrait utilizing golden hour rim lighting."
        },
        {
            "name": "Public Speaking & Pitches",
            "slug": "public-speaking",
            "description": "Elevator pitches, hackathon presentations, debate techniques, and overcoming stage fright.",
            "category": "Speaking & Marketing",
            "icon": "🎙️",
            "banner_color": "from-rose-500 to-pink-600",
            "weekly_challenge": "Record a 60-second video elevator pitch for your favourite startup idea."
        },
        {
            "name": "Digital Marketing & Growth",
            "slug": "digital-marketing",
            "description": "SEO, newsletter growth loops, social media hooks, conversion rate optimization, and viral loops.",
            "category": "Speaking & Marketing",
            "icon": "📈",
            "banner_color": "from-lime-500 to-emerald-600",
            "weekly_challenge": "Draft a 5-tweet viral educational thread breaking down a tech breakthrough."
        },
        {
            "name": "Competitive Programming & DSA",
            "slug": "competitive-programming",
            "description": "LeetCode Mediums & Hards, graphs, dynamic programming, monotonic stacks, and contest strategy.",
            "category": "Web & DSA",
            "icon": "⚡",
            "banner_color": "from-yellow-400 to-amber-600",
            "weekly_challenge": "Solve the 'Course Schedule II' topological sort challenge in O(V + E) time."
        }
    ]

    for c in communities_data:
        comm = models.Community(
            name=c["name"],
            slug=c["slug"],
            description=c["description"],
            category=c["category"],
            member_count=0,
            icon=c["icon"],
            banner_color=c["banner_color"],
            weekly_challenge=c["weekly_challenge"],
            challenge_deadline="Sunday at 11:59 PM EST"
        )
        db.add(comm)

    db.commit()
    db.close()
    print("GrowVia database ready with clean schema and ZERO dummy users. Real registration required.")

if __name__ == "__main__":
    seed_database()

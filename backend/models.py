from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, Float, DateTime, ForeignKey
)
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    avatar_url = Column(String(500), default="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150")
    bio = Column(Text, default="Passionate student eager to learn and share skills!")
    college_name = Column(String(255), default="National Tech University")
    major = Column(String(255), default="Computer Science & Data")

    # Trust & Verification
    is_email_verified = Column(Boolean, default=False)
    verification_code = Column(String(10), default="849201")
    is_id_verified = Column(Boolean, default=False)
    student_id_card_url = Column(String(500), nullable=True)

    # Sparks, XP, Level & Reliability
    sparks_balance = Column(Integer, default=2)
    xp = Column(Integer, default=150)
    level = Column(Integer, default=1)
    reliability_score = Column(Float, default=98.0)
    strike_count = Column(Integer, default=0)
    is_blocked = Column(Boolean, default=False)
    learning_streak = Column(Integer, default=3)
    teaching_streak = Column(Integer, default=1)

    # Onboarding & Preferences
    onboarded = Column(Boolean, default=False)
    preferred_learning_style = Column(String(100), default="Hands-on Live Coding")
    hours_per_week = Column(Float, default=5.0)
    session_timings = Column(String(100), default="Evenings")
    location_preference = Column(String(50), default="Online")
    learning_goal = Column(String(500), default="Build end-to-end projects and prepare for internships")
    current_knowledge_level = Column(String(50), default="Beginner")
    target_level = Column(String(50), default="Project Ready")

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    skills = relationship("Skill", back_populates="user", cascade="all, delete-orphan")
    roadmaps = relationship("Roadmap", back_populates="user", cascade="all, delete-orphan")
    notes = relationship("StudyNote", back_populates="user", cascade="all, delete-orphan")
    badges = relationship("Badge", back_populates="user", cascade="all, delete-orphan")
    certificates = relationship("Certificate", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    preference = relationship("NotificationPreference", back_populates="user", uselist=False, cascade="all, delete-orphan")

class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    skill_type = Column(String(20), nullable=False) # "learn" or "teach"
    proficiency = Column(String(50), default="Beginner") # "Beginner", "Intermediate", "Advanced", "Expert Mentor"

    user = relationship("User", back_populates="skills")

class Session(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)
    mentor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    learner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    skill_name = Column(String(100), nullable=False)
    scheduled_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String(50), default="scheduled") # "scheduled", "active", "completed", "cancelled"
    duration_minutes = Column(Integer, default=20)
    spark_awarded = Column(Boolean, default=False)
    meeting_link = Column(String(255), default="growvia-live-room")
    agenda = Column(Text, default="1. Concept review\n2. Live hands-on implementation\n3. Q&A and post-session plan")
    task_list = Column(Text, default='[{"id":1,"text":"Walk through core concepts","done":false},{"id":2,"text":"Pair-programming practice task","done":false},{"id":3,"text":"Generate AI summary & quiz","done":false}]')
    shared_notes = Column(Text, default="# GrowVia Collaborative Notes\n- Documenting key insights and live takeaways.\n- Review algorithms, syntax, and tips.")
    whiteboard_data = Column(Text, default="[]")
    code_data = Column(Text, default='# Welcome to GrowVia Live Collaborative Code Editor!\ndef solve():\n    print("Hello from GrowVia Peer Session ⚡")\n\nsolve()\n')
    code_language = Column(String(50), default="python")
    rating = Column(Float, nullable=True)
    review = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Community(Base):
    __tablename__ = "communities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    slug = Column(String(100), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False) # Data & AI, Web & DSA, UI/UX & Photo, Speaking & Marketing
    member_count = Column(Integer, default=1)
    icon = Column(String(10), default="⚡")
    banner_color = Column(String(50), default="from-violet-500 to-indigo-600")
    weekly_challenge = Column(Text, default="Build and share a clean utility project this week!")
    challenge_deadline = Column(String(100), default="Sunday, 11:59 PM")

    posts = relationship("CommunityPost", back_populates="community", cascade="all, delete-orphan")
    polls = relationship("CommunityPoll", back_populates="community", cascade="all, delete-orphan")
    group_sessions = relationship("GroupSessionReservation", back_populates="community", cascade="all, delete-orphan")

class CommunityMember(Base):
    __tablename__ = "community_members"

    id = Column(Integer, primary_key=True, index=True)
    community_id = Column(Integer, ForeignKey("communities.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    role = Column(String(50), default="member") # "member", "moderator", "admin"
    joined_at = Column(DateTime, default=datetime.utcnow)

class CommunityPost(Base):
    __tablename__ = "community_posts"

    id = Column(Integer, primary_key=True, index=True)
    community_id = Column(Integer, ForeignKey("communities.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    post_type = Column(String(50), default="Discussion") # "Resource", "Question", "Discussion"
    upvotes = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    community = relationship("Community", back_populates="posts")
    comments = relationship("PostComment", back_populates="post", cascade="all, delete-orphan")

class PostComment(Base):
    __tablename__ = "post_comments"

    id = Column(Integer, primary_key=True, index=True)
    post_id = Column(Integer, ForeignKey("community_posts.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    user_name = Column(String(255), default="Peer Learner")
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    post = relationship("CommunityPost", back_populates="comments")

class CommunityPoll(Base):
    __tablename__ = "community_polls"

    id = Column(Integer, primary_key=True, index=True)
    community_id = Column(Integer, ForeignKey("communities.id"), nullable=False)
    question = Column(String(255), nullable=False)
    options_json = Column(Text, nullable=False) # JSON array of {id, text, votes}
    votes_json = Column(Text, default="{}") # JSON map of user_id -> option_id
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    community = relationship("Community", back_populates="polls")

class GroupSessionReservation(Base):
    __tablename__ = "group_session_reservations"

    id = Column(Integer, primary_key=True, index=True)
    community_id = Column(Integer, ForeignKey("communities.id"), nullable=False)
    host_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    host_name = Column(String(255), default="Community Mentor")
    title = Column(String(255), nullable=False)
    scheduled_at = Column(String(100), default="Tomorrow at 6:00 PM EST")
    max_attendees = Column(Integer, default=20)
    current_attendees = Column(Integer, default=6)
    meeting_link = Column(String(255), default="growvia-circle-live")

    community = relationship("Community", back_populates="group_sessions")

class Roadmap(Base):
    __tablename__ = "roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    skill_name = Column(String(100), nullable=False)
    current_level = Column(String(50), default="Beginner")
    target_level = Column(String(50), default="Project Ready")
    hours_per_week = Column(Float, default=5.0)
    deadline = Column(String(100), default="6 Weeks")
    purpose = Column(String(500), default="Career transition & project portfolio")
    modules_json = Column(Text, nullable=False) # JSON list of modules
    completion_percentage = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="roadmaps")

class StudyNote(Base):
    __tablename__ = "study_notes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    session_id = Column(Integer, nullable=True)
    title = Column(String(255), nullable=False)
    topics_covered = Column(Text, default="")
    summary = Column(Text, default="")
    quiz_json = Column(Text, default="[]") # JSON array of {question, options, answer, explanation}
    homework = Column(Text, default="")
    is_public = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notes")

class Badge(Base):
    __tablename__ = "badges"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    badge_key = Column(String(100), nullable=False)
    title = Column(String(100), nullable=False)
    description = Column(String(255), nullable=False)
    icon = Column(String(50), default="🏆")
    unlocked_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="badges")

class Certificate(Base):
    __tablename__ = "certificates"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    cert_code = Column(String(50), unique=True, index=True, nullable=False) # e.g. CERT-PY8924
    skill_name = Column(String(100), nullable=False)
    title = Column(String(255), nullable=False)
    issued_at = Column(DateTime, default=datetime.utcnow)
    grade_or_status = Column(String(50), default="Distinction (98%)")
    verification_url = Column(String(255), nullable=False)

    user = relationship("User", back_populates="certificates")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="system") # "session", "streak", "community", "strike", "system"
    is_read = Column(Boolean, default=False)
    link = Column(String(255), default="/dashboard")
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")

class NotificationPreference(Base):
    __tablename__ = "notification_preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    preferences_json = Column(Text, default="{}") # 12 toggleable alert preferences

    user = relationship("User", back_populates="preference")

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    recipient_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    content = Column(Text, nullable=False)
    is_flagged = Column(Boolean, default=False)
    strike_assigned = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    reporter_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    reported_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    reason = Column(String(100), nullable=False)
    details = Column(Text, default="")
    status = Column(String(50), default="pending")
    created_at = Column(DateTime, default=datetime.utcnow)

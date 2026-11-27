# ⚡ GrowVia — Campus Peer Skill Exchange & Micro-Mentorship Platform
# https://grow-via.vercel.app/

> **P2P Student Learning Powered by Tactile Neo-Bento Design, WebRTC Video, & Gemini AI**
> 
> GitHub Repository: [https://github.com/Divya156611/GrowVia.git](https://github.com/Divya156611/GrowVia.git)

GrowVia is a peer-to-peer university mentorship platform where students teach and learn from each other in focused 20-minute micro-sessions using a trust-based credit economy (**⚡ Sparks**).

---

## 🎨 Tactile Neo-Bento Design System

Built on a brutalist yet playful tactile aesthetic:
- **Background:** Warm Alabaster (`#FAF9F6`)
- **Card Surfaces:** Crisp White (`#FFFFFF`)
- **Borders:** Crisp `1.5px` and `2px` Charcoal (`#18181B`)
- **Hard Offset Shadows:** `4px 4px 0px #18181B` (tactile button press effects `active:translate-x-[2px] active:translate-y-[2px] active:shadow-none`)
- **Accent Colors:** Electric Lime (`#A3E635`), Soft Violet (`#8B5CF6`), Warm Amber (`#F59E0B`)
- **Typography:** `Plus Jakarta Sans` (headings), `Inter` (body), `JetBrains Mono` (badges, codes & metrics)

---

## 🚀 Key Modules & Features

1. **Strict Auth Gate & Account Verification**
   - Mandatory entry gate on root `/` (`/login` & `/signup`).
   - Bcrypt-hashed credentials & 7-day JWT session authentication.
   - 6-digit email OTP verification with dev auto-fill & backend console log.
   - 10-step student onboarding wizard with initial 2 ⚡ Sparks grant.

2. **Peer Discovery & 1-on-1 Session Booking**
   - Real user search with skill matching (learn vs. teach tags).
   - Direct-Swap indicator for mutually complementary skills.
   - 20-minute micro-mentorship booking modal with 1 Spark deduction and instant meeting room creation.
   - Zero seeded/fake users — clean production-ready state with friendly invite cards.

3. **Live WebRTC Learning Room (`/room/[sessionId]`)**
   - Real dynamic user names (`{currentUser.full_name} (You)` and peer's actual name).
   - Live hardware camera & microphone access via `navigator.mediaDevices.getUserMedia`.
   - Real-time WebRTC peer connection signaling (`webrtc_offer`, `webrtc_answer`, `ice_candidate`) over WebSocket.
   - Synchronized Code Editor with language selector, Whiteboard with HTML5 canvas drawing, and persistent Markdown Notes.
   - Post-session AI Assistant powered by Gemini: generates lesson recap, comprehension quiz, and practice homework.

4. **Safe Chat & Campus Trust & Safety**
   - Direct student messaging with real-time WebSocket delivery.
   - Automated 2-Strike moderation guardrail blocking toxic language, hate speech, and harassment.
   - Audit reporting system with automatic reliability score adjustments.

5. **AI Learning Path Generator (`/plan`)**
   - Multi-module structured curriculum generated via Gemini AI.
   - Interactive step completion checkmarks with instant +50 XP and progress bar calculation.
   - 1-click "Share Roadmap Progress" with public shareable links.

6. **Achievements, Verifiable Credentials & Leaderboard (`/achievements`)**
   - 8 unlockable trust & skill badges on the GrowVia ledger.
   - Cryptographically verifiable completion certificates with LinkedIn integration.
   - Real user campus podium leaderboard.

7. **Notification Center**
   - Flyout notification drawer tracking bookings, messages, and sparks transfers.
   - Mark single or all notifications as read.
   - 12 granular preference toggles.

---

## 🛠️ Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, Tailwind CSS, Lucide Icons
- **Backend:** FastAPI, Python 3.11, SQLAlchemy, WebSockets, Uvicorn
- **Database:** SQLite (local development) / PostgreSQL (production)
- **AI Engine:** Google Gemini (`gemini-2.5-flash`) via `google-generativeai`

---

## 📤 How to Upload / Push to GitHub

The project includes a comprehensive `.gitignore` that automatically excludes all sensitive environment files (`.env`, `.env.local`), database files (`*.db`), virtual environments (`venv/`), and build folders (`node_modules/`, `.next/`).

### Initial Git Push Commands
Run these commands in PowerShell from the project root:

```bash
cd growvia

# 1. Initialize Git repository
git init

# 2. Add all clean project files
git add .

# 3. Verify that .env and node_modules are ignored
git status

# 4. Commit changes
git commit -m "Initial commit: GrowVia ⚡ Campus Peer Skill Exchange Platform"

# 5. Set main branch
git branch -M main

# 6. Link to your GitHub repository
git remote add origin https://github.com/Divya156611/GrowVia.git

# 7. Push to GitHub
git push -u origin main
```

> **Note**: If your remote repository already has an initial `README` or license, pull before pushing:
> ```bash
> git pull origin main --rebase
> git push -u origin main
> ```

---

## 💻 Local Development Setup

### 1-Click Fast Startup
- On Windows: Double-click `start-dev.bat` (or run `.\start-dev.ps1` in PowerShell).

### Manual Setup

#### Backend Setup
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
python -m uvicorn main:app --port 8001 --reload
```
The FastAPI backend will start at `http://localhost:8001` (API docs at `/docs`).

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev -- -p 3001
```
The Next.js application will open at `http://localhost:3001`.

---

## 🌐 Production Deployment

### Frontend (Vercel)
1. Import repository on [Vercel](https://vercel.com).
2. Set root directory to `frontend`.
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com`
   - `NEXT_PUBLIC_WS_URL=wss://your-backend.onrender.com`
4. Click Deploy.

### Backend (Render)
1. Create a **Web Service** on [Render](https://render.com).
2. Set root directory to `backend`.
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables:
   - `JWT_SECRET`: Random 64-char string
   - `DEV_PASSWORD_BYPASS`: `false`
   - `ALLOWED_ORIGINS`: `https://your-frontend.vercel.app`
   - `GEMINI_API_KEY`: Your Google AI Gemini key

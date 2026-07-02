# CareerPilot AI - Quick Start Guide

## Prerequisites
- Node.js 16+ and npm
- (Optional) MongoDB if you want persistent storage
- (Optional) Ollama for enhanced LLM features

## Installation & Setup

### 1. Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

Create `server/.env` file:

```env
# Required
PORT=5000
CLIENT_URL=http://localhost:5173
JWT_SECRET=your-secret-key-here

# Optional - Leave blank for memory mode
MONGODB_URI=

# Optional - Ollama configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_CHAT_MODEL=llama3.1:8b
OLLAMA_EMBED_MODEL=nomic-embed-text

# Optional - Discovery
ENABLE_LIVE_DISCOVERY=true

# Optional - Seed demo data
SEED_SAMPLE_DATA=true
```

### 3. Start Services

**Terminal 1 - Server:**
```bash
cd server
npm run dev
```

Expected output:
```
Server running on port 5000
Database: memory mode (or "Connected to MongoDB")
Memory store seeded with demo data
```

**Terminal 2 - Client:**
```bash
cd client
npm run dev
```

Expected output:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

## First Use - Demo Mode

### Quick Test with Demo Account

1. Navigate to http://localhost:5173
2. Login with:
   - Email: `demo@careerpilot.ai`
   - Password: `Password@123`

3. The demo account comes pre-configured with:
   - Sample resume with skills: JavaScript, React, Node.js, MongoDB, Git
   - 5 curated internships
   - Pre-seeded preferences (roles: frontend, mern, ai product)

### Test the Full Pipeline

#### Step 1: Profile Agent
- Go to **Profile** page
- Upload a real PDF resume (or use the pre-existing demo profile)
- Verify skills are extracted and displayed as chips

#### Step 2: Discovery Agent
- Go to **Dashboard**
- Click **"Sync discovery"** button
- Verify internships appear in "Ranked Opportunities"
- Check **Workflow Graph** shows "2/8 stages active"

#### Step 3: Matching Agent
- Click **"Generate matches"** on Dashboard
- Wait 5-15 seconds for matching to complete
- Verify internships now show match scores (0-100)
- Check **Workflow Graph** shows "3/8 stages active"

#### Step 4: Skill-Gap Agent
- Go to **Internship Explorer**
- Click on any internship with a match score
- Scroll to **"Skill Gaps"** panel
- Verify missing skills are listed with priorities
- Check **Workflow Graph** shows "4/8 stages active"

#### Step 5: Preparation Agent
- On the Internship Details page, click **"Generate tailored resume"**
- Verify change summary appears (3 bullet points)
- Click **"View PDF"** to see the tailored resume
- Check **Workflow Graph** shows "5/8 stages active"

#### Step 6: Tracker Agent
- In Internship Explorer, click **"Apply"** on any internship
- Go to **Application Tracker** page
- Verify application appears with status "APPLIED"
- Check **Workflow Graph** shows "6/8 stages active"

#### Step 7: Feedback Agent
- Change application status from "APPLIED" to "INTERVIEW"
- Go to **Analytics** page
- Verify metrics are calculated (interview rate, offer rate, etc.)
- Check **Workflow Graph** shows "7/8 stages active"

#### Step 8: Notification Agent
- Check notification bell icon in header
- Verify notification: "Interview stage" message
- Check **Workflow Graph** shows "8/8 stages active" ✅

## Create Your Own Account

1. Click **"Register"** on login page
2. Enter your details:
   - Name: Your name
   - Email: your-email@example.com
   - Password: (8+ characters)
3. Upload your actual resume PDF
4. Follow Steps 2-8 above to test the full pipeline

## Features Overview

### Profile Agent
- **What it does:** Parses PDF resumes, extracts skills, projects, experience, education
- **How to use:** Upload PDF on Profile page
- **Signals:** Populates profile.skills array, resumeText

### Discovery Agent
- **What it does:** Finds relevant internships based on your resume skills
- **How to use:** Click "Sync discovery" on Dashboard
- **Sources:** Curated catalog + Live Remotive API (if enabled)

### Matching Agent
- **What it does:** Scores each internship (0-100) based on skill overlap
- **How to use:** Click "Generate matches" on Dashboard or Explorer
- **Formula:** (matched skills / total required) * 80 + role boost + location boost

### Skill-Gap Agent
- **What it does:** Identifies missing skills for each internship
- **How to use:** Automatically loads on Internship Details page
- **Output:** Prioritized list (High/Medium) with learning suggestions

### Preparation Agent
- **What it does:** Reorders resume Skills section to highlight matched skills
- **How to use:** Click "Generate tailored resume" on Internship Details
- **Important:** Only reorders existing skills, never adds/removes

### Tracker Agent
- **What it does:** Manages application lifecycle across 6 statuses
- **How to use:** Click "Apply" on internships, manage on Application Tracker
- **Statuses:** SAVED → PREPARING → APPLIED → INTERVIEW → OFFER / REJECTED

### Feedback Agent
- **What it does:** Computes analytics from your application history
- **How to use:** View Analytics page after creating applications
- **Metrics:** Total apps, interview rate, offer rate, match effectiveness, top skills

### Notification Agent
- **What it does:** Creates milestone notifications for status changes
- **How to use:** Automatic when applications reach milestone statuses
- **Triggers:** APPLIED, INTERVIEW, OFFER, REJECTED

## Workflow Graph Explained

The Workflow Graph shows the status of all 8 agents:

- **Green node** = Agent is active (has data)
- **Gray node** = Agent is waiting (no data yet)
- **Badge** = "X/8 stages active"

### Expected Progression:
1. Upload resume → 1/8 (Profile only)
2. Sync discovery → 2/8 (+ Discovery)
3. Generate matches → 3/8 (+ Matching)
4. View internship details → 4/8 (+ Skill-Gap)
5. Generate tailored resume → 5/8 (+ Preparation)
6. Create application → 6/8 (+ Tracker)
7. Change status to milestone → 7/8 (+ Feedback)
8. Receive notification → 8/8 (+ Notification) ✅

### Pipeline Reset:
When you upload a NEW resume:
- Profile, Discovery agents remain active (new resume, new internships)
- Matching, Skill-Gap, Preparation agents go gray (data cleared)
- Tracker, Feedback, Notification remain active (applications persist)

## Tips & Best Practices

### For Best Results:
1. **Upload a real resume PDF** with clear sections (Skills, Experience, Education)
2. **Set preferences** on Profile page (roles, location) before syncing discovery
3. **Generate matches immediately** after syncing internships
4. **Tailor resumes before applying** to maximize interview chances
5. **Track ALL applications** to build analytics

### Performance Tips:
- Discovery sync: ~3-5 seconds (up to 40 internships)
- Match generation: ~10-15 seconds (for 10 internships)
- Resume tailoring: ~1-2 seconds per internship
- Works offline: LLM features degrade gracefully without Ollama

### Memory Mode vs MongoDB:
- **Memory mode** (default): Data resets on server restart, instant setup
- **MongoDB mode**: Persistent storage, requires MongoDB connection
- Switch by setting/unsetting `MONGODB_URI` in `.env`

## Troubleshooting

### Server won't start
- Check port 5000 is not in use: `lsof -i :5000` (Mac/Linux) or `netstat -ano | findstr :5000` (Windows)
- Verify all dependencies installed: `cd server && npm install`
- Check `.env` file exists in `server/` directory

### Client won't connect to server
- Verify server is running on port 5000
- Check `CLIENT_URL` in server `.env` matches client URL
- Check browser console for CORS errors

### "Could not extract text from PDF"
- Use a PDF with selectable text (not scanned image)
- Try a different PDF
- Check PDF is not password-protected

### Matches all have same score
- Regenerate matches (click button again)
- Verify profile.skills are populated (check Profile page)
- Upload a new resume with clear skills section

### Internships not relevant
- Update preferences on Profile page (roles, location)
- Re-sync discovery after updating preferences
- Check `ENABLE_LIVE_DISCOVERY=true` in `.env` for live results

### Workflow graph all gray
- Start by uploading a resume on Profile page
- Follow the 8-step progression above
- Refresh page if data doesn't update

### Notifications not appearing
- Create applications and change statuses to milestones (APPLIED, INTERVIEW, OFFER, REJECTED)
- Check notification bell icon in header
- SAVED and PREPARING don't trigger notifications

## Advanced Configuration

### Enable Ollama LLM Features
1. Install Ollama: https://ollama.ai
2. Pull models:
   ```bash
   ollama pull llama3.1:8b
   ollama pull nomic-embed-text
   ```
3. Verify Ollama is running: `ollama list`
4. LLM features will automatically activate

### Enable Live Discovery (Remotive API)
- Set `ENABLE_LIVE_DISCOVERY=true` in `.env`
- Syncs live remote internships on discovery
- Falls back to catalog if API unavailable

### Use MongoDB for Persistence
1. Install MongoDB locally or use MongoDB Atlas
2. Set `MONGODB_URI=mongodb://localhost:27017/careerpilot` in `.env`
3. Restart server
4. Data will persist across server restarts

## API Endpoints

All endpoints require authentication (except `/api/auth/*` and `/api/health`)

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Profile
- `GET /api/profile` - Get profile
- `POST /api/profile/upload-resume` - Upload resume PDF (multipart/form-data)
- `PATCH /api/profile/preferences` - Update preferences
- `GET /api/profile/history` - Get resume history

### Internships
- `GET /api/internships` - List internships (with matches)
- `POST /api/internships/sync` - Sync new internships

### Matches
- `GET /api/matches` - List matches
- `POST /api/matches/generate` - Generate matches

### Skill Gaps
- `GET /api/skill-gaps/:internshipId` - Get skill gap report

### Application Materials
- `GET /api/application-materials` - List resume versions
- `POST /api/application-materials/generate` - Generate tailored resume
- `POST /api/application-materials/approve` - Approve resume version
- `GET /api/application-materials/:id/pdf` - Download PDF

### Applications
- `GET /api/applications` - List applications
- `POST /api/applications` - Create/update application
- `PATCH /api/applications/:id` - Update application
- `DELETE /api/applications/:id` - Delete application

### Notifications
- `GET /api/notifications` - List notifications
- `PATCH /api/notifications/:id/read` - Mark notification as read

### Analytics
- `GET /api/analytics` - Get analytics

## Tech Stack

**Frontend:**
- React 18 with Vite
- React Query (TanStack Query) for state management
- React Router for routing
- Tailwind CSS for styling
- Lucide React for icons

**Backend:**
- Node.js + Express
- MongoDB (optional) or in-memory store
- Ollama (optional) for LLM features
- PDF-Parse for resume parsing
- JWT for authentication
- Bcrypt for password hashing

**External APIs:**
- Remotive Jobs API (optional, for live internships)

## Support & Resources

- **Documentation:** See `FIXES_SUMMARY.md` for implementation details
- **Testing:** See `TESTING_CHECKLIST.md` for comprehensive testing guide
- **Issues:** Check server console and browser console for error messages

## Demo Video Script

1. Show login page → "CareerPilot AI automates internship hunting with 8 AI agents"
2. Login with demo account → Show Dashboard
3. Point to Workflow Graph → "Currently 0/8 agents active"
4. Upload resume → "1/8: Profile Agent extracts skills"
5. Sync discovery → "2/8: Discovery Agent finds relevant internships"
6. Generate matches → "3/8: Matching Agent scores each opportunity"
7. Click internship details → "4/8: Skill-Gap Agent identifies learning priorities"
8. Generate tailored resume → "5/8: Preparation Agent reorders skills"
9. Apply to internship → "6/8: Tracker Agent manages application lifecycle"
10. Change status to INTERVIEW → "7/8: Feedback Agent computes analytics"
11. Show notification → "8/8: All agents active! ✅"

## Next Steps

- ✅ All 8 agents are working end-to-end
- ✅ Full pipeline tested and verified
- ✅ Demo mode available with sample data
- ✅ Works offline (without LLM or MongoDB)

**Ready to launch!** 🚀

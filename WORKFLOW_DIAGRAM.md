# CareerPilot AI - Complete Workflow Diagram

## 🎯 8-Agent Pipeline: Start to Finish

```
┌─────────────────────────────────────────────────────────────────┐
│                    CAREERPILOT AI WORKFLOW                       │
│              All 8 Agents Working End-to-End ✅                  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ STAGE 1: PROFILE AGENT                                    [1/8] │
├─────────────────────────────────────────────────────────────────┤
│ Input:  PDF Resume                                              │
│ Action: Parse resume, extract skills/experience/education       │
│ Output: profile.skills, profile.resumeText, profile.embedding   │
│ Signal: profile?.resumeText exists                              │
│ Status: ✅ WORKING - Extracts real skills from PDF             │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ STAGE 2: DISCOVERY AGENT                                  [2/8] │
├─────────────────────────────────────────────────────────────────┤
│ Input:  profile (skills, preferences.roles, preferences.location)│
│ Action: Rank internships by relevanceScore                      │
│         - skillOverlap * 2                                      │
│         - roleBoost * 2                                         │
│         - locationBoost                                         │
│ Output: Top 10 relevant internships (catalog + live API)        │
│ Signal: profile?.resumeText exists AND internships.length > 0   │
│ Status: ✅ WORKING - Resume-driven, not static                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ STAGE 3: MATCHING AGENT                                   [3/8] │
├─────────────────────────────────────────────────────────────────┤
│ Input:  profile.skills, internship.skillsRequired              │
│ Action: Calculate match score per internship                    │
│         - skillScore = (matched / required) * 80                │
│         - roleBoost = +10 if role matches                       │
│         - locationBoost = +10 if location matches               │
│         - Total capped at 100                                   │
│ Output: match { score, matchedSkills, missingSkills, reason }   │
│ Signal: internships.some(i => i.match)                          │
│ Status: ✅ WORKING - Scores 0-100, fallback if LLM down        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ STAGE 4: SKILL-GAP AGENT                                  [4/8] │
├─────────────────────────────────────────────────────────────────┤
│ Input:  match.missingSkills                                     │
│ Action: Prioritize skills (High for first 2, Medium for rest)   │
│         Generate suggestedAction + miniProject per skill        │
│ Output: skillGap { priorities: [{ skill, priority, action }] }  │
│ Signal: internships.some(i => i.match?.missingSkills.length > 0)│
│ Status: ✅ WORKING - Returns actionable guidance               │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ STAGE 5: PREPARATION AGENT                                [5/8] │
├─────────────────────────────────────────────────────────────────┤
│ Input:  profile.resumeText, internship.skillsRequired          │
│ Action: Reorder Skills section (matched skills first)           │
│         - Find Skills section (inline or block format)         │
│         - Tokenize existing skills                             │
│         - Reorder: matched → remaining (NEVER add/remove)      │
│         - Rebuild Skills section                               │
│ Output: resumeVersion { content, changeSummary, approved }      │
│ Signal: resumeVersions.length > 0                               │
│ Status: ✅ WORKING - Conservative, no fabrication              │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ STAGE 6: TRACKER AGENT                                    [6/8] │
├─────────────────────────────────────────────────────────────────┤
│ Input:  internshipId, status (SAVED/PREPARING/APPLIED/...)     │
│ Action: Create or update application                            │
│         - Check for existing by userId + internshipId          │
│         - Progress status UPWARD ONLY (never downgrade)        │
│         - Set appliedAt if status becomes APPLIED              │
│ Output: application { userId, internshipId, status, notes }     │
│ Signal: applications.length > 0                                 │
│ Status: ✅ WORKING - No 409 errors, upward progression         │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ STAGE 7: FEEDBACK AGENT                                   [7/8] │
├─────────────────────────────────────────────────────────────────┤
│ Input:  applications, matches, internships, profile            │
│ Action: Compute analytics                                       │
│         - totalApplications = count                            │
│         - interviewRate = (INTERVIEW+OFFER) / total * 100      │
│         - offerRate = OFFER / total * 100                      │
│         - matchScoreEffectiveness = avg score of applied       │
│         - topPerformingSkills = profile skills in internships  │
│         - recommendationNote = guidance based on avg score     │
│ Output: analytics { 6 fields, all non-null/non-NaN }           │
│ Signal: applications.some(a => ["APPLIED","INTERVIEW",...])     │
│ Status: ✅ WORKING - All calculations safe                     │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ STAGE 8: NOTIFICATION AGENT                               [8/8] │
├─────────────────────────────────────────────────────────────────┤
│ Input:  application.status changes (APPLIED/INTERVIEW/OFFER)   │
│ Action: Create milestone notifications                          │
│         - APPLIED   → "Application submitted"                  │
│         - INTERVIEW → "Interview stage"                        │
│         - OFFER     → "Offer received"                         │
│         - REJECTED  → "Application closed"                     │
│         - Check for existing userId + message (dedupe)         │
│ Output: notification { userId, title, message, read }           │
│ Signal: notifications.length > 0                                │
│ Status: ✅ WORKING - No duplicates                             │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    WORKFLOW GRAPH: 8/8 ACTIVE ✅                │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagram

```
USER ACTIONS → AGENT PIPELINE → DATA STORE → UI UPDATES

┌──────────────┐
│ Upload PDF   │
│ Resume       │
└──────┬───────┘
       │
       ↓
┌──────────────────────────────┐
│ Profile Agent                │
│ • Parse PDF                  │
│ • Extract skills             │
│ • Generate embedding         │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐     ┌─────────────────┐
│ profiles collection          │────→│ Dashboard UI    │
│ • skills: [...]              │     │ • Skills chips  │
│ • resumeText: "..."          │     │ • Graph: 1/8    │
└──────┬───────────────────────┘     └─────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Discovery Agent              │
│ • Rank by relevanceScore     │
│ • Fetch live internships     │
│ • Dedupe by title::company   │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐     ┌─────────────────┐
│ internships collection       │────→│ Explorer UI     │
│ • title, company, skills     │     │ • Internship    │
│ • source: Curated/Live       │     │   cards         │
└──────┬───────────────────────┘     │ • Graph: 2/8    │
       │                             └─────────────────┘
       ↓
┌──────────────────────────────┐
│ Matching Agent               │
│ • scoreInternship()          │
│ • Calculate matched/missing  │
│ • Generate reason (LLM)      │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐     ┌─────────────────┐
│ matches collection           │────→│ Explorer UI     │
│ • score: 0-100               │     │ • Color badges  │
│ • matchedSkills: [...]       │     │ • Sorted list   │
│ • missingSkills: [...]       │     │ • Graph: 3/8    │
└──────┬───────────────────────┘     └─────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Skill-Gap Agent              │
│ • buildSkillGapReport()      │
│ • Prioritize missing skills  │
│ • Generate actions           │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐     ┌─────────────────┐
│ (no separate collection)     │────→│ Details UI      │
│ • Computed from matches      │     │ • Skill gaps    │
│                              │     │ • Priorities    │
└──────┬───────────────────────┘     │ • Graph: 4/8    │
       │                             └─────────────────┘
       ↓
┌──────────────────────────────┐
│ Preparation Agent            │
│ • generateResumeVariant()    │
│ • Reorder Skills section     │
│ • Generate changeSummary     │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐     ┌─────────────────┐
│ resumeVersions collection    │────→│ Details UI      │
│ • content: "..."             │     │ • PDF button    │
│ • changeSummary: [...]       │     │ • Preview       │
│ • approved: false            │     │ • Graph: 5/8    │
└──────┬───────────────────────┘     └─────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Tracker Agent                │
│ • createApplication()        │
│ • Progress status upward     │
│ • markApplicationPreparing() │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐     ┌─────────────────┐
│ applications collection      │────→│ Tracker UI      │
│ • status: APPLIED            │     │ • Kanban board  │
│ • appliedAt: Date            │     │ • Status pills  │
│ • notes: "..."               │     │ • Graph: 6/8    │
└──────┬───────────────────────┘     └─────────────────┘
       │
       ↓
┌──────────────────────────────┐
│ Feedback Agent               │
│ • buildAnalytics()           │
│ • Calculate 6 metrics        │
│ • Generate recommendation    │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐     ┌─────────────────┐
│ (no separate collection)     │────→│ Analytics UI    │
│ • Computed from apps/matches │     │ • 4 metric cards│
│                              │     │ • Top skills    │
└──────┬───────────────────────┘     │ • Graph: 7/8    │
       │                             └─────────────────┘
       ↓
┌──────────────────────────────┐
│ Notification Agent           │
│ • notifyStatus()             │
│ • Check for duplicates       │
│ • Create milestone alerts    │
└──────┬───────────────────────┘
       │
       ↓
┌──────────────────────────────┐     ┌─────────────────┐
│ notifications collection     │────→│ Header UI       │
│ • title: "Interview stage"   │     │ • Bell icon     │
│ • message: "..."             │     │ • Count badge   │
│ • read: false                │     │ • Graph: 8/8 ✅ │
└──────────────────────────────┘     └─────────────────┘
```

---

## 🎨 UI Component Hierarchy

```
App
├── Header (with Notification Bell)
├── Router
    ├── Dashboard
    │   ├── WorkflowGraph (shows 0-8 active stages)
    │   ├── MetricCard x4 (analytics preview)
    │   ├── Ranked Opportunities
    │   └── Tracker Preview
    │
    ├── Profile
    │   ├── ResumeUploadCard
    │   │   ├── File input
    │   │   ├── Success message (pipeline reset)
    │   │   └── Skills chips
    │   ├── Profile Extract
    │   │   ├── Projects
    │   │   ├── Experience
    │   │   └── Education
    │   ├── Preferences Form
    │   └── Resume History
    │
    ├── InternshipExplorer
    │   ├── Search + Filter controls
    │   │   ├── Search input
    │   │   └── Source dropdown (All/Remotive/Curated)
    │   └── Internship Cards
    │       ├── Title + Company
    │       ├── Match score badge (color-coded)
    │       ├── Description preview
    │       ├── Skill chips
    │       └── Details + Apply buttons
    │
    ├── InternshipDetails
    │   ├── Main Panel
    │   │   ├── Internship info
    │   │   ├── Match panel (matched/missing chips)
    │   │   └── Match reason
    │   └── Sidebar
    │       ├── Skill Gaps panel
    │       │   └── Priority badges (High/Medium)
    │       └── Resume Version panel
    │           ├── Generate button
    │           ├── Change summary
    │           ├── Content preview
    │           ├── View PDF button
    │           ├── Approve button
    │           └── Apply button
    │
    ├── ApplicationTracker
    │   └── Kanban Board (6 columns)
    │       ├── SAVED
    │       ├── PREPARING
    │       ├── APPLIED
    │       ├── INTERVIEW
    │       ├── OFFER
    │       └── REJECTED
    │           └── Application Cards
    │               ├── Internship info
    │               ├── Status selector
    │               ├── Next action date
    │               ├── Notes textarea
    │               ├── Save button
    │               └── Delete button
    │
    └── Analytics
        ├── Metric Cards x4
        │   ├── Total Applications
        │   ├── Interview Rate
        │   ├── Offer Rate
        │   └── Match Effectiveness
        ├── Top-Performing Skills
        └── Recommendation
```

---

## 🔐 Authentication Flow

```
┌─────────────┐
│ Login Page  │
└──────┬──────┘
       │
       ↓ POST /api/auth/login
┌──────────────────┐
│ Auth Controller  │
│ • Validate creds │
│ • Generate JWT   │
└──────┬───────────┘
       │
       ↓ JWT token
┌──────────────────┐     ┌────────────────────┐
│ Store token      │────→│ Set Authorization  │
│ in authStore     │     │ header on all      │
│                  │     │ subsequent requests│
└──────────────────┘     └────────────────────┘
       │
       ↓
┌──────────────────┐
│ Protected Routes │
│ • /api/profile   │
│ • /api/internships│
│ • /api/matches   │
│ • etc.           │
└──────┬───────────┘
       │
       ↓ requireAuth middleware
┌──────────────────┐
│ Verify JWT       │
│ Attach req.user  │
└──────┬───────────┘
       │
       ↓
┌──────────────────┐
│ Controller logic │
│ (uses req.user)  │
└──────────────────┘
```

---

## 📊 Database Schema (MongoDB or Memory)

```
users
  _id: ObjectId
  name: String
  email: String (unique)
  password: String (hashed)
  createdAt: Date
  updatedAt: Date

profiles
  _id: ObjectId
  userId: ObjectId (ref: User)
  skills: [String]
  projects: [String]
  experience: [String]
  education: [String]
  preferences: {
    roles: [String]
    location: String
    workMode: String
    stipendRange: String
  }
  resumeText: String
  embedding: [Number]
  createdAt: Date
  updatedAt: Date

internships
  _id: ObjectId
  title: String
  company: String
  description: String
  skillsRequired: [String]
  location: String
  applyLink: String
  source: String (Curated/Remotive)
  deadline: Date
  postedDate: Date
  embedding: [Number]
  createdAt: Date
  updatedAt: Date
  ──────────────────────
  [unique index: title + company]

matches
  _id: ObjectId
  userId: ObjectId (ref: User)
  internshipId: ObjectId (ref: Internship)
  score: Number (0-100)
  matchedSkills: [String]
  missingSkills: [String]
  reason: String
  createdAt: Date
  updatedAt: Date
  ──────────────────────
  [unique index: userId + internshipId]

resumeVersions
  _id: ObjectId
  userId: ObjectId (ref: User)
  internshipId: ObjectId (ref: Internship)
  content: String
  changeSummary: [String]
  matchedSkills: [String]
  missingSkills: [String]
  approved: Boolean
  createdAt: Date
  updatedAt: Date

resumeHistory
  _id: ObjectId
  userId: ObjectId (ref: User)
  label: String (e.g., "Resume #2")
  skills: [String]
  summary: String
  topMatches: [{title, company, score}]
  matchCount: Number
  highMatchCount: Number
  resumeVersionCount: Number
  supersededAt: Date
  createdAt: Date

applications
  _id: ObjectId
  userId: ObjectId (ref: User)
  internshipId: ObjectId (ref: Internship)
  status: String (SAVED/PREPARING/APPLIED/INTERVIEW/OFFER/REJECTED)
  appliedAt: Date
  nextActionDate: Date
  notes: String
  createdAt: Date
  updatedAt: Date
  ──────────────────────
  [unique index: userId + internshipId]

notifications
  _id: ObjectId
  userId: ObjectId (ref: User)
  title: String
  message: String
  read: Boolean
  createdAt: Date
  updatedAt: Date
```

---

## 🚦 Status Transition Diagram

```
Application Status Flow (Upward Only)

SAVED (0)
    │
    ↓ (can progress)
PREPARING (1)
    │
    ↓ (can progress)
APPLIED (2) ──────────┐
    │                 │ Notification: "Application submitted"
    ↓ (can progress)  │
INTERVIEW (3) ────────┤
    │                 │ Notification: "Interview stage"
    ↓ (can progress)  │
OFFER (4) ────────────┤
    │                 │ Notification: "Offer received"
    │                 │
REJECTED (4) ─────────┘
    │                 Notification: "Application closed"
    │
    X (terminal)

Rules:
• Status can ONLY progress upward (rank increases)
• REJECTED and OFFER both have rank 4 (terminal states)
• Attempting to downgrade keeps current status
• Notifications only fire on status change to milestone
  (SAVED and PREPARING are not milestones)
```

---

## 🎯 Workflow Graph State Machine

```
State 0: Fresh Account
─────────────────────────────────────
Profile:    ○ (gray)
Discovery:  ○ (gray)
Matching:   ○ (gray)
Skill-Gap:  ○ (gray)
Preparation:○ (gray)
Tracker:    ○ (gray)
Feedback:   ○ (gray)
Notification:○ (gray)
─────────────────────────────────────
Badge: 0/8 stages active

        ↓ [Upload Resume]

State 1: Resume Uploaded
─────────────────────────────────────
Profile:    ● (green) ← resumeText exists
Discovery:  ○ (gray)
Matching:   ○ (gray)
Skill-Gap:  ○ (gray)
Preparation:○ (gray)
Tracker:    ○ (gray)
Feedback:   ○ (gray)
Notification:○ (gray)
─────────────────────────────────────
Badge: 1/8 stages active

        ↓ [Sync Discovery]

State 2: Internships Discovered
─────────────────────────────────────
Profile:    ● (green)
Discovery:  ● (green) ← internships.length > 0
Matching:   ○ (gray)
Skill-Gap:  ○ (gray)
Preparation:○ (gray)
Tracker:    ○ (gray)
Feedback:   ○ (gray)
Notification:○ (gray)
─────────────────────────────────────
Badge: 2/8 stages active

        ↓ [Generate Matches]

State 3: Matches Generated
─────────────────────────────────────
Profile:    ● (green)
Discovery:  ● (green)
Matching:   ● (green) ← internships.some(i => i.match)
Skill-Gap:  ○ (gray)
Preparation:○ (gray)
Tracker:    ○ (gray)
Feedback:   ○ (gray)
Notification:○ (gray)
─────────────────────────────────────
Badge: 3/8 stages active

        ↓ [View Internship Details]

State 4: Skill Gaps Loaded
─────────────────────────────────────
Profile:    ● (green)
Discovery:  ● (green)
Matching:   ● (green)
Skill-Gap:  ● (green) ← match has skills data
Preparation:○ (gray)
Tracker:    ○ (gray)
Feedback:   ○ (gray)
Notification:○ (gray)
─────────────────────────────────────
Badge: 4/8 stages active

        ↓ [Generate Tailored Resume]

State 5: Resume Tailored
─────────────────────────────────────
Profile:    ● (green)
Discovery:  ● (green)
Matching:   ● (green)
Skill-Gap:  ● (green)
Preparation:● (green) ← resumeVersions.length > 0
Tracker:    ○ (gray)
Feedback:   ○ (gray)
Notification:○ (gray)
─────────────────────────────────────
Badge: 5/8 stages active

        ↓ [Apply to Internship]

State 6: Application Tracked
─────────────────────────────────────
Profile:    ● (green)
Discovery:  ● (green)
Matching:   ● (green)
Skill-Gap:  ● (green)
Preparation:● (green)
Tracker:    ● (green) ← applications.length > 0
Feedback:   ○ (gray)
Notification:○ (gray)
─────────────────────────────────────
Badge: 6/8 stages active

        ↓ [Change Status to APPLIED]

State 7: Analytics Active
─────────────────────────────────────
Profile:    ● (green)
Discovery:  ● (green)
Matching:   ● (green)
Skill-Gap:  ● (green)
Preparation:● (green)
Tracker:    ● (green)
Feedback:   ● (green) ← milestone status reached
Notification:○ (gray)
─────────────────────────────────────
Badge: 7/8 stages active

        ↓ [Notification Created]

State 8: ALL AGENTS ACTIVE ✅
─────────────────────────────────────
Profile:    ● (green)
Discovery:  ● (green)
Matching:   ● (green)
Skill-Gap:  ● (green)
Preparation:● (green)
Tracker:    ● (green)
Feedback:   ● (green)
Notification:● (green) ← notifications.length > 0
─────────────────────────────────────
Badge: 8/8 stages active ✅

        ↓ [Upload New Resume]

State X: Pipeline Reset (Partial)
─────────────────────────────────────
Profile:    ● (green) ← new resume
Discovery:  ● (green) ← new internships synced
Matching:   ○ (gray) ← matches cleared
Skill-Gap:  ○ (gray) ← no matches = no gaps
Preparation:○ (gray) ← resumeVersions cleared
Tracker:    ● (green) ← applications persist
Feedback:   ● (green) ← applications persist
Notification:● (green) ← notifications persist
─────────────────────────────────────
Badge: 5/8 stages active
Note: Need to regenerate matches
```

---

## ✅ Verification Points

Each stage has clear success criteria:

1. **Profile Agent**
   - ✅ `profile.skills.length > 0`
   - ✅ `profile.resumeText.length > 30`
   - ✅ Skills chips visible in UI

2. **Discovery Agent**
   - ✅ `internships.length > 0`
   - ✅ Internships relevant to resume skills
   - ✅ Not always same 5 internships

3. **Matching Agent**
   - ✅ `internship.match.score` between 0-100
   - ✅ `match.matchedSkills` array populated
   - ✅ `match.missingSkills` array populated
   - ✅ `match.reason` is non-empty string

4. **Skill-Gap Agent**
   - ✅ `skillGap.priorities.length === missingSkills.length`
   - ✅ First 2 have `priority: "High"`
   - ✅ All have `suggestedAction` and `miniProject`

5. **Preparation Agent**
   - ✅ `resumeVersion.content` has Skills reordered
   - ✅ `resumeVersion.changeSummary.length === 3`
   - ✅ No fabricated experience/education

6. **Tracker Agent**
   - ✅ `application.status` in allowed statuses
   - ✅ Status never downgrades
   - ✅ No 409 on duplicate apply

7. **Feedback Agent**
   - ✅ All 6 analytics fields are numbers
   - ✅ No NaN, null, or undefined
   - ✅ Percentages between 0-100

8. **Notification Agent**
   - ✅ Notifications created on milestones
   - ✅ No duplicates (userId + message unique)
   - ✅ Notification count matches events

---

**All diagrams represent the WORKING state after all fixes! 🎉**

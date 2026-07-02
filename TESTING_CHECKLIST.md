# CareerPilot AI - Testing Checklist

## Pre-Testing Setup

### 1. Environment Configuration
- [ ] Server `.env` file exists with required variables
- [ ] `MONGODB_URI` is either set (for MongoDB mode) or unset (for memory mode)
- [ ] `ENABLE_LIVE_DISCOVERY` is set to `true` or `false` as desired
- [ ] Ollama is running (optional - agents work without it)

### 2. Start Services
```bash
# Terminal 1 - Server
cd server
npm install
npm run dev

# Terminal 2 - Client
cd client
npm install
npm run dev
```

Expected output:
- Server: `Server running on port 5000` + `Database: memory mode` or `Connected to MongoDB`
- Client: `Local: http://localhost:5173`

---

## Phase 1: Profile Agent

### Test 1.1: Resume Upload - Success Case
1. [ ] Navigate to http://localhost:5173
2. [ ] Login with `demo@careerpilot.ai` / `Password@123`
3. [ ] Go to Profile page
4. [ ] Upload a valid PDF resume (with skills like React, Node.js, Python, etc.)
5. [ ] Verify success message: "Pipeline reset — your resume was updated successfully."
6. [ ] Verify skills are displayed as chips below the upload button
7. [ ] Verify WorkflowGraph shows "1/8 stages active" (Profile Agent is green)

**Expected Results:**
- ✅ Profile.skills array populated with extracted skills
- ✅ Profile.resumeText contains full text
- ✅ Matches and resumeVersions collections cleared
- ✅ Clear notice to regenerate matches

### Test 1.2: Resume Upload - Failure Cases
1. [ ] Try uploading a non-PDF file → Error: "Only PDF resumes are supported"
2. [ ] Try uploading a PDF with no text (scanned image) → Error: "Could not extract text from PDF"
3. [ ] Try submitting without selecting a file → Error: "Resume file is required"

---

## Phase 2: Discovery Agent

### Test 2.1: Internship Sync - Resume-Driven
1. [ ] After uploading resume, go to Dashboard
2. [ ] Click "Sync discovery" button
3. [ ] Wait for sync to complete (should take 1-3 seconds)
4. [ ] Verify internships appear in "Ranked Opportunities" section
5. [ ] Verify WorkflowGraph shows "2/8 stages active" (Profile + Discovery)

**Expected Results:**
- ✅ Internships relevant to resume skills are returned
- ✅ NOT just the same 5 seed internships every time
- ✅ Live internships from Remotive API included (if ENABLE_LIVE_DISCOVERY=true)
- ✅ Each internship has skillsRequired array
- ✅ Source shows "Curated" or "Remotive (live)"

### Test 2.2: Internship Explorer - Filtering
1. [ ] Go to Internship Explorer page
2. [ ] Verify internships are listed
3. [ ] Test search box with keywords (e.g., "React", "Python", "intern")
4. [ ] Test source filter dropdown (All / Remotive / Curated)
5. [ ] Verify match scores are NOT all the same value

**Expected Results:**
- ✅ Search filters by title + company + description (case-insensitive)
- ✅ Source filter works correctly
- ✅ Unmatched internships show gray "Unmatched" badge

---

## Phase 3: Matching Agent

### Test 3.1: Match Generation - First Time
1. [ ] From Dashboard or Internship Explorer, click "Generate matches"
2. [ ] Wait for generation to complete (may take 5-15 seconds)
3. [ ] Verify internships now show match scores (0-100)
4. [ ] Verify WorkflowGraph shows "3/8 stages active" (Profile + Discovery + Matching)

**Expected Results:**
- ✅ Each internship has a match score between 0-100
- ✅ matchedSkills array contains skills present in both profile and internship
- ✅ missingSkills array contains required skills not in profile
- ✅ reason text is present (even if Ollama unavailable)
- ✅ Internships sorted by score (highest first)

### Test 3.2: Match Score Color Coding
1. [ ] In Internship Explorer, verify badge colors:
   - [ ] Green badge for scores ≥70
   - [ ] Yellow badge for scores 40-69
   - [ ] Red badge for scores <40
   - [ ] Gray badge for unmatched internships

### Test 3.3: Match Score Calculation
1. [ ] Pick an internship with high match score (e.g., 85)
2. [ ] Click "Details" to view full match panel
3. [ ] Verify matched skills are listed (green chips)
4. [ ] Verify missing skills are listed (red chips)
5. [ ] Verify reason text explains the score

**Expected Formula Check:**
- skillScore = (matchedSkills / totalRequired) * 80
- roleBoost = +10 if role matches
- locationBoost = +10 if location matches
- Total score capped at 100

---

## Phase 4: Skill-Gap Agent

### Test 4.1: Skill Gap Report - Single Internship
1. [ ] After generating matches, go to any Internship Details page
2. [ ] Scroll to "Skill Gaps" panel
3. [ ] Verify skill gap report loads automatically (no button click needed)
4. [ ] Verify WorkflowGraph shows "4/8 stages active" (Profile + Discovery + Matching + Skill-Gap)

**Expected Results:**
- ✅ missingSkills are listed with priority badges
- ✅ First 2 skills marked "High" priority (coral badge)
- ✅ Remaining skills marked "Medium" priority (yellow badge)
- ✅ Each skill has suggestedAction text
- ✅ Each skill has miniProject text
- ✅ If no missing skills, message: "No skill gaps identified."

### Test 4.2: Skill Gap - 404 Handling
1. [ ] Try accessing skill gap before generating matches
2. [ ] Verify error: "No match found. Generate matches first."
3. [ ] Verify 404 status code (check Network tab)

---

## Phase 5: Preparation Agent

### Test 5.1: Resume Tailoring - Generate
1. [ ] On Internship Details page, click "Generate tailored resume"
2. [ ] Wait for generation to complete
3. [ ] Verify "View PDF" and "Approve" buttons appear
4. [ ] Verify changeSummary list is displayed (3 bullet points)
5. [ ] Verify full resume content is shown in code block
6. [ ] Verify WorkflowGraph shows "5/8 stages active" (Profile + Discovery + Matching + Skill-Gap + Preparation)

**Expected Results:**
- ✅ changeSummary mentions skills reordered to highlight matched skills
- ✅ changeSummary mentions skills to strengthen (if any missing)
- ✅ changeSummary includes "Human approval required" notice
- ✅ Resume content shows Skills section reordered (matched skills first)
- ✅ NO fabricated experience, education, or projects
- ✅ Only skill ordering changed, nothing added/removed

### Test 5.2: Resume PDF Download
1. [ ] Click "View PDF" button
2. [ ] Verify PDF opens in new tab
3. [ ] Verify filename includes internship title slug
4. [ ] Verify PDF contains the tailored resume text
5. [ ] Verify Skills section appears reordered

**Expected Results:**
- ✅ PDF is valid (not corrupted)
- ✅ Content-Type: application/pdf header
- ✅ Content-Disposition: inline header
- ✅ No 500 error, no empty response

### Test 5.3: Resume Approval
1. [ ] Click "Approve" button
2. [ ] Verify approval status updates (visual feedback)
3. [ ] Check database/API response to confirm `approved: true`

---

## Phase 6: Tracker Agent (Application Controller)

### Test 6.1: Create Application - First Time
1. [ ] In Internship Explorer, click "Apply" button on any internship
2. [ ] Verify application opens in new tab (external apply link)
3. [ ] Go to Application Tracker page
4. [ ] Verify internship appears with status "APPLIED"
5. [ ] Verify WorkflowGraph shows "6/8 stages active" (Profile + Discovery + Matching + Skill-Gap + Preparation + Tracker)

**Expected Results:**
- ✅ Application created with status "APPLIED"
- ✅ appliedAt timestamp is set
- ✅ Notification created: "Application submitted"
- ✅ No duplicate application (only one per internship)

### Test 6.2: Update Application - Status Progression
1. [ ] In Application Tracker, change status from "APPLIED" to "INTERVIEW"
2. [ ] Verify notification created: "Interview stage"
3. [ ] Try changing status back from "INTERVIEW" to "APPLIED"
4. [ ] Verify status does NOT downgrade (stays "INTERVIEW")
5. [ ] Change status to "OFFER"
6. [ ] Verify notification created: "Offer received"

**Expected Status Progression (Upward Only):**
- SAVED (0) → PREPARING (1) → APPLIED (2) → INTERVIEW (3) → OFFER (4) / REJECTED (4)
- ✅ Status never downgrades
- ✅ Milestone notifications only created on status change

### Test 6.3: Duplicate Application - No 409 Error
1. [ ] In Internship Explorer, click "Apply" again on same internship
2. [ ] Verify NO error (200 status, not 409 Conflict)
3. [ ] Verify status progresses if higher status requested
4. [ ] Verify no duplicate notification for same status

### Test 6.4: Delete Application
1. [ ] In Application Tracker, delete an application
2. [ ] Verify application is removed from list
3. [ ] Verify success: true response
4. [ ] Try deleting as different user (if multi-user setup)
5. [ ] Verify 403 Unauthorized if not owner

---

## Phase 7: Feedback Agent (Analytics)

### Test 7.1: Analytics Calculation
1. [ ] After creating multiple applications, go to Analytics page
2. [ ] Verify all 6 metrics are displayed:
   - [ ] totalApplications (count)
   - [ ] interviewRate (percentage)
   - [ ] offerRate (percentage)
   - [ ] matchScoreEffectiveness (average score)
   - [ ] topPerformingSkills (list of 6)
   - [ ] recommendationNote (text)
3. [ ] Verify WorkflowGraph shows "7/8 stages active" (all except Notification if none exist)

**Expected Results:**
- ✅ NO null, undefined, or NaN values
- ✅ Percentages are 0 if no applications
- ✅ interviewRate = (INTERVIEW + OFFER) / total * 100
- ✅ offerRate = OFFER / total * 100
- ✅ matchScoreEffectiveness = average score of applied internships
- ✅ topPerformingSkills shows skills from profile that appear in internships
- ✅ recommendationNote changes based on matchScoreEffectiveness (≥70 vs <70)

### Test 7.2: Analytics - Zero Applications
1. [ ] Delete all applications (or test with fresh account)
2. [ ] Go to Analytics page
3. [ ] Verify all fields show 0 or empty arrays (no crash)

---

## Phase 8: Notification Agent

### Test 8.1: Milestone Notifications
1. [ ] Create application with status "APPLIED"
2. [ ] Go to Dashboard, verify notification bell icon shows count
3. [ ] Check notification panel, verify message: "[Internship] was marked as applied."
4. [ ] Change status to "INTERVIEW"
5. [ ] Verify new notification: "[Internship] moved to Interview. Prepare talking points."
6. [ ] Verify WorkflowGraph shows "8/8 stages active"

**Expected Notifications:**
- ✅ APPLIED → "Application submitted" + message
- ✅ INTERVIEW → "Interview stage" + message
- ✅ OFFER → "Offer received" + message
- ✅ REJECTED → "Application closed" + message
- ✅ SAVED → No notification (not a milestone)
- ✅ PREPARING → No notification (not a milestone)

### Test 8.2: Notification Deduplication
1. [ ] Apply to same internship twice (no status change)
2. [ ] Verify only ONE "Application submitted" notification exists
3. [ ] Change status back and forth between same statuses
4. [ ] Verify NO duplicate notifications for same userId + message

### Test 8.3: Notification Read Status
1. [ ] Click on a notification to mark it as read
2. [ ] Verify read status updates (visual change)
3. [ ] Verify unread count decreases

---

## Phase 9: Workflow Graph Verification

### Test 9.1: Independent Node Activation
1. [ ] Start with fresh account (no resume)
2. [ ] Verify WorkflowGraph shows "0/8 stages active" (all gray)
3. [ ] Upload resume → verify "1/8" (Profile green)
4. [ ] Sync discovery → verify "2/8" (Profile + Discovery green)
5. [ ] Generate matches → verify "3/8" (+ Matching green)
6. [ ] View internship details (triggers skill gap load) → verify "4/8" (+ Skill-Gap green)
7. [ ] Generate tailored resume → verify "5/8" (+ Preparation green)
8. [ ] Create application → verify "6/8" (+ Tracker green)
9. [ ] Change status to APPLIED → verify "7/8" (+ Feedback green)
10. [ ] View notifications → verify "8/8" (+ Notification green)

**Expected Behavior:**
- ✅ Each node activates independently based on real data
- ✅ Nodes never "skip" stages inappropriately
- ✅ All nodes can be green simultaneously
- ✅ Nodes remain green even after page refresh (data persists)

### Test 9.2: Pipeline Reset After Second Upload
1. [ ] With all 8 stages active, upload a NEW resume
2. [ ] Verify workflow graph drops to "2/8" (Profile + Discovery still active)
3. [ ] Verify Matching, Skill-Gap, and Preparation nodes turn gray
4. [ ] Verify Tracker, Feedback, and Notification nodes REMAIN active (applications persist)
5. [ ] Generate matches again → verify "3/8" (Matching reactivates)

**Expected Behavior After Resume Upload:**
- ✅ Matches cleared → Matching node goes gray
- ✅ Resume versions cleared → Preparation node goes gray
- ✅ Skill-Gap node goes gray (no matches = no skill gaps)
- ✅ Applications NOT cleared → Tracker/Feedback/Notification remain active

---

## Phase 10: Edge Cases & Error Handling

### Test 10.1: LLM Unavailable (Ollama Not Running)
1. [ ] Stop Ollama service if running
2. [ ] Generate matches → verify matches still work (fallback reasons)
3. [ ] View skill gaps → verify still works (fallback actions)
4. [ ] Generate resume variant → verify still works (skill reordering only)

**Expected Results:**
- ✅ All agents continue to function
- ✅ Match reasons use fallback templates
- ✅ Skill gap actions use fallback suggestions
- ✅ NO crashes or 500 errors

### Test 10.2: Live Discovery API Down (Remotive)
1. [ ] Disconnect internet or block Remotive API
2. [ ] Sync internships → verify fallback to catalog internships
3. [ ] Verify NO crash, NO empty response
4. [ ] Verify at least seed internships are returned

### Test 10.3: MongoDB Unavailable (If Using MongoDB Mode)
1. [ ] Set MONGODB_URI in .env
2. [ ] Stop MongoDB service
3. [ ] Restart server
4. [ ] Verify server falls back to memory mode gracefully

### Test 10.4: Concurrent Operations
1. [ ] Open two browser windows with same account
2. [ ] Upload resume in Window 1 → verify Window 2 updates after refresh
3. [ ] Generate matches in Window 1 → verify Window 2 sees matches
4. [ ] Create application in Window 1 → verify Window 2 sees application

---

## Acceptance Criteria Summary

| Criterion | Test | Status |
|-----------|------|--------|
| Resume upload extracts skills | Test 1.1 | ⬜ |
| Discovery returns resume-driven results | Test 2.1 | ⬜ |
| Matches have score 0-100 | Test 3.1 | ⬜ |
| Skill gaps show priorities | Test 4.1 | ⬜ |
| Resume tailoring reorders skills only | Test 5.1 | ⬜ |
| PDF download works | Test 5.2 | ⬜ |
| Application status progresses upward only | Test 6.2 | ⬜ |
| Delete application works | Test 6.4 | ⬜ |
| Notifications created on milestones | Test 8.1 | ⬜ |
| Notifications deduplicated | Test 8.2 | ⬜ |
| Analytics shows all 6 fields | Test 7.1 | ⬜ |
| Workflow graph independent nodes | Test 9.1 | ⬜ |
| Pipeline reset on second upload | Test 9.2 | ⬜ |
| Memory mode works | Test 10.3 | ⬜ |

---

## Known Limitations

1. **LLM Responses**: If Ollama is unavailable, agents use fallback text (acceptable)
2. **Live Discovery**: If Remotive API is down, only catalog internships returned (acceptable)
3. **Resume Parsing**: PDF must contain extractable text (scanned images fail)
4. **Skill Extraction**: Limited to known skills in `utils/text.js` knownSkills array
5. **Match Score**: Formula is deterministic (no ML magic, just weighted overlap)

---

## Performance Benchmarks

- Resume upload: < 3 seconds
- Discovery sync: < 5 seconds (with live API)
- Match generation: < 15 seconds (for 10 internships)
- Skill gap report: < 1 second
- Resume tailoring: < 2 seconds
- PDF generation: < 1 second

---

## Troubleshooting

**Issue: "Could not extract text from PDF"**
- Solution: Use a PDF with selectable text (not scanned image)

**Issue: "No internships returned"**
- Solution: Check ENABLE_LIVE_DISCOVERY setting, verify resume has skills

**Issue: "Matches all have same score"**
- Solution: Regenerate matches, check profile.skills populated

**Issue: "Skill gaps 404 error"**
- Solution: Generate matches first before viewing skill gaps

**Issue: "PDF download empty or corrupted"**
- Solution: Check server logs, verify textToPdf utility working

**Issue: "Workflow graph all gray"**
- Solution: Upload resume first to start pipeline

**Issue: "Duplicate notifications"**
- Solution: Check notification deduplication logic in notificationController

---

## Final Checklist

- [ ] All 17 modified files have no syntax errors
- [ ] Server starts without errors
- [ ] Client starts without errors
- [ ] Login works
- [ ] Resume upload works
- [ ] Discovery sync works
- [ ] Match generation works
- [ ] Skill gaps load
- [ ] Resume tailoring works
- [ ] PDF download works
- [ ] Application creation works
- [ ] Application deletion works
- [ ] Notifications appear
- [ ] Analytics computes
- [ ] Workflow graph updates correctly
- [ ] All 8 agents can reach "Active" state
- [ ] Memory mode works (no MongoDB required)

**Test Date:** _____________  
**Tester:** _____________  
**Result:** ⬜ PASS | ⬜ FAIL | ⬜ PARTIAL

**Notes:**
_______________________________________________
_______________________________________________
_______________________________________________

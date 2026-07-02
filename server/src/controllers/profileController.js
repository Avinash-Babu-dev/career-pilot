import multer from "multer";
import { parseResume } from "../agents/profileAgent.js";
import { repository } from "../services/repository.js";
import { syncInternshipsForProfile } from "../services/pipelineService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { httpError } from "../utils/httpError.js";
import { parseListInput, summarizeText } from "../utils/text.js";

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf") cb(httpError(400, "Only PDF resumes are supported"));
    else cb(null, true);
  }
});

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await repository.getOne("profiles", { userId: req.user._id });
  res.json({ profile });
});

export const getHistory = asyncHandler(async (req, res) => {
  const history = await repository.getAll("resumeHistory", { userId: req.user._id }, { createdAt: -1 });
  res.json({ history });
});

async function archiveCurrentResume(userId, profile) {
  if (!profile?.resumeText) return;
  const [matches, versions, history] = await Promise.all([
    repository.getAll("matches", { userId }),
    repository.getAll("resumeVersions", { userId }),
    repository.getAll("resumeHistory", { userId })
  ]);
  const topMatches = [];
  for (const match of matches.sort((a, b) => b.score - a.score).slice(0, 3)) {
    const internship = await repository.getById("internships", match.internshipId);
    if (internship) topMatches.push({ title: internship.title, company: internship.company, score: match.score });
  }
  await repository.create("resumeHistory", {
    userId,
    label: `Resume #${history.length + 1}`,
    skills: profile.skills || [],
    summary: summarizeText(profile.resumeText, 180),
    topMatches,
    matchCount: matches.length,
    highMatchCount: matches.filter((match) => match.score >= 70).length,
    resumeVersionCount: versions.length,
    supersededAt: new Date()
  });
}

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) throw httpError(400, "Resume file is required");
  
  // Step 1: Parse PDF
  let parsed;
  try {
    parsed = await parseResume(req.file.buffer);
  } catch (error) {
    throw httpError(422, "Could not extract text from PDF");
  }
  
  if (!parsed.resumeText || parsed.resumeText.length < 30) {
    throw httpError(422, "Could not extract text from PDF");
  }

  // Step 2: Archive previous resume if it exists
  const current = await repository.getOne("profiles", { userId: req.user._id });
  await archiveCurrentResume(req.user._id, current);
  
  // Step 3: Upsert profile - REPLACE all parsed fields
  const profile = await repository.upsert(
    "profiles",
    { userId: req.user._id },
    { userId: req.user._id },
    {
      userId: req.user._id,
      skills: parsed.skills,
      projects: parsed.projects,
      experience: parsed.experience,
      education: parsed.education,
      preferences: current?.preferences || { roles: [], location: "", workMode: "", stipendRange: "" },
      resumeText: parsed.resumeText,
      embedding: parsed.embedding
    }
  );
  
  // Step 4: Clear stale matches
  await repository.deleteWhere("matches", { userId: req.user._id });
  
  // Step 5: Clear stale tailored resumes
  await repository.deleteWhere("resumeVersions", { userId: req.user._id });
  
  // Step 6: Best-effort sync internships
  try {
    await syncInternshipsForProfile(profile);
  } catch (error) {
    console.warn("Discovery re-sync failed after upload:", error.message);
  }
  
  // Step 7: Return response
  res.json({ profile, summary: parsed.summary, pipelineReset: true });
});

export const updatePreferences = asyncHandler(async (req, res) => {
  const current = await repository.getOne("profiles", { userId: req.user._id });
  if (!current) throw httpError(404, "Profile not found");
  const preferences = {
    roles: parseListInput(req.body.roles),
    location: req.body.location || "",
    workMode: req.body.workMode || "",
    stipendRange: req.body.stipendRange || ""
  };
  const profile = await repository.updateById("profiles", current._id, { preferences });
  res.json({ profile });
});

export const deleteHistory = asyncHandler(async (req, res) => {
  const history = await repository.getById("resumeHistory", req.params.id);
  
  if (!history) throw httpError(404, "Resume history not found");
  if (String(history.userId) !== String(req.user._id)) throw httpError(403, "Unauthorized");
  
  await repository.deleteById("resumeHistory", req.params.id);
  
  res.json({ success: true, id: req.params.id });
});

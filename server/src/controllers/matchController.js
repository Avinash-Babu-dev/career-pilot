import { repository } from "../services/repository.js";
import { regenerateMatches } from "../services/pipelineService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { httpError } from "../utils/httpError.js";

async function withInternship(matches) {
  return Promise.all(
    matches.map(async (match) => ({
      ...match,
      internship: await repository.getById("internships", match.internshipId)
    }))
  );
}

export const generateMatches = asyncHandler(async (req, res) => {
  const profile = await repository.getOne("profiles", { userId: req.user._id });
  if (!profile) throw httpError(400, "No profile found");
  if (!profile.resumeText) throw httpError(400, "Please upload a resume first");
  
  const matches = await regenerateMatches(req.user._id, profile);
  const enriched = await withInternship(matches);
  
  res.json({ matches: enriched });
});

export const listMatches = asyncHandler(async (req, res) => {
  const matches = await repository.getAll("matches", { userId: req.user._id }, { score: -1 });
  const enriched = await withInternship(matches);
  
  res.json({ matches: enriched });
});

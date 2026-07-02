import { repository } from "../services/repository.js";
import { syncInternshipsForProfile } from "../services/pipelineService.js";
import { seedApplyLinks } from "../data/seedInternships.js";
import { asyncHandler } from "../utils/asyncHandler.js";

async function enrich(userId, internships) {
  const matches = await repository.getAll("matches", { userId });
  const byInternship = new Map(matches.map((match) => [String(match.internshipId), match]));
  return internships.map((internship) => {
    const link = internship.applyLink?.includes("example.com") ? seedApplyLinks[`${internship.title}::${internship.company}`] : null;
    return { ...internship, applyLink: link || internship.applyLink, match: byInternship.get(String(internship._id)) || null };
  });
}

export const listInternships = asyncHandler(async (req, res) => {
  const internships = await repository.getAll("internships", {}, { postedDate: -1 });
  res.json({ internships: await enrich(req.user._id, internships) });
});

export const syncInternships = asyncHandler(async (req, res) => {
  const profile = await repository.getOne("profiles", { userId: req.user._id });
  const internships = await syncInternshipsForProfile(profile);
  res.json({ count: internships.length, internships: await enrich(req.user._id, internships) });
});

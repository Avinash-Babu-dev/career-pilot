import { buildAnalytics } from "../agents/feedbackAgent.js";
import { repository } from "../services/repository.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getAnalytics = asyncHandler(async (req, res) => {
  const [applications, matches, internships, profile] = await Promise.all([
    repository.getAll("applications", { userId: req.user._id }),
    repository.getAll("matches", { userId: req.user._id }),
    repository.getAll("internships", {}),
    repository.getOne("profiles", { userId: req.user._id })
  ]);
  
  const analytics = buildAnalytics({ applications, matches, internships, profile });
  
  res.json({ analytics });
});

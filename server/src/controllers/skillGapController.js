import { buildSkillGapReport } from "../agents/skillGapAgent.js";
import { repository } from "../services/repository.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { httpError } from "../utils/httpError.js";

export const getSkillGap = asyncHandler(async (req, res) => {
  const match = await repository.getOne("matches", { 
    userId: req.user._id, 
    internshipId: req.params.internshipId 
  });
  
  if (!match) throw httpError(404, "No match found. Generate matches first.");
  
  const skillGap = buildSkillGapReport(match);
  
  res.json({ skillGap });
});

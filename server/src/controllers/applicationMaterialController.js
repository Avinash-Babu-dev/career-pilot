import { generateResumeVariant } from "../agents/applicationPreparationAgent.js";
import { repository } from "../services/repository.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { httpError } from "../utils/httpError.js";
import { textToPdf } from "../utils/pdf.js";
import { slugify } from "../utils/text.js";
import { markApplicationPreparing } from "./applicationController.js";

export const listResumeVersions = asyncHandler(async (req, res) => {
  const resumeVersions = await repository.getAll("resumeVersions", { userId: req.user._id }, { createdAt: -1 });
  res.json({ resumeVersions });
});

export const generateVersion = asyncHandler(async (req, res) => {
  const profile = await repository.getOne("profiles", { userId: req.user._id });
  if (!profile?.resumeText) throw httpError(400, "Upload a resume before generating materials");
  
  const internship = await repository.getById("internships", req.body.internshipId);
  if (!internship) throw httpError(404, "Internship not found");
  
  const variant = generateResumeVariant(profile, internship);
  const resumeVersion = await repository.create("resumeVersions", {
    userId: req.user._id,
    internshipId: internship._id,
    content: variant.content,
    changeSummary: variant.changeSummary,
    matchedSkills: variant.matchedSkills,
    missingSkills: variant.missingSkills,
    approved: variant.approved
  });
  
  await markApplicationPreparing(req.user._id, internship._id);
  
  res.status(201).json({ resumeVersion });
});

export const approveVersion = asyncHandler(async (req, res) => {
  const version = await repository.getById("resumeVersions", req.body.resumeVersionId);
  if (!version || String(version.userId) !== String(req.user._id)) throw httpError(404, "Resume version not found");
  res.json({ resumeVersion: await repository.updateById("resumeVersions", version._id, { approved: true }) });
});

export const downloadPdf = asyncHandler(async (req, res) => {
  const version = await repository.getById("resumeVersions", req.params.id);
  
  if (!version || String(version.userId) !== String(req.user._id)) {
    throw httpError(404, "Resume version not found");
  }
  
  const internship = await repository.getById("internships", version.internshipId);
  const buffer = textToPdf(version.content);
  
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition", 
    `inline; filename="careerpilot-${slugify(internship?.title || "resume")}.pdf"`
  );
  res.end(buffer);
});

import { STATUS_RANK, APPLICATION_STATUSES } from "../models/index.js";
import { repository } from "../services/repository.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { httpError } from "../utils/httpError.js";
import { createNotification, notifyStatus } from "./notificationController.js";

function assertStatus(status) {
  if (status && !APPLICATION_STATUSES.includes(status)) throw httpError(400, "Invalid application status");
}

async function enrich(applications) {
  return Promise.all(applications.map(async (app) => ({ ...app, internship: await repository.getById("internships", app.internshipId) })));
}

export async function markApplicationPreparing(userId, internshipId) {
  const existing = await repository.getOne("applications", { userId, internshipId });
  if (!existing) return repository.create("applications", { userId, internshipId, status: "PREPARING", notes: "" });
  if (STATUS_RANK[existing.status] < STATUS_RANK.PREPARING) {
    return repository.updateById("applications", existing._id, { status: "PREPARING" });
  }
  return existing;
}

export const createApplication = asyncHandler(async (req, res) => {
  const internship = await repository.getById("internships", req.body.internshipId);
  if (!internship) throw httpError(404, "Internship not found");
  
  const requested = req.body.status || "SAVED";
  assertStatus(requested);
  
  const existing = await repository.getOne("applications", { 
    userId: req.user._id, 
    internshipId: internship._id 
  });
  
  const label = `${internship.title} at ${internship.company}`;
  let application;
  
  if (existing) {
    // Progress status ONLY upward
    const nextStatus = STATUS_RANK[requested] > STATUS_RANK[existing.status] 
      ? requested 
      : existing.status;
    const changed = nextStatus !== existing.status;
    
    application = await repository.updateById("applications", existing._id, {
      status: nextStatus,
      appliedAt: !existing.appliedAt && nextStatus === "APPLIED" ? new Date() : existing.appliedAt,
      nextActionDate: req.body.nextActionDate || existing.nextActionDate,
      notes: req.body.notes ?? existing.notes
    });
    
    if (changed) {
      await notifyStatus(req.user._id, nextStatus, label);
    }
  } else {
    application = await repository.create("applications", {
      userId: req.user._id,
      internshipId: internship._id,
      status: requested,
      appliedAt: requested === "APPLIED" ? new Date() : undefined,
      nextActionDate: req.body.nextActionDate || undefined,
      notes: req.body.notes || ""
    });
    
    await createNotification(req.user._id, "Application saved", `${label} was added to your tracker.`);
    if (requested !== "SAVED") {
      await notifyStatus(req.user._id, requested, label);
    }
  }
  
  res.status(existing ? 200 : 201).json({ application });
});

export const listApplications = asyncHandler(async (req, res) => {
  const applications = await repository.getAll("applications", { userId: req.user._id }, { updatedAt: -1 });
  res.json({ applications: await enrich(applications) });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const application = await repository.getById("applications", req.params.id);
  if (!application || String(application.userId) !== String(req.user._id)) throw httpError(404, "Application not found");
  assertStatus(req.body.status);
  const internship = await repository.getById("internships", application.internshipId);
  const previous = application.status;
  const updated = await repository.updateById("applications", application._id, {
    status: req.body.status || application.status,
    appliedAt: !application.appliedAt && req.body.status === "APPLIED" ? new Date() : application.appliedAt,
    nextActionDate: req.body.nextActionDate || application.nextActionDate,
    notes: req.body.notes ?? application.notes
  });
  if (updated.status !== previous && internship) await notifyStatus(req.user._id, updated.status, `${internship.title} at ${internship.company}`);
  res.json({ application: updated });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await repository.getById("applications", req.params.id);
  
  if (!application) throw httpError(404, "Application not found");
  if (String(application.userId) !== String(req.user._id)) throw httpError(403, "Unauthorized");
  
  await repository.deleteById("applications", application._id);
  
  res.json({ success: true, id: application._id });
});

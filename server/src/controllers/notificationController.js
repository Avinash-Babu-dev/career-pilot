import { repository } from "../services/repository.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { httpError } from "../utils/httpError.js";

export async function createNotification(userId, title, message) {
  // Check for duplicate to prevent spam
  const existing = await repository.getOne("notifications", { userId, message });
  if (existing) return existing;
  
  return repository.create("notifications", { userId, title, message, read: false });
}

export async function notifyStatus(userId, status, label) {
  const statusMap = {
    APPLIED: ["Application submitted", `${label} was marked as applied.`],
    INTERVIEW: ["Interview stage", `${label} moved to Interview. Prepare talking points.`],
    OFFER: ["Offer received", `Congratulations! ${label} resulted in an offer.`],
    REJECTED: ["Application closed", `${label} was marked rejected. Capture the learnings and keep going.`]
  };
  
  if (statusMap[status]) {
    const [title, message] = statusMap[status];
    await createNotification(userId, title, message);
  }
}

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await repository.getAll("notifications", { userId: req.user._id }, { createdAt: -1 });
  res.json({ notifications });
});

export const markRead = asyncHandler(async (req, res) => {
  const notification = await repository.getById("notifications", req.params.id);
  if (!notification || String(notification.userId) !== String(req.user._id)) throw httpError(404, "Notification not found");
  res.json({ notification: await repository.updateById("notifications", notification._id, { read: true }) });
});

import { Queue } from "bullmq";
import cron from "node-cron";
import IORedis from "ioredis";
import { env } from "../config/env.js";
import { repository } from "../services/repository.js";
import { syncInternshipsForProfile, regenerateMatches } from "../services/pipelineService.js";
import { createNotification } from "../controllers/notificationController.js";

export function startQueues() {
  if (!env.UPSTASH_REDIS_URL) return null;
  const connection = new IORedis(env.UPSTASH_REDIS_URL, { maxRetriesPerRequest: null });
  return new Queue("careerpilot-background", { connection });
}

export function startCronJobs() {
  cron.schedule("0 */6 * * *", async () => {
    try {
      await syncInternshipsForProfile(null);
    } catch (error) {
      console.warn("syncInternshipsJob failed:", error.message);
    }
  });

  cron.schedule("0 2 * * *", async () => {
    try {
      const profiles = await repository.getAll("profiles");
      for (const profile of profiles) {
        if (profile.resumeText) await regenerateMatches(profile.userId, profile);
      }
    } catch (error) {
      console.warn("recalculateMatchesJob failed:", error.message);
    }
  });

  cron.schedule("0 * * * *", async () => {
    try {
      const applications = await repository.getAll("applications");
      const now = Date.now();
      for (const app of applications) {
        const internship = await repository.getById("internships", app.internshipId);
        if (!internship) continue;
        const label = `${internship.title} at ${internship.company}`;
        if (internship.deadline && new Date(internship.deadline).getTime() - now <= 3 * 24 * 60 * 60 * 1000) {
          const message = `${label} closes soon.`;
          if (!(await repository.getOne("notifications", { userId: app.userId, message }))) {
            await createNotification(app.userId, "Deadline approaching", message);
          }
        }
        if (app.status === "APPLIED" && app.appliedAt && now - new Date(app.appliedAt).getTime() > 7 * 24 * 60 * 60 * 1000) {
          const message = `${label} has been applied for over 7 days.`;
          if (!(await repository.getOne("notifications", { userId: app.userId, message }))) {
            await createNotification(app.userId, "Follow-up reminder", message);
          }
        }
      }
    } catch (error) {
      console.warn("notifyUsersJob failed:", error.message);
    }
  });
}

import bcrypt from "bcryptjs";
import { dbState } from "../config/db.js";
import { env } from "../config/env.js";
import { seedInternships } from "../data/seedInternships.js";
import { repository } from "./repository.js";
import { seedMemoryData } from "./memoryStore.js";

export async function seedInitialData() {
  if (dbState.mode === "memory") {
    await seedMemoryData();
    return;
  }

  if (!env.SEED_SAMPLE_DATA) return;
  for (const internship of seedInternships) {
    await repository.upsert("internships", { title: internship.title, company: internship.company }, internship, internship);
  }

  const email = "demo@careerpilot.ai";
  let user = await repository.getOne("users", { email });
  if (!user) {
    user = await repository.create("users", {
      name: "Demo Student",
      email,
      password: await bcrypt.hash("Demo@12345", 10)
    });
  }
}

import bcrypt from "bcryptjs";
import { connectDatabase } from "../src/config/db.js";
import { seedInternships } from "../src/data/seedInternships.js";
import { repository } from "../src/services/repository.js";

await connectDatabase();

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

await repository.upsert(
  "profiles",
  { userId: user._id },
  { userId: user._id },
  {
    userId: user._id,
    skills: ["javascript", "react", "node.js", "mongodb", "git", "html", "communication", "problem solving"],
    projects: ["Built a React dashboard for application tracking."],
    experience: ["Worked as a web development intern."],
    education: ["Computer Science student."],
    preferences: { roles: ["frontend", "mern", "ai product"], location: "Remote", workMode: "Remote", stipendRange: "" },
    resumeText: "Demo Student\nSkills: JavaScript, React, Node.js, MongoDB, Git, HTML, Communication, Problem Solving\n\nProjects\nBuilt a React dashboard for application tracking.\n\nExperience\nWorked as a web development intern.\n\nEducation\nComputer Science student.",
    embedding: []
  }
);

for (const coll of ["matches", "applications", "resumeVersions", "notifications"]) {
  await repository.deleteWhere(coll, { userId: user._id });
}

console.log("Seeded demo@careerpilot.ai / Demo@12345");
process.exit(0);

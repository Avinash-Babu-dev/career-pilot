import { seedInternships } from "./seedInternships.js";

const extra = [
  ["React UI Intern", "PixelSprint", "Build component systems with React, Tailwind, accessibility, and testing.", ["react", "javascript", "tailwind", "testing", "css"], "Remote"],
  ["Node API Intern", "LedgerLoop", "Maintain Express REST APIs, write MongoDB queries, and document integrations.", ["node.js", "express", "mongodb", "rest", "api"], "Remote"],
  ["Python Data Intern", "InsightMile", "Clean datasets, write SQL, and prepare dashboards with Python analysis.", ["python", "sql", "data analysis", "excel"], "Mumbai"],
  ["Junior ML Intern", "ModelNest", "Prototype machine learning experiments and evaluate model metrics.", ["python", "machine learning", "data analysis"], "Remote"],
  ["DevOps Trainee", "CloudHarbor", "Support Docker deployments, AWS monitoring, and CI troubleshooting.", ["docker", "aws", "git", "problem solving"], "Chennai"],
  ["Full Stack Intern", "StackPilot", "Deliver React screens and Node services for workflow automation.", ["javascript", "react", "node.js", "express", "mongodb"], "Remote"],
  ["QA Automation Intern", "TestHive", "Write practical UI and API tests with clear bug reports.", ["testing", "javascript", "api", "communication"], "Noida"],
  ["UI Engineering Intern", "CanvasKit", "Implement polished HTML, CSS, Tailwind, and React interfaces.", ["html", "css", "tailwind", "react", "figma"], "Remote"],
  ["Cloud Engineering Intern", "InfraMint", "Assist AWS migrations, Docker packaging, and operational docs.", ["aws", "docker", "git", "communication"], "Bengaluru"],
  ["Product Design Intern", "FlowForge", "Research user needs, map journeys, and prototype in Figma.", ["figma", "ux research", "communication"], "Remote"]
].map(([title, company, description, skillsRequired, location], index) => ({
  title,
  company,
  description,
  skillsRequired,
  location,
  applyLink: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${title} ${company}`)}`,
  source: "Curated",
  deadline: new Date(Date.now() + (10 + index) * 24 * 60 * 60 * 1000),
  postedDate: new Date(Date.now() - index * 24 * 60 * 60 * 1000)
}));

export const internshipCatalog = [...seedInternships, ...extra];

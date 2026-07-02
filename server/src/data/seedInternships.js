const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

export const seedInternships = [
  {
    title: "Frontend Engineering Intern",
    company: "NovaLearn",
    description: "Build responsive React learning dashboards with Tailwind and REST APIs.",
    skillsRequired: ["javascript", "react", "html", "css", "tailwind", "git"],
    location: "Remote",
    applyLink: "https://internshala.com/internship/detail/frontend-engineering-intern",
    source: "Curated",
    deadline: daysFromNow(14),
    postedDate: new Date()
  },
  {
    title: "Backend Developer Intern",
    company: "SkillBridge Labs",
    description: "Create Node.js and Express APIs backed by MongoDB for hiring workflows.",
    skillsRequired: ["javascript", "node.js", "express", "mongodb", "api", "git"],
    location: "Bengaluru",
    applyLink: "https://www.linkedin.com/jobs/search/?keywords=Backend%20Developer%20Intern",
    source: "Curated",
    deadline: daysFromNow(18),
    postedDate: new Date()
  },
  {
    title: "AI Product Intern",
    company: "CareerCraft AI",
    description: "Analyze product feedback, write specs, and prototype AI-powered features.",
    skillsRequired: ["python", "machine learning", "data analysis", "communication", "problem solving"],
    location: "Remote",
    applyLink: "https://www.linkedin.com/jobs/search/?keywords=AI%20Product%20Intern",
    source: "Curated",
    deadline: daysFromNow(21),
    postedDate: new Date()
  },
  {
    title: "Full Stack MERN Intern",
    company: "ApplyFlow",
    description: "Ship full-stack MERN features across React, Node, Express, and MongoDB.",
    skillsRequired: ["javascript", "react", "node.js", "express", "mongodb", "rest"],
    location: "Hyderabad",
    applyLink: "https://internshala.com/internships/mern-stack-internship",
    source: "Curated",
    deadline: daysFromNow(12),
    postedDate: new Date()
  },
  {
    title: "UX Research Intern",
    company: "MapleWorks",
    description: "Run usability interviews, synthesize insights, and create Figma prototypes.",
    skillsRequired: ["figma", "ux research", "communication", "problem solving"],
    location: "Pune",
    applyLink: "https://www.linkedin.com/jobs/search/?keywords=UX%20Research%20Intern",
    source: "Curated",
    deadline: daysFromNow(25),
    postedDate: new Date()
  }
];

export const seedApplyLinks = Object.fromEntries(
  seedInternships.map((item) => [`${item.title}::${item.company}`, item.applyLink])
);

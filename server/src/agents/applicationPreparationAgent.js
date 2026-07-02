import { normalizeSkill } from "../utils/text.js";

const skillsHeadingRegex = /(^|\n)(\s*(technical skills|core skills|key skills|skill set|technologies|technical proficiencies|skills)\s*:?\s*)/im;
const otherHeadingRegex = /^(projects|experience|education|work experience|certifications|achievements|summary|objective)\b/im;

function pretty(skill) {
  if (skill === "node.js") return "Node.js";
  if (skill === "next.js") return "Next.js";
  return skill.replace(/\b\w/g, (char) => char.toUpperCase());
}

function tokenizeSkills(text) {
  return text
    .split(/[,|/;•\n]/)
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function reorderSkills(existingSkills, requiredSkills) {
  const existingNorm = existingSkills.map(normalizeSkill);
  const reordered = [];
  
  // First: matched skills (those that appear in both profile and required)
  for (const req of requiredSkills || []) {
    const reqNorm = normalizeSkill(req);
    const index = existingNorm.indexOf(reqNorm);
    if (index >= 0 && !reordered.some(s => normalizeSkill(s) === reqNorm)) {
      reordered.push(existingSkills[index]);
    }
  }
  
  // Second: remaining profile skills (preserve original order)
  for (const skill of existingSkills) {
    const skillNorm = normalizeSkill(skill);
    if (!reordered.some(s => normalizeSkill(s) === skillNorm)) {
      reordered.push(skill);
    }
  }
  
  return reordered;
}

export function generateResumeVariant(profile, internship) {
  const text = profile.resumeText || "";
  const required = internship.skillsRequired || [];
  const profileSkills = (profile.skills || []).map(normalizeSkill);
  const matchedSkills = required.filter((skill) => profileSkills.includes(normalizeSkill(skill)));
  const missingSkills = required.filter((skill) => !profileSkills.includes(normalizeSkill(skill)));
  const match = skillsHeadingRegex.exec(text);
  let content = text;

  if (match) {
    const start = match.index + match[1].length;
    const lines = text.slice(start).split(/\n/);
    const firstLine = lines[0];
    const headingMatch = firstLine.match(/^(\s*[^:]+:?\s*)/);
    const heading = headingMatch ? headingMatch[1].trim() : "Skills:";
    const inline = firstLine.includes(":") ? firstLine.split(":").slice(1).join(":").trim() : "";
    
    let endLine = 1;
    let originalSkillText = inline;
    
    if (!inline) {
      // Block format: skills on subsequent lines until blank line or next section
      const skillLines = [];
      while (endLine < lines.length && lines[endLine].trim() && !otherHeadingRegex.test(lines[endLine].trim())) {
        skillLines.push(lines[endLine].trim());
        endLine += 1;
      }
      originalSkillText = skillLines.join(", ");
    }
    
    const existingSkills = tokenizeSkills(originalSkillText);
    const reorderedSkills = reorderSkills(existingSkills, required);
    const replacement = `${heading.includes(":") ? heading : heading + ":"} ${reorderedSkills.join(", ")}`;
    
    content = `${text.slice(0, start)}${replacement}${lines.slice(endLine).length ? `\n${lines.slice(endLine).join("\n")}` : ""}`;
  } else {
    // No skills section found - insert one
    const existingSkills = profile.skills || [];
    const reorderedSkills = reorderSkills(existingSkills, required);
    const skillsLine = `Skills: ${reorderedSkills.join(", ")}`;
    const parts = text.split(/\n\n/);
    content = parts.length > 1 ? `${parts[0]}\n\n${skillsLine}\n\n${parts.slice(1).join("\n\n")}` : `${skillsLine}\n\n${text}`;
  }

  return {
    content,
    changeSummary: [
      `Reordered Skills section to highlight: ${matchedSkills.slice(0, 3).join(", ") || "your strongest skills"}.`,
      missingSkills.length ? `Skills to strengthen for this role: ${missingSkills.join(", ")}.` : "No major skill gaps detected for this role.",
      "Human approval required before submitting."
    ].filter(Boolean),
    matchedSkills,
    missingSkills,
    approved: false
  };
}

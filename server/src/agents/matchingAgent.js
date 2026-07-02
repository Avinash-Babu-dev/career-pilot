import { generateLocalText } from "../services/ollamaService.js";
import { normalizeSkill } from "../utils/text.js";

export async function scoreInternship(profile, internship) {
  const profileSkills = (profile.skills || []).map(normalizeSkill);
  const required = internship.skillsRequired || [];
  const matchedSkills = required.filter((skill) => profileSkills.includes(normalizeSkill(skill)));
  const missingSkills = required.filter((skill) => !profileSkills.includes(normalizeSkill(skill)));
  
  const skillScore = required.length > 0 
    ? Math.round((matchedSkills.length / required.length) * 80) 
    : 45;
  
  const roleBoost = (profile.preferences?.roles || []).some((role) =>
    `${internship.title} ${internship.description}`.toLowerCase().includes(String(role).toLowerCase())
  ) ? 10 : 0;
  
  const locationBoost =
    profile.preferences?.location &&
    String(internship.location || "").toLowerCase().includes(profile.preferences.location.toLowerCase())
      ? 10 : 0;
  
  const score = Math.min(100, skillScore + roleBoost + locationBoost);
  
  const fallback = `Matched ${matchedSkills.length} of ${required.length} required skills.${
    missingSkills.length ? ` Focus on: ${missingSkills.slice(0, 3).join(", ")}.` : " Strong skill alignment."
  }`;
  
  let reason = fallback;
  try {
    const prompt = `Explain this internship match in one sentence: score ${score}, matched ${matchedSkills.join(", ")}, missing ${missingSkills.join(", ")}.`;
    const aiReason = await generateLocalText(prompt);
    if (aiReason) reason = aiReason;
  } catch (error) {
    console.warn("Match reason generation failed, using fallback:", error.message);
  }
  
  return { score, matchedSkills, missingSkills, reason };
}

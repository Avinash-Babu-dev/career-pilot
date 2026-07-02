import { generateLocalText } from "../services/ollamaService.js";

export function buildSkillGapReport(match) {
  const missingSkills = match.missingSkills || [];
  return {
    internshipId: match.internshipId,
    missingSkills,
    priorities: missingSkills.map((skill, index) => {
      const priority = index < 2 ? "High" : "Medium";
      let suggestedAction = `Complete a ${skill} tutorial or mini-course on freeCodeCamp/YouTube.`;
      let miniProject = `Build a small project demonstrating ${skill} usage.`;
      
      try {
        // Best-effort LLM enhancement (non-blocking)
        generateLocalText(`Suggest a learning action for the skill: ${skill}`)
          .then(action => {
            if (action) suggestedAction = action;
          })
          .catch(() => {});
        
        generateLocalText(`Suggest a mini project idea for the skill: ${skill}`)
          .then(project => {
            if (project) miniProject = project;
          })
          .catch(() => {});
      } catch (error) {
        // Fallback already set
      }
      
      return {
        skill,
        priority,
        suggestedAction,
        miniProject
      };
    })
  };
}

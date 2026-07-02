export function buildAnalytics({ applications = [], matches = [], internships = [], profile = {} }) {
  const totalApplications = applications.length;
  const interviewOrOfferApps = applications.filter((app) => ["INTERVIEW", "OFFER"].includes(app.status));
  const offerApps = applications.filter((app) => app.status === "OFFER");
  
  const interviewRate = totalApplications > 0 
    ? Math.round((interviewOrOfferApps.length / totalApplications) * 100) 
    : 0;
  
  const offerRate = totalApplications > 0 
    ? Math.round((offerApps.length / totalApplications) * 100) 
    : 0;

  // Calculate match score effectiveness for applications
  const appliedIds = new Set(applications.map((app) => String(app.internshipId)));
  const appliedMatches = matches.filter((match) => appliedIds.has(String(match.internshipId)));
  const matchScoreEffectiveness = appliedMatches.length > 0
    ? Math.round(appliedMatches.reduce((sum, match) => sum + Number(match.score || 0), 0) / appliedMatches.length)
    : 0;

  // Top performing skills
  const skillCounts = new Map();
  const profileSkills = new Set((profile?.skills || []).map((skill) => skill.toLowerCase()));
  for (const internship of internships) {
    for (const skill of internship.skillsRequired || []) {
      const skillLower = skill.toLowerCase();
      if (profileSkills.has(skillLower)) {
        skillCounts.set(skill, (skillCounts.get(skill) || 0) + 1);
      }
    }
  }

  const topPerformingSkills = [...skillCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([skill, count]) => ({ skill, count }));

  const recommendationNote = matchScoreEffectiveness >= 70
    ? "Strong profile match. Focus on applying to high-score opportunities."
    : "Consider strengthening missing skills to improve match rates.";

  return {
    totalApplications,
    interviewRate,
    offerRate,
    matchScoreEffectiveness,
    topPerformingSkills,
    recommendationNote
  };
}

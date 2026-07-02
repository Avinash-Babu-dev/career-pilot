import { discoverInternships } from "../agents/discoveryAgent.js";
import { scoreInternship } from "../agents/matchingAgent.js";
import { seedApplyLinks } from "../data/seedInternships.js";
import { repository } from "./repository.js";

export async function syncInternshipsForProfile(profile = null) {
  const discovered = await discoverInternships(profile);
  const saved = [];
  
  for (const item of discovered) {
    try {
      const filter = { title: item.title, company: item.company };
      
      // Apply link repair if needed
      const applyLink = item.applyLink?.includes("example.com") && seedApplyLinks[`${item.title}::${item.company}`]
        ? seedApplyLinks[`${item.title}::${item.company}`]
        : item.applyLink;
      
      // Only on INSERT — never overlap with updateData
      const createData = {
        source: item.source ?? "Catalog",
        postedDate: item.postedDate ?? new Date()
      };
      
      // Always refreshed — never overlap with createData
      const updateData = {
        description: item.description,
        skillsRequired: item.skillsRequired,
        location: item.location,
        applyLink: applyLink,
        deadline: item.deadline,
        embedding: item.embedding ?? []
      };
      
      const result = await repository.upsert("internships", filter, createData, updateData);
      saved.push(result);
    } catch (err) {
      console.error(`Failed to upsert "${item.title}":`, err.message);
    }
  }
  
  return saved;
}

export async function regenerateMatches(userId, profile) {
  const internships = await repository.getAll("internships");
  const matches = [];
  for (const internship of internships) {
    const scored = await scoreInternship(profile, internship);
    matches.push(
      await repository.upsert(
        "matches",
        { userId, internshipId: internship._id },
        { userId, internshipId: internship._id },
        { userId, internshipId: internship._id, ...scored }
      )
    );
  }
  return matches.sort((a, b) => b.score - a.score);
}

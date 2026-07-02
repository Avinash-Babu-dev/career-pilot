import { env } from "../config/env.js";
import { internshipCatalog } from "../data/internshipCatalog.js";
import { seedInternships } from "../data/seedInternships.js";
import { extractSkills, normalizeSkill, stripHtml } from "../utils/text.js";
import { generateEmbedding } from "../services/ollamaService.js";

function keyFor(item) {
  return `${item.title}::${item.company}`.toLowerCase();
}

function relevanceScore(profile, internship) {
  const skills = (profile?.skills || []).map(normalizeSkill);
  const roles = profile?.preferences?.roles || [];
  const location = profile?.preferences?.location || "";
  const required = (internship.skillsRequired || []).map(normalizeSkill);
  const text = `${internship.title} ${internship.description}`.toLowerCase();
  const overlap = required.filter((skill) => skills.includes(skill)).length;
  const roleBoost = roles.some((role) => text.includes(String(role).toLowerCase())) ? 2 : 0;
  const locationBoost = location && String(internship.location || "").toLowerCase().includes(location.toLowerCase()) ? 1 : 0;
  return overlap * 2 + roleBoost * 2 + locationBoost;
}

async function fetchLiveInternships(profile) {
  if (!env.ENABLE_LIVE_DISCOVERY) return [];
  const term = profile?.preferences?.roles?.[0] || profile?.skills?.[0] || "developer";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const url = `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(term)}&limit=40`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return [];
    const data = await response.json();
    return (data.jobs || [])
      .filter((job) => /intern|graduate|trainee|junior|entry-level|apprentice/i.test(job.title || ""))
      .map((job) => {
        const description = stripHtml(job.description || "");
        return {
          title: job.title,
          company: job.company_name || "Unknown company",
          description,
          skillsRequired: extractSkills(`${job.title} ${description}`),
          location: job.candidate_required_location || "Remote",
          applyLink: job.url,
          source: "Remotive (live)",
          deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
          postedDate: job.publication_date ? new Date(job.publication_date) : new Date()
        };
      });
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

export async function discoverInternships(profile = null) {
  try {
    const hasSignal = Boolean(profile?.skills?.length || profile?.preferences?.roles?.length);
    if (!hasSignal) return seedInternships;

    const live = await fetchLiveInternships(profile);
    const deduped = new Map();
    for (const item of [...internshipCatalog, ...live]) deduped.set(keyFor(item), item);

    let ranked = [...deduped.values()]
      .map((item) => ({ item, score: relevanceScore(profile, item) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(({ item }) => item);

    if (!ranked.length) ranked = seedInternships;

    return Promise.all(
      ranked.map(async (item) => ({
        ...item,
        deadline: item.deadline || new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        postedDate: item.postedDate || new Date(),
        skillsRequired: item.skillsRequired?.length ? item.skillsRequired : extractSkills(`${item.title} ${item.description}`),
        embedding: await generateEmbedding(`${item.title}\n${item.description}`)
      }))
    );
  } catch (error) {
    console.warn("Discovery agent failed, falling back to seed internships:", error.message);
    return seedInternships;
  }
}

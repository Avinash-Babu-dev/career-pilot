export const knownSkills = [
  "javascript",
  "react",
  "node.js",
  "express",
  "mongodb",
  "python",
  "sql",
  "html",
  "css",
  "tailwind",
  "git",
  "api",
  "rest",
  "machine learning",
  "data analysis",
  "figma",
  "ux research",
  "communication",
  "problem solving",
  "typescript",
  "next.js",
  "docker",
  "aws",
  "testing",
  "excel"
];

export function normalizeSkill(skill = "") {
  return skill.toLowerCase().replace(/\s+/g, " ").trim();
}

export function uniqueStrings(values = []) {
  const seen = new Set();
  return values
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .filter((value) => {
      const key = normalizeSkill(value);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export function extractSkills(text = "") {
  const haystack = text.toLowerCase();
  return knownSkills.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(haystack);
  });
}

export function summarizeText(text = "", max = 220) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).trim()}...`;
}

export function parseListInput(value) {
  if (Array.isArray(value)) return uniqueStrings(value);
  return uniqueStrings(String(value || "").split(/[,|;\n]/));
}

export function stripHtml(html = "") {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(value = "resume") {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "resume";
}

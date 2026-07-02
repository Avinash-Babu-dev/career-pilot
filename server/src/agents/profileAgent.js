import pdfParse from "pdf-parse";
import { extractSkills, summarizeText, uniqueStrings } from "../utils/text.js";
import { generateEmbedding, generateLocalText } from "../services/ollamaService.js";

function sectionLines(text, labels) {
  return uniqueStrings(
    text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 4)
      .filter((line) => labels.some((label) => line.toLowerCase().includes(label)))
      .slice(0, 8)
  );
}

export async function parseResume(buffer) {
  const parsed = await pdfParse(buffer);
  const resumeText = String(parsed.text || "").replace(/\r/g, "").trim();
  const prompt = `Summarize this internship candidate profile in 2 concise sentences:\n\n${resumeText.slice(0, 3000)}`;
  const aiSummary = await generateLocalText(prompt);

  return {
    resumeText,
    summary: aiSummary || summarizeText(resumeText),
    skills: extractSkills(resumeText),
    projects: sectionLines(resumeText, ["project", "built", "developed"]),
    experience: sectionLines(resumeText, ["experience", "intern", "worked"]),
    education: sectionLines(resumeText, ["education", "university", "college", "school", "degree"]),
    embedding: await generateEmbedding(resumeText)
  };
}

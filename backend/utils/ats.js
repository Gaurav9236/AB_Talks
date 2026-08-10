// utils/ats.js — ATS scoring v2 — dynamic, never same answer
const TECH_KEYWORDS = ["javascript","react","node","express","mongodb","sql","python","java","dsa","algorithm","git","github","api","html","css","tailwind","next.js","typescript","aws","docker","kubernetes","agile","rest","c++","c ","firebase","redux"];
const ACTION_VERBS = ["built","developed","designed","implemented","created","optimized","led","managed","achieved","improved","deployed","launched","engineered","automated","integrated","delivered"];
const SECTIONS = ["education","experience","projects","skills","certifications","achievements","summary","objective"];

export function calculateATS(text, trackId = "webdev") {
  const lower = text.toLowerCase();
  const suggestions = [];
  const strengths = [];
  const missingKeywords = [];
  const words = text.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // 1. Contact (0-20)
  let contact = 0;
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
  const hasPhone = /(\+91[\s-]?)?[6-9]\d{9}|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/.test(text);
  const hasLinkedIn = lower.includes("linkedin.com");
  const hasGithub = lower.includes("github.com");
  if (hasEmail) contact += 7; else suggestions.push("Add your email address (e.g., you@gmail.com)");
  if (hasPhone) contact += 5; else suggestions.push("Add phone number with country code");
  if (hasLinkedIn) contact += 4; else suggestions.push("Add LinkedIn profile link");
  if (hasGithub) contact += 4; else suggestions.push("Add GitHub portfolio link");
  if (contact >= 15) strengths.push("Contact block is complete — recruiter can reach you");
  else if (contact >= 8) suggestions.push("Complete your contact block for better reachability");

  // 2. Sections (0-25)
  let foundSections = 0;
  const foundList = [];
  for (const s of SECTIONS) {
    const re = new RegExp(`\\b${s}\\b`, "i");
    if (re.test(lower)) { foundSections++; foundList.push(s); }
  }
  let sections = Math.min(25, foundSections * 4 + (foundList.includes("education") && foundList.includes("skills") ? 3 : 0));
  // bonus for projects + experience
  if (foundList.includes("projects") && foundList.includes("experience")) sections = Math.min(25, sections + 3);
  if (foundSections >= 5) strengths.push(`Well-structured — found ${foundSections} key sections`);
  else if (foundSections >= 3) suggestions.push(`Add: ${SECTIONS.filter(s=>!foundList.includes(s)).slice(0,3).join(", ")} sections`);
  else suggestions.push("Resume needs clear sections — add Education, Projects, Skills, Experience");
  if (!foundList.includes("education")) missingKeywords.push("Missing: Education");
  if (!foundList.includes("skills")) missingKeywords.push("Missing: Skills");
  if (!foundList.includes("projects")) missingKeywords.push("Missing: Projects");

  // 3. Keywords (0-25) — track aware
  const trackKeywordsMap = {
    dsa: ["dsa","algorithm","data structure","leetcode","array","tree","graph","dynamic programming","hash"],
    ai: ["python","machine learning","ai","tensorflow","pytorch","numpy","pandas","deep learning","nlp"],
    mobile: ["android","ios","flutter","react native","kotlin","swift","mobile","firebase","dart"],
    webdev: ["javascript","react","node","express","mongodb","html","css","api","tailwind","typescript"]
  };
  const trackKeywords = trackKeywordsMap[trackId] || trackKeywordsMap.webdev;
  let foundTrack = 0, foundTech = 0;
  for (const k of trackKeywords) {
    if (lower.includes(k)) foundTrack++;
    else missingKeywords.push(k);
  }
  for (const k of TECH_KEYWORDS) {
    if (lower.includes(k)) foundTech++;
  }
  // More granular: track keywords weight 12, tech keywords 13
  const trackScore = Math.round((foundTrack / trackKeywords.length) * 13);
  const techScore = Math.min(12, Math.round((foundTech / 10) * 12));
  let keywords = trackScore + techScore;
  keywords = Math.min(25, keywords);
  if (foundTrack >= Math.ceil(trackKeywords.length * 0.6) && foundTech >= 6) strengths.push("Strong keyword match for "+trackId+" roles");
  else if (foundTrack < 3) suggestions.push(`Add ${trackId.toUpperCase()} keywords: ${trackKeywords.filter(k=>!lower.includes(k)).slice(0,3).join(", ")}`);
  else suggestions.push(`Add 2-3 more relevant keywords — currently ${foundTrack}/${trackKeywords.length} for your track`);

  // 4. Formatting & Length (0-15)
  let formatting = 15;
  if (wordCount < 80) { formatting -= 6; suggestions.push("Resume too short — aim 300-600 words (currently ~"+wordCount+")"); }
  else if (wordCount < 180) { formatting -= 3; suggestions.push("Add more detail — aim 350+ words (now ~"+wordCount+")"); }
  else if (wordCount > 900) { formatting -= 3; suggestions.push("Too long — keep to 1 page / 600-700 words (now ~"+wordCount+")"); }
  else if (wordCount >= 300 && wordCount <= 700) strengths.push("Ideal length — recruiter-friendly");

  // bullet detection fixed
  const bulletLines = (text.match(/^[ \t]*[•\-\*\u2022]\s/mg) || []).length + (text.match(/\n[ \t]*[-*]\s/g) || []).length;
  const bulletCount = bulletLines || (text.match(/•/g)||[]).length;
  if (bulletCount >= 6) { strengths.push("Great bullet formatting"); }
  else if (bulletCount >= 3) { /* ok */ }
  else { formatting -= 3; suggestions.push("Use bullet points (• or -) for achievements — helps ATS parse"); }

  // structure: check for dates, caps
  const hasDates = /\b(20\d{2}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/.test(text);
  if (!hasDates) { formatting -= 1; suggestions.push("Add dates for education/experience (e.g., 2022-2026)"); }
  const caps = (text.match(/\b[A-Z][a-z]+\b/g) || []).length;
  if (caps < 12) formatting -= 1;
  formatting = Math.max(2, Math.min(15, formatting));

  // 5. Impact & Action verbs (0-15)
  let verbsFound = 0;
  for (const v of ACTION_VERBS) if (lower.includes(v)) verbsFound++;
  let impact = 5; // base
  impact += Math.min(6, Math.round((verbsFound / 5) * 6));
  const hasNumbers = /\d+%|\d+\s*(users|projects|stars|commits|ms|sec)|increased|improved|reduced/i.test(text);
  if (hasNumbers) { impact += 4; strengths.push("Quantified impact with numbers — stands out"); }
  else { suggestions.push("Add numbers: e.g., 'Improved load time by 40%' or 'Built 5 projects'"); }
  if (verbsFound >= 5) strengths.push("Strong action verbs ("+verbsFound+" found)");
  else if (verbsFound < 2) suggestions.push("Use action verbs: Built, Developed, Implemented, Optimized...");
  // bonus for links
  if ((text.match(/https?:\/\//g)||[]).length >= 2) impact += 1;
  impact = Math.max(3, Math.min(15, impact));

  // Overall is sum out of 100 (20+25+25+15+15)
  let overall = Math.round(contact + sections + keywords + formatting + impact);
  // word-count bonus: very short resumes penalized more naturally via formatting, but add bonus for ideal length
  if (wordCount >= 300 && wordCount <= 700) overall += 3;
  if (wordCount > 700 && wordCount <= 900) overall += 1;
  // small length jitter to avoid identical scores for different content lengths
  const lengthJitter = Math.min(2, Math.floor((text.length % 50) / 25));
  overall += lengthJitter;
  overall = Math.min(96, Math.max(18, overall));

  // ensure diversity: unique vocab boosts slightly
  const uniqTokens = new Set(lower.match(/\b[a-z]{4,}\b/g) || []).size;
  if (uniqTokens > 80 && overall < 78) overall += 2;
  if (uniqTokens < 35 && overall > 50) overall -= 2;

  const uniqSug = [...new Set(suggestions)].slice(0, 5);
  const uniqStrengths = [...new Set(strengths)].slice(0, 4);
  const uniqMissing = [...new Set(missingKeywords)].slice(0, 6);

  return {
    contact, sections, keywords, formatting, length: impact,
    overall,
    suggestions: uniqSug,
    strengths: uniqStrengths,
    missingKeywords: uniqMissing,
    meta: { wordCount, bulletCount, foundSections, foundTrack, foundTech, verbsFound }
  };
}

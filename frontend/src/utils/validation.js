// utils/validation.js
export const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v || "").trim());
export const isValidPassword = (v) => (v || "").length >= 6;
export const isValidGithub = (v) => /^https?:\/\/(www\.)?github\.com\/.+/.test((v || "").trim());
export const isValidLinkedin = (v) => /^https?:\/\/(www\.)?linkedin\.com\/.+/.test((v || "").trim());

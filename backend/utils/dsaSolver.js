// utils/dsaSolver.js — Problem metadata & safe judge entrypoint (no eval/new Function in server process).
import { DSA_QUESTIONS } from "./dsa.js";

function starterFor(q) {
  const fnMap = {
    1: "function twoSum(nums, target) {\n  // return indices\n}",
    2: "function isValid(s) {\n  // return true/false\n}",
    5: "function isPalindrome(s) {\n  // return true/false\n}",
    9: "function search(nums, target) {\n  // return index\n}",
  };
  const starter = fnMap[q.day] || `function solve(input) {\n  // TODO: implement for ${q.title}\n}`;
  return {
    javascript: `// ${q.title} - ${q.difficulty}\n// ${q.topic}\n${starter}\n\n// Example: ${q.example}`,
    python: `# ${q.title}\ndef solve(data):\n    # TODO\n    pass`,
  };
}

function testsFor(q) {
  const base = q.example || "";
  const [inputPart, expectedPart] = base.split("→").map((s) => s.trim());
  return [
    { input: inputPart || "Sample", expected: expectedPart || "Expected" },
  ];
}

export function enrichDSA(q) {
  return { ...q, starterCode: starterFor(q), testCases: testsFor(q) };
}

export function getEnriched(day) {
  const q = DSA_QUESTIONS.find((x) => x.day === day);
  return q ? enrichDSA(q) : null;
}

// Phase 0 security cleanup: removed unsafe `new Function()` execution inside the main server process.
// Full isolated execution engine (Judge0 / child-process sandbox) will be implemented in Phase 2.
export async function runJudge(_day, _code, _language) {
  return {
    unavailable: true,
    passed: 0,
    total: 0,
    results: [],
    message: "Isolated code execution engine is being upgraded in Phase 2 (in-process eval removed for security).",
  };
}

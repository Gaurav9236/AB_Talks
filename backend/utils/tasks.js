// utils/tasks.js — challenge curriculum + tracks + profile/challenge builders.
export const TRACKS = [
  { id: "webdev", name: "Web Development", emoji: "🌐", color: "#f59e0b" },
  { id: "ai", name: "AI & Machine Learning", emoji: "🤖", color: "#84cc16" },
  { id: "mobile", name: "Mobile Development", emoji: "📱", color: "#0ea5e9" },
  { id: "dsa", name: "DSA & Problem Solving", emoji: "🧩", color: "#d946ef" },
];

export const TOTAL_DAYS = 60;

const taskLibrary = [
  {
    title: "Set up your project",
    brief: "Create a fresh repo and get a hello-world deployed so your foundation is solid.",
    goal: "A live URL that says hello and a repo with a clean README.",
    steps: ["Initialise a repo", "Add a README", "Deploy hello-world", "Post the link on LinkedIn"],
    mins: 40,
  },
  {
    title: "Build a landing section",
    brief: "Design a hero section for your app idea — headline, subtext, CTA.",
    goal: "A responsive hero that looks good on your phone.",
    steps: ["Sketch layout", "Write headline", "Build mobile-first", "Commit + screenshot"],
    mins: 50,
  },
  {
    title: "Add a component",
    brief: "Break your UI into a reusable component rendered with different data.",
    goal: "One reusable component powering multiple views.",
    steps: ["Find a repeating pattern", "Extract a component", "Pass props", "Commit"],
    mins: 45,
  },
];

export function trackOf(id) {
  return TRACKS.find((t) => t.id === id) || TRACKS[0];
}

export function currentDayFor(startedAt) {
  const ms = Date.now() - new Date(startedAt).getTime();
  const d = Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
  return Math.min(Math.max(d, 1), TOTAL_DAYS);
}

function computeStreaks(subDays, currentDay) {
  let longest = 0, run = 0;
  for (let d = 1; d <= currentDay; d++) {
    if (subDays.has(d)) { run++; longest = Math.max(longest, run); }
    else run = 0;
  }
  let current = 0;
  const start = subDays.has(currentDay) ? currentDay : currentDay - 1;
  for (let d = start; d >= 1; d--) {
    if (subDays.has(d)) current++; else break;
  }
  return { longest, current };
}

export function buildProfile(user, submissions) {
  const subDays = new Set(submissions.map((s) => s.day));
  const currentDay = currentDayFor(user.startedAt);
  const { longest, current } = computeStreaks(subDays, currentDay);
  const completed = submissions.length;
  return {
    id: user._id,
    name: user.name,
    handle: user.handle,
    college: user.college,
    bio: user.bio,
    track: trackOf(user.trackId),
    githubUrl: user.githubUrl,
    linkedinUrl: user.linkedinUrl,
    startedAt: user.startedAt,
    currentDay,
    completed,
    currentStreak: current,
    longestStreak: longest,
    percent: Math.round((completed / TOTAL_DAYS) * 100),
    emptyProfile: !user.college && !user.bio,
  };
}

export function buildChallenge(user, submissions) {
  const subMap = new Map(submissions.map((s) => [s.day, s]));
  const currentDay = currentDayFor(user.startedAt);
  const days = [];
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const lib = taskLibrary[(d - 1) % taskLibrary.length];
    const sub = subMap.get(d);
    let status = "locked";
    if (sub) status = "completed";
    else if (d < currentDay) status = "missed";
    else if (d === currentDay) status = "today";
    days.push({
      day: d,
      title: `Day ${d}: ${lib.title}`,
      brief: lib.brief,
      goal: lib.goal,
      steps: lib.steps,
      estimateMins: lib.mins,
      status,
      proof: sub ? { github: sub.githubUrl, linkedin: sub.linkedinUrl } : null,
    });
  }
  return days;
}

export function slugifyHandle(name, email) {
  const base =
    name.trim().toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "") ||
    email.split("@")[0].toLowerCase();
  return base.slice(0, 24);
}

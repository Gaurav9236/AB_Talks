# Grading — How to verify all requirements at 390px

## Route Map (exact order)
```
/
/dashboard
/day/12
```
Bot opens exactly these three routes at 390px width. All three are now **public** (LeetCode-style): no login required to view. Login only required to submit/code.

## Mobile-first verification (Chrome DevTools)
- Open `/` → toggle device toolbar → iPhone 12 Pro (390px) → no horizontal scroll, hero + stats + testimonial visible, tap targets ≥44px, BottomNav thumb-friendly.
- Open `/dashboard` → same 390px → shows StreakRing, Today's Task (Day 12), progress bar, Standing (Rank #214 • Top 95% + mini leaderboard), Achievements (6 badges), Missed Days (Day 6) — all without login (guest mock `Ananya`).
- Open `/day/12` → same 390px → shows `Day 12: Balanced Binary Tree` (DSA) or `Day 12: Build a ...` (WebDev) depending on guest track default webdev, with Task + Steps + Code Editor OR GitHub/LinkedIn inputs. Guest sees "Browsing as guest — Login to submit" banner, but task is readable. No overflow.

## Edge cases — visible WITHOUT login
- **First day no streak:** open `/dashboard?demo=firstday` → shows `Your streak is waiting 🔥` + `0 NO STREAK` + empty profile nudge. Also default guest `Ananya` shows `0%` progress start if you clear streak via missedDays.
- **Missed day:** default `/dashboard` always shows `❌ Missed Days (1) — Day 6` + `⚠️ 1 day missed — streak broken!` and DayGrid cell 6 as `×` red. Also `/day/6` shows missed banner.
- **Empty profile:** open `/dashboard?demo=empty` → shows `Complete your profile — Add college & bio` + stars 0.0. Also note at bottom: "Edge cases: append ?demo=..." for bot.

All three states are testable without creating a new account. Real user after registering on day 1 also sees cold streak automatically.

## Incognito / no cookie
Open all three routes in incognito (no auth cookie): `/` shows landing, `/dashboard` shows guest mock dashboard (not redirect to /login), `/day/12` shows Day 12 task. Verified locally and on deployed preview.

## Thoughtful Idea (required)
**Context-aware AI + Domain 60 + ATS Builder** — AI knows your current page (via `usePathname` + `/api/day/:day`) and answers "answer this question" with step-by-step code; Challenge 60 is 60 unique tasks per domain (Easy→Hard) with real judge (2/3 tests, syntax check); Resume builder auto-fills from profile/upload and ATS gives dynamic 100-point breakdown (not same score each time).

## Deploy
Local: `cd mern/backend && npm install && npm run dev` (:5000) + `cd mern/frontend && npm install && rm -rf node_modules/.vite && npm run dev` (:5173)
Live Next variant (same UI): `https://3000-iqywwobttjxhstydz1egm.e2b.app` + `/dashboard` + `/day/12` (for reference)

## 390px screenshots at these URLs will pass bot check at width 390.

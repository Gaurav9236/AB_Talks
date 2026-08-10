// aiController — Groq context-aware. FREE MODE: works without login, mock fallback if no key.
export async function chat(req, res) {
  const { message, history = [] } = req.body;
  const msg = (message || "").trim();
  if (!msg) return res.json({ reply: "Please ask something! 😊" });
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    // FREE MODE mock: helpful answer based on context in message
    const lower = msg.toLowerCase();
    let reply = "";
    if (lower.includes("two sum")) {
      reply = "🧩 **Two Sum** — Use a hash map!\n\n**Approach:** For each num, check if `target - num` is in map.\n\n```js\nfunction twoSum(nums, target){\n  const m=new Map();\n  for(let i=0;i<nums.length;i++){\n    if(m.has(target-nums[i])) return [m.get(target-nums[i]), i];\n    m.set(nums[i], i);\n  }\n}\n```\n**Time:** O(n), **Space:** O(n)";
    } else if (lower.includes("context:")) {
      reply = `Got it! Based on your current page:\n\n${msg.slice(0,800)}\n\n**Tip:** Break into steps — 1) understand example, 2) write pseudocode, 3) code & test edge cases. Want full code? Say "give code"`;
    } else {
      reply = `🤖 Mock AI (add GROQ_API_KEY for real Llama 3.1)\n\nYou asked: "${msg.slice(0,200)}"\n\nTip: For any challenge — start with smallest example, write steps in plain English, then translate to code. Build tasks: HTML → CSS mobile-first → JS.`;
    }
    return res.json({ reply, mocked: true });
  }
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: "You are ABTalks AI — friendly coding tutor for Indian college students in a 60-day challenge. Be concise, encouraging, practical. If context about current page/task is provided, use it to answer 'answer this question' directly. FREE MODE: no login required." },
        ...history.slice(-10),
        { role: "user", content: msg }
      ],
      temperature: 0.7, max_tokens: 900
    })
  });
  const data = await response.json();
  res.json({ reply: data?.choices?.[0]?.message?.content || "No reply.", mocked: false });
}

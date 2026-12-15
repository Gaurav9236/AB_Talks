// aiController — Groq context-aware with smart fallback.
const CANDIDATE_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
];
const GROQ_TIMEOUT_MS = 15000;

function generateSmartFallback(msg) {
  const lower = msg.toLowerCase();
  if (lower.includes("two sum")) {
    return "🧩 **Two Sum Solution**\n\n**Approach:** Use a hash map to store `target - num`.\n\n```javascript\nfunction twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) {\n      return [map.get(complement), i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}\n```\n**Time Complexity:** O(n)\n**Space Complexity:** O(n)";
  }
  if (lower.includes("reverse linked list")) {
    return "🧩 **Reverse Linked List**\n\n```javascript\nfunction reverseList(head) {\n  let prev = null;\n  let curr = head;\n  while (curr) {\n    let next = curr.next;\n    curr.next = prev;\n    prev = curr;\n    curr = next;\n  }\n  return prev;\n}\n```\n**Time:** O(n), **Space:** O(1)";
  }
  if (lower.includes("context:") || lower.includes("task") || lower.includes("day")) {
    return `💡 **Task Guide & Solution**\n\nBased on your current challenge:\n\n1. **Core Concept:** Break down into 3 milestones: setup structure, implement logic, test edge cases.\n2. **Best Practice:** Keep components modular and test at 390px mobile view.\n3. **Need exact code?** Ask: *"give full solution code"* or ask a specific doubt!`;
  }
  return `🤖 **ABTalks AI Tutor**\n\n"${msg.slice(0, 160)}"\n\n**Quick Tips:**\n- **Web Dev:** Build mobile-first (CSS Flexbox/Grid at 390px), handle loading/error states.\n- **DSA:** Start with brute force, identify repeated work, optimize with Hash Map or Two Pointers.\n\nAsk me anything specific about your task! ✨`;
}

export async function chat(req, res) {
  const { message, history = [] } = req.body;
  const msg = (message || "").trim();
  if (!msg) return res.json({ reply: "Please ask something! 😊" });

  const apiKey = (process.env.GROQ_API_KEY || "").trim();
  let lastError = "";

  if (apiKey) {
    for (const model of CANDIDATE_MODELS) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);
      try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "system",
                content:
                  "You are ABTalks AI — a friendly, expert coding tutor for Indian college students in a 60-day challenge. Be concise, practical, encouraging, and provide clean code examples when asked.",
              },
              ...history.slice(-8),
              { role: "user", content: msg },
            ],
            temperature: 0.7,
            max_tokens: 900,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const reply = data?.choices?.[0]?.message?.content;
          if (reply) {
            return res.json({ reply, mocked: false, model });
          }
          lastError = `Empty response from ${model}`;
        } else {
          const errBody = await response.text().catch(() => "");
          lastError = `HTTP ${response.status} from ${model}`;
          console.warn(`Groq model ${model} failed (${response.status}):`, errBody.slice(0, 200));
        }
      } catch (err) {
        lastError = err.name === "AbortError" ? `Timeout after ${GROQ_TIMEOUT_MS}ms` : err.message;
        console.warn(`Groq model ${model} failed:`, lastError);
      } finally {
        clearTimeout(timer);
      }
    }
  } else {
    lastError = "GROQ_API_KEY not configured";
  }

  // Graceful fallback if no API key or all models fail
  const fallbackReply = generateSmartFallback(msg);
  res.json({ reply: fallbackReply, mocked: true, fallbackReason: lastError || "Groq unavailable" });
}

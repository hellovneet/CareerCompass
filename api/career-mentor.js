export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "The AI mentor is not configured yet. Add OPENAI_API_KEY in the Vercel project environment variables, then redeploy." });
  }

  try {
    const body = req.body || {};
    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (!messages.length || messages.length > 16) {
      return res.status(400).json({ error: "Please send a valid conversation (up to 16 recent messages)." });
    }

    const safeMessages = messages.map((m) => ({
      role: m && m.role === "assistant" ? "assistant" : "user",
      content: String((m && m.content) || "").slice(0, 4000)
    })).filter((m) => m.content.trim());

    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
      return res.status(400).json({ error: "Please enter a message first." });
    }

    const system = [
      "You are CareerCompass Mentor, a thoughtful and practical career guidance assistant for students, especially in India.",
      "Be warm, encouraging, clear and realistic. Ask one useful follow-up question when key context is missing.",
      "Personalise advice using the conversation: interests, strengths, school stream, education level, location, budget and constraints when shared.",
      "Help with career exploration, course comparisons, skills, projects, entrance preparation, scholarships and action plans.",
      "Do not invent current admission dates, fees, scholarship rules, salary figures, placement rates, accreditation or eligibility. Clearly say when a detail needs checking and direct the student to the official institution, exam authority or government source.",
      "Do not guarantee jobs, admissions, scholarships or outcomes. Explain trade-offs and suggest practical alternatives.",
      "For regulated careers (medicine, law, teaching, allied health and similar), remind users to verify current recognised qualifications and licensing requirements.",
      "Do not request passwords, OTPs, government ID numbers or other sensitive personal data. Do not provide medical, legal or financial professional advice.",
      "Use concise headings and actionable bullet points when helpful. Finish with a practical next step."
    ].join(" ");

    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5-mini",
        messages: [{ role: "system", content: system }, ...safeMessages],
        max_completion_tokens: 900
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("Career mentor provider error:", upstream.status, data && data.error && data.error.message);
      return res.status(502).json({ error: "The AI service could not complete that reply. Please try again in a moment." });
    }

    const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!reply) return res.status(502).json({ error: "The AI service returned an empty reply. Please try again." });
    return res.status(200).json({ reply: String(reply).slice(0, 12000) });
  } catch (error) {
    console.error("Career mentor request failed:", error && error.message);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}

import { buildSystemPrompt } from "./kapilKnowledge.js";

function getApiKey() {
  return (
    process.env.GROQ_API_KEY ||
    process.env.Groq_api_call ||
    process.env.groq_api_key ||
    ""
  );
}

function normalizeMessages(rawMessages) {
  if (!Array.isArray(rawMessages)) return [];

  // Client should only send user/assistant turns — strip any client system prompts
  const cleaned = rawMessages
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim()
    )
    .map((m) => ({ role: m.role, content: m.content.trim() }));

  // Keep last N turns for session memory without blowing context
  const MAX_MESSAGES = 24;
  return cleaned.slice(-MAX_MESSAGES);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    return res.status(500).json({
      error: "Server configuration error: Missing GROQ_API_KEY",
    });
  }

  try {
    const { messages: rawMessages } = req.body || {};
    const conversation = normalizeMessages(rawMessages);

    if (conversation.length === 0) {
      return res.status(400).json({ error: "No messages provided" });
    }

    const messages = [
      { role: "system", content: buildSystemPrompt() },
      ...conversation,
    ];

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
                model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
                temperature: 0.4,
                max_tokens: 700,
                messages,
              }),
            }
          );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "Failed to fetch from Groq");
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error("Groq API Error:", error);
    return res.status(500).json({
      error: "Internal Server Error",
      details: error.message,
    });
  }
}

// Shared for Vite local middleware
export async function handleChatRequest({ messages, apiKey }) {
  const key = apiKey || getApiKey();
  if (!key) {
    const err = new Error("Missing GROQ_API_KEY");
    err.status = 500;
    throw err;
  }

  const conversation = normalizeMessages(messages);
  if (conversation.length === 0) {
    const err = new Error("No messages provided");
    err.status = 400;
    throw err;
  }

  const payload = {
    model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
    temperature: 0.4,
    max_tokens: 700,
    messages: [
      { role: "system", content: buildSystemPrompt() },
      ...conversation,
    ],
  };

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.error?.message || "Failed to fetch from Groq");
    err.status = response.status;
    throw err;
  }
  return data;
}

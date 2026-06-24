import OpenAI from "openai";
import { buildSystemPrompt } from "./promptTemplates.js";
import { buildPlayerContext } from "./contextBuilder.js";

// Single OpenAI client instance, lazily constructed so the module can be
// imported (e.g. in tests) without an API key set.
let client;
const getClient = () => {
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
};

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

/**
 * Generates an AI coach reply for a single turn.
 *
 * @param {Object} params
 * @param {string} params.userId - athlete asking the question (for context lookup)
 * @param {string} params.intent - one of INTENT_PROMPTS keys, drives the system prompt
 * @param {Array<{role: 'user'|'assistant', content: string}>} params.history - prior turns
 * @param {string} params.message - the new user message
 * @returns {Promise<{ reply: string, tokensUsed: number, contextUsed: boolean }>}
 */
export const getCoachReply = async ({ userId, intent, history = [], message }) => {
  const { summaryText, hasData } = await buildPlayerContext(userId);

  const systemPrompt = `${buildSystemPrompt(intent)}\n\n--- ATHLETE CONTEXT ---\n${summaryText}\n--- END CONTEXT ---`;

  const messages = [
    { role: "system", content: systemPrompt },
    ...history.map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: message },
  ];

  const completion = await getClient().chat.completions.create({
    model: MODEL,
    messages,
    temperature: 0.6,
    max_tokens: 700,
  });

  const reply = completion.choices[0]?.message?.content?.trim() || "";
  const tokensUsed = completion.usage?.total_tokens ?? null;

  return { reply, tokensUsed, contextUsed: hasData };
};

// Generates a short, human-friendly title for a new conversation based on
// its first message — used purely for the conversation list UI.
export const generateConversationTitle = async (firstMessage) => {
  try {
    const completion = await getClient().chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: "Summarize the user's message into a 3-6 word conversation title. Respond with only the title, no quotes.",
        },
        { role: "user", content: firstMessage },
      ],
      max_tokens: 20,
      temperature: 0.3,
    });
    return completion.choices[0]?.message?.content?.trim().replace(/^"|"$/g, "") || "New conversation";
  } catch {
    return "New conversation";
  }
};

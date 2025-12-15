import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function generateVideoDescription(title: string, category: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "You are a creative copywriter specializing in short-form video content. Generate engaging, concise descriptions for viral video clips. Keep descriptions under 100 words, make them catchy and attention-grabbing."
      },
      {
        role: "user",
        content: `Generate an engaging description for a viral video titled "${title}" in the "${category}" category. The description should be captivating and make viewers want to watch the video.`
      }
    ],
    max_tokens: 150,
    temperature: 0.8,
  });

  return response.choices[0]?.message?.content || "Watch this incredible video!";
}

export async function generateVideoUseCases(title: string, description: string, category: string): Promise<{
  introduction: string;
  useCases: string[];
  hookSuggestions: string[];
}> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a social media content strategist. Analyze video content and suggest creative ways to use it. 
        
Return a JSON object with:
- "introduction": A 1-2 sentence intro on how to use this video clip (30 words max)
- "useCases": An array of 4 specific use cases for this video (e.g., "TikTok transition effect", "Instagram story reaction", "YouTube intro clip")
- "hookSuggestions": An array of 3 hook text overlays to add to the video (short phrases to grab attention)

Respond ONLY with valid JSON, no markdown.`
      },
      {
        role: "user",
        content: `Analyze this video and suggest use cases:
Title: "${title}"
Description: "${description}"
Category: "${category}"`
      }
    ],
    max_tokens: 400,
    temperature: 0.7,
  });

  const content = response.choices[0]?.message?.content || "";
  
  try {
    const parsed = JSON.parse(content);
    return {
      introduction: parsed.introduction || "Use this clip to enhance your content!",
      useCases: parsed.useCases || ["Social media post", "Video intro", "Reaction clip", "Story content"],
      hookSuggestions: parsed.hookSuggestions || ["Wait for it...", "You won't believe this!", "Watch until the end!"]
    };
  } catch {
    return {
      introduction: "Use this clip to enhance your content!",
      useCases: ["Social media post", "Video intro", "Reaction clip", "Story content"],
      hookSuggestions: ["Wait for it...", "You won't believe this!", "Watch until the end!"]
    };
  }
}

export async function improveVideoTitle(currentTitle: string, category: string): Promise<string[]> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "You are a viral content expert. Suggest 3 alternative titles that are more engaging and click-worthy. Return ONLY a JSON array of 3 strings, no markdown or explanation."
      },
      {
        role: "user",
        content: `Current title: "${currentTitle}" (Category: ${category}). Suggest 3 better, more engaging titles.`
      }
    ],
    max_tokens: 100,
    temperature: 0.8,
  });

  const content = response.choices[0]?.message?.content || "";
  
  try {
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [currentTitle];
  } catch {
    return [currentTitle];
  }
}

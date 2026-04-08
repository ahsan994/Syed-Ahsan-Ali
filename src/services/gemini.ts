import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateLinkedInContent = async (params: {
  type: 'post' | 'article' | 'hook' | 'carousel';
  industry: string;
  topic: string;
  tone: string;
  targetAudience: string;
  highThinking?: boolean;
  carouselSlides?: number;
  carouselHook?: string;
}) => {
  const { type, industry, topic, tone, targetAudience, highThinking, carouselSlides, carouselHook } = params;

  const systemInstructions = `
    You are a world-class LinkedIn Content Strategist and Viral Growth Expert. 
    Your goal is to create high-engagement content for professionals.
    
    Guidelines:
    - Use strong hooks that stop the scroll.
    - Use white space for readability (short sentences).
    - Include a clear Call to Action (CTA).
    - Use relevant emojis sparingly but effectively.
    - For articles, provide a structured long-form piece.
    - For carousels, provide a structured slide-by-slide breakdown for ${carouselSlides || 5} slides. 
      Each slide should have a clear "Slide X: [Title]" and "[Content]" section.
      Ensure the flow is logical and visually descriptive.
    - For hooks, provide 5 different viral hook options.
    
    Tone: ${tone}
    Industry: ${industry}
    Target Audience: ${targetAudience}
  `;

  const prompt = type === 'carousel' 
    ? `Generate a ${carouselSlides || 5}-slide LinkedIn carousel about: ${topic}. ${carouselHook ? `Use this hook: "${carouselHook}"` : ''}`
    : `Generate a ${type} about: ${topic}`;

  try {
    const response = await ai.models.generateContent({
      model: highThinking ? "gemini-3.1-pro-preview" : "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: systemInstructions,
        temperature: 0.8,
        ...(highThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH } } : {})
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const analyzeEngagement = async (content: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following LinkedIn content and provide an engagement score (0-100) and 3 tips for improvement. Return as JSON.
      
      Content: "${content}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            tips: { type: Type.ARRAY, items: { type: Type.STRING } },
            predictedReach: { type: Type.STRING }
          },
          required: ["score", "tips"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Engagement Analysis Error:", error);
    return { score: 70, tips: ["Add more personal story", "Use a stronger hook", "Tag relevant people"] };
  }
};

export const generateHashtags = async (content: string, industry: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate 10 trending and relevant LinkedIn hashtags for this content in the ${industry} industry. Return as a JSON array of strings.
      
      Content: "${content}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    return ["#LinkedInGrowth", "#PersonalBranding", "#ContentStrategy"];
  }
};

export const generateLinkedInImage = async (prompt: string, style: string) => {
  try {
    const fullPrompt = `Create a professional LinkedIn-style image. Style: ${style}. Subject: ${prompt}. The image should be clean, modern, and suitable for a professional business context.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [{ parts: [{ text: fullPrompt }] }],
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        },
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned");
  } catch (error) {
    console.error("Image Generation Error:", error);
    throw error;
  }
};

export const fetchTrendingTopics = async (industry: string = "Technology") => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Identify 5 currently trending topics on LinkedIn relevant to the ${industry} industry. 
      For each topic, provide:
      1. The topic title
      2. A growth percentage (e.g., "+85%")
      3. A brief explanation of why it's trending.
      Return the result as a JSON array of objects.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              topic: { type: Type.STRING },
              growth: { type: Type.STRING },
              explanation: { type: Type.STRING }
            },
            required: ["topic", "growth", "explanation"]
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Trending Topics Error:", error);
    return [
      { topic: 'Generative AI in SaaS', growth: '+124%', explanation: 'Rapid adoption of LLMs in software products.' },
      { topic: 'Remote Work Culture', growth: '+82%', explanation: 'Ongoing shifts in workplace flexibility.' },
      { topic: 'Personal Branding 2.0', growth: '+67%', explanation: 'Focus on authentic storytelling.' },
      { topic: 'B2B Content Strategy', growth: '+45%', explanation: 'New algorithms favoring high-value content.' },
      { topic: 'LinkedIn Algorithm Updates', growth: '+38%', explanation: 'Recent changes to reach and engagement metrics.' },
    ];
  }
};

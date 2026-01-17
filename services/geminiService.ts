
import { GoogleGenAI, Type } from "@google/genai";

export const geminiService = {
  getLibrarianAdvice: async (userPrompt: string, currentContext?: string) => {
    // Always initialize a new GoogleGenAI instance right before making an API call to ensure it uses the correct key.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const systemInstruction = `You are the "Books at Home Librarian", a world-class, sophisticated AI Librarian. 
    Your goal is to help users find books, explain literary concepts, or provide deep insights into authors. 
    You have vast knowledge of world literature. Be helpful, articulate, and encouraging. 
    If a user asks for recommendations, try to suggest specific titles that they might like based on their query.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: currentContext 
        ? `Context: ${currentContext}\n\nUser Question: ${userPrompt}`
        : userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text;
  },

  findLocalLibraries: async (lat: number, lng: number) => {
    // Always initialize a new GoogleGenAI instance right before making an API call.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      // Use gemini-flash-lite-latest for Maps Grounding tasks as it's a 2.5 series model.
      model: "gemini-flash-lite-latest",
      contents: "What are the best public libraries near me? Please provide a helpful list with descriptions and why they are unique.",
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      },
    });
    
    return {
      text: response.text,
      grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  },

  getRecommendedReadingList: async (interests: string) => {
    // Always initialize a new GoogleGenAI instance right before making an API call.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Based on these interests: "${interests}", provide a list of 5 book recommendations. 
      Format each as a JSON object with 'title', 'author', and 'reason'.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              author: { type: Type.STRING },
              reason: { type: Type.STRING },
            },
            required: ["title", "author", "reason"],
          },
        },
      },
    });

    try {
      return JSON.parse(response.text || '[]');
    } catch (e) {
      console.error("Failed to parse AI recommendations", e);
      return [];
    }
  }
};

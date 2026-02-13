
import { GoogleGenAI } from "@google/genai";
import { BannerConfig } from "../types";

export const generateBanner = async (config: BannerConfig): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Create a professional LinkedIn banner image. 
    Domain: ${config.domain}. 
    Style: ${config.style}. 
    Keywords: ${config.keywords}. 
    Requirements: High resolution, professional aesthetic, suitable for a corporate profile. 
    The composition should be panoramic and clean, with minimal clutter on the left side to accommodate a profile picture.`;

  const contents: any = {
    parts: [{ text: prompt }]
  };

  if (config.base64Image) {
    contents.parts.unshift({
      inlineData: {
        data: config.base64Image.split(',')[1] || config.base64Image,
        mimeType: 'image/png'
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: config.model,
      contents,
      config: {
        imageConfig: {
          aspectRatio: config.aspectRatio,
          imageSize: config.model === 'gemini-3-pro-image-preview' ? "1K" : undefined
        }
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image data returned from API");
  } catch (error: any) {
    if (error.message?.includes("Requested entity was not found")) {
      throw new Error("API_KEY_RESET_REQUIRED");
    }
    throw error;
  }
};

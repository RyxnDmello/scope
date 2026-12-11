import { GoogleGenAI } from "@google/genai";

import env from "@constants/environment";

let ai: GoogleGenAI | undefined;

/** Returns the native lazy Ask client without import-time provider activity. */
export const gemini = () => {
  ai ??= new GoogleGenAI({ apiKey: env.AI.GEMINI_API_KEY });

  return ai;
};

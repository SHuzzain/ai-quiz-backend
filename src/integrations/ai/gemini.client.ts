import { AiClient } from "./ai.types";
import { env } from "../../config/env.js";

export class GeminiClient implements AiClient {
  async generateText(prompt: string): Promise<string> {
    if (!env.ai.geminiApiKey) {
      throw new Error("GEMINI_API_KEY not set");
    }
    return `Gemini response for: ${prompt}`;
  }
}

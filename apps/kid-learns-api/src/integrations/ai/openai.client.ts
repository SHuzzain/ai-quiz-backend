import { AiClient } from "./ai.types";
import { env } from "../../config/env.js";

export class OpenAiClient implements AiClient {
  async generateText(prompt: string): Promise<string> {
    if (!env.ai.openaiApiKey) {
      throw new Error("OPENAI_API_KEY not set");
    }
    return `OpenAI response for: ${prompt}`;
  }
}

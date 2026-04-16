export type AiProvider = 'openai' | 'gemini';

export interface AiClient {
  generateText(prompt: string): Promise<string>;
}

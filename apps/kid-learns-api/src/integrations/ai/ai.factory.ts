import { AiClient, AiProvider } from './ai.types';
import { OpenAiClient } from './openai.client';
import { GeminiClient } from './gemini.client';

export const createAiClient = (provider: AiProvider): AiClient => {
  switch (provider) {
    case 'gemini':
      return new GeminiClient();
    case 'openai':
    default:
      return new OpenAiClient();
  }
};

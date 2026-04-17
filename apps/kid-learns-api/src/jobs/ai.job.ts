import { queue } from './queue';

export const enqueueAiJob = (prompt: string) => queue.add('ai', { prompt });

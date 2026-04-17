import { queue } from './queue';

export const enqueueEmailJob = (to: string, subject: string) => queue.add('email', { to, subject });

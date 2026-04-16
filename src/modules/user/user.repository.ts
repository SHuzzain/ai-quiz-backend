import { User } from './user.types';

const users: User[] = [];

export const userRepository = {
  findAll: async () => users,
  create: async (data: Omit<User, 'id'>) => {
    const user: User = { id: String(users.length + 1), ...data };
    users.push(user);
    return user;
  }
};

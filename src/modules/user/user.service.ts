import { userRepository } from './user.repository';
import { User } from './user.types';

export const userService = {
  getUsers: () => userRepository.findAll(),
  createUser: (data: Omit<User, 'id'>) => userRepository.create(data)
};

export const authRepository = {
  findUserByEmail: async (email: string) => {
    return { id: '1', email, passwordHash: '$2a$10$placeholder' };
  }
};

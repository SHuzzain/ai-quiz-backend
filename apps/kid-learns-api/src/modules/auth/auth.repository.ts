import bcrypt from "bcryptjs";
import { Transaction } from "sequelize";
import { User, Profile, UserRole } from "../../database/models";

export type AppRole = "admin" | "student";

export interface UserWithAuth {
  id: string;
  email: string;
  passwordHash: string;
  role: AppRole;
}

export const authRepository = {
  findUserByEmail: async (email: string): Promise<UserWithAuth | null> => {
    const normalized = email.trim().toLowerCase();
    const user = await User.findOne({ where: { email: normalized } });
    if (!user) return null;
    const roleRow = await UserRole.findOne({ where: { userId: user.id } });
    return {
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      role: (roleRow?.role as AppRole) ?? "student",
    };
  },

  findUserById: async (id: string): Promise<UserWithAuth | null> => {
    const user = await User.findByPk(id);
    if (!user) return null;
    const roleRow = await UserRole.findOne({ where: { userId: user.id } });
    return {
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      role: (roleRow?.role as AppRole) ?? "student",
    };
  },

  createUser: async (
    payload: {
      email: string;
      password: string;
      name: string;
      role: AppRole;
    },
    transaction?: Transaction,
  ): Promise<{ id: string }> => {
    const email = payload.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = await User.create(
      { email, passwordHash },
      { transaction },
    );
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`;
    await Profile.create(
      {
        userId: user.id,
        name: payload.name,
        email,
        avatarUrl,
        lastActiveAt: new Date(),
      },
      { transaction },
    );
    await UserRole.create(
      { userId: user.id, role: payload.role },
      { transaction },
    );
    return { id: user.id };
  },
};

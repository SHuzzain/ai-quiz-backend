import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sequelize } from "../../config/db";
import { env } from "../../config/env";
import { Profile, User } from "../../database/models";
import { authRepository } from "./auth.repository";
import {
  AuthResult,
  LoginPayload,
  PublicUser,
  RegisterPayload,
} from "./auth.types";

async function toPublicUser(userId: string): Promise<PublicUser> {
  const profile = await Profile.findOne({ where: { userId } });
  const auth = await authRepository.findUserById(userId);
  const userRow = await User.findByPk(userId);
  if (!profile || !auth || !userRow) {
    throw new Error("User not found");
  }
  const createdAt = profile.createdAt ?? userRow.createdAt;
  return {
    id: userId,
    email: profile.email,
    name: profile.name,
    role: auth.role,
    avatarUrl: profile.avatarUrl ?? undefined,
    grade: profile.grade ?? undefined,
    createdAt: createdAt.toISOString(),
    lastActiveAt: profile.lastActiveAt.toISOString(),
  };
}

function signToken(userId: string, role: string): string {
  return jwt.sign({ id: userId, role }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

export const authService = {
  register: async (payload: RegisterPayload): Promise<AuthResult> => {
    const existing = await authRepository.findUserByEmail(payload.email);
    if (existing) {
      throw new Error("Email already registered");
    }
    const t = await sequelize.transaction();
    try {
      const { id } = await authRepository.createUser(payload, t);
      await t.commit();
      const user = await toPublicUser(id);
      const token = signToken(id, user.role);
      return { token, user };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  },

  login: async (payload: LoginPayload): Promise<AuthResult> => {
    const user = await authRepository.findUserByEmail(payload.email);
    if (!user) {
      throw new Error("Invalid credentials");
    }
    const isValid = await bcrypt.compare(payload.password, user.passwordHash);
    if (!isValid) {
      throw new Error("Invalid credentials");
    }
    const publicUser = await toPublicUser(user.id);
    const token = signToken(user.id, user.role);
    return { token, user: publicUser };
  },

  getMe: async (userId: string): Promise<PublicUser> => {
    return toPublicUser(userId);
  },
};

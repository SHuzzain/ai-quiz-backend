import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { authRepository } from "./auth.repository";
import { AuthResult, LoginPayload } from "./auth.types";
import { env } from "../../config/env";

export const authService = {
  login: async (payload: LoginPayload): Promise<AuthResult> => {
    const user = await authRepository.findUserByEmail(payload.email);
    const isValid = await bcrypt.compare(payload.password, user.passwordHash);
    if (!isValid) {
      throw new Error("Invalid credentials");
    }
    const token = jwt.sign({ id: user.id }, env.jwt.secret, {
      expiresIn: env.jwt.expiresIn,
    });
    return { token };
  },
};

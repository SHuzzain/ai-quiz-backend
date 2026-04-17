import { Router } from "express";
import { Op } from "sequelize";
import { AuthRequest } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";
import { upload } from "../../config/upload.config";
import { env } from "../../config/env";
import { asyncHandler } from "../../utils/asyncHandler";
import { param } from "../../utils/param";
import { Profile, UserRole } from "../../database/models";
import { authRepository } from "../auth/auth.repository";

const router = Router();

router.get(
  "/profiles/lookup/:userId",
  asyncHandler(async (req: AuthRequest, res) => {
    const userId = param(req, "userId");
    if (req.user?.role !== "admin" && req.user?.id !== userId) {
      res.status(403).json({ success: false, message: "Forbidden" });
      return;
    }
    const p = await Profile.findOne({ where: { userId } });
    if (!p) {
      res.status(404).json({ success: false });
      return;
    }
    const ur = await UserRole.findOne({ where: { userId } });
    res.json({
      success: true,
      data: {
        id: p.userId,
        email: p.email,
        name: p.name,
        role: ur?.role ?? "student",
        avatarUrl: p.avatarUrl ?? undefined,
        grade: p.grade ?? undefined,
        createdAt: p.createdAt,
        lastActiveAt: p.lastActiveAt,
      },
    });
  }),
);

router.post(
  "/profiles/me/avatar",
  upload.single("file"),
  asyncHandler(async (req: AuthRequest, res) => {
    const file = req.file as Express.Multer.File | undefined;
    if (!file) {
      res.status(400).json({ success: false, message: "No file" });
      return;
    }
    const publicUrl = `${env.publicBaseUrl}/uploads/${file.filename}`;
    const p = await Profile.findOne({ where: { userId: req.user!.id } });
    if (!p) {
      res.status(404).json({ success: false });
      return;
    }
    await p.update({ avatarUrl: publicUrl });
    res.json({ success: true, data: { url: publicUrl } });
  }),
);

router.get(
  "/profiles/users",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const role = req.query.role as "admin" | "student" | undefined;
    const search = req.query.search as string | undefined;
    const page = req.query.page ? Number(req.query.page) : 1;
    const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 10;

    const whereRole = role ? { role } : {};
    const roles = await UserRole.findAll({
      where: whereRole,
      attributes: ["userId"],
    });
    const userIds = roles.map((r) => r.userId);

    const profWhere: Record<string, unknown> = {};
    if (search) {
      Object.assign(profWhere, {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
        ],
      });
    }

    const { rows, count } = await Profile.findAndCountAll({
      where: {
        ...(userIds.length ? { userId: { [Op.in]: userIds } } : {}),
        ...profWhere,
      },
      limit: pageSize,
      offset: (page - 1) * pageSize,
      order: [["createdAt", "DESC"]],
    });

    const users = await Promise.all(
      rows.map(async (p) => {
        const ur = await UserRole.findOne({ where: { userId: p.userId } });
        return {
          id: p.userId,
          email: p.email,
          name: p.name,
          role: ur?.role ?? "student",
          avatarUrl: p.avatarUrl ?? undefined,
          grade: p.grade ?? undefined,
          createdAt: p.createdAt,
          lastActiveAt: p.lastActiveAt,
        };
      }),
    );

    res.json({
      success: true,
      data: {
        data: users,
        total: count,
        page,
        pageSize,
        totalPages: Math.ceil(count / pageSize),
      },
    });
  }),
);

router.patch(
  "/profiles/me",
  asyncHandler(async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const { name, avatarUrl, grade } = req.body as {
      name?: string;
      avatarUrl?: string;
      grade?: number;
    };
    const p = await Profile.findOne({ where: { userId } });
    if (!p) {
      res.status(404).json({ success: false });
      return;
    }
    await p.update({
      ...(name !== undefined && { name }),
      ...(avatarUrl !== undefined && { avatarUrl }),
      ...(grade !== undefined && { grade }),
    });
    const auth = await authRepository.findUserById(userId);
    res.json({
      success: true,
      data: {
        id: userId,
        email: p.email,
        name: p.name,
        role: auth?.role ?? "student",
        avatarUrl: p.avatarUrl ?? undefined,
        grade: p.grade ?? undefined,
        createdAt: p.createdAt,
        lastActiveAt: p.lastActiveAt,
      },
    });
  }),
);

router.patch(
  "/profiles/:userId",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const userId = param(req, "userId");
    const { name, grade, avatarUrl, role } = req.body as {
      name?: string;
      grade?: number;
      avatarUrl?: string;
      role?: "admin" | "student";
    };
    const p = await Profile.findOne({ where: { userId } });
    if (!p) {
      res.status(404).json({ success: false });
      return;
    }
    await p.update({
      ...(name !== undefined && { name }),
      ...(grade !== undefined && { grade }),
      ...(avatarUrl !== undefined && { avatarUrl }),
    });
    if (role) {
      const ur = await UserRole.findOne({ where: { userId } });
      if (ur) await ur.update({ role });
      else await UserRole.create({ userId, role });
    }
    const auth = await authRepository.findUserById(userId);
    res.json({
      success: true,
      data: {
        id: userId,
        email: p.email,
        name: p.name,
        role: auth?.role ?? "student",
        avatarUrl: p.avatarUrl ?? undefined,
        grade: p.grade ?? undefined,
        createdAt: p.createdAt,
        lastActiveAt: p.lastActiveAt,
      },
    });
  }),
);

export default router;

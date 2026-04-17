import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { userService } from './user.service';

export const listUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await userService.getUsers();
  res.json({ success: true, data: users });
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.createUser(req.body);
  res.status(201).json({ success: true, data: user });
});

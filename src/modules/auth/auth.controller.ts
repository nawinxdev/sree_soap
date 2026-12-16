import type { Request, Response } from 'express';
import type { LoginInput, RegisterInput } from './auth.schema';
import { loginUser, registerUser } from './auth.service';

export async function registerController(
  req: Request,
  res: Response,
): Promise<void> {
  const result = await registerUser(req.body as RegisterInput);
  res.status(201).json({ data: result });
}

export async function loginController(
  req: Request,
  res: Response,
): Promise<void> {
  const result = await loginUser(req.body as LoginInput);
  res.status(200).json({ data: result });
}

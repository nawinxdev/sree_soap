import type { User } from '@prisma/client';
import { ConflictError, UnauthorizedError } from '../../common/errors/app-error';
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
} from '../../common/utils/jwt';
import { hashPassword, verifyPassword } from '../../common/utils/password';
import { prisma } from '../../config/prisma';
import type { LoginInput, RegisterInput } from './auth.schema';

export function toSafeUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function issueTokenPair(user: Pick<User, 'id' | 'role'>) {
  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refresh = signRefreshToken(user.id);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refresh.token),
      expiresAt: refresh.expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken: refresh.token,
  };
}

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existing) {
    throw new ConflictError('An account with this email already exists');
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone ?? null,
      passwordHash,
      role: 'CUSTOMER',
    },
  });

  const tokens = await issueTokenPair(user);

  return {
    user: toSafeUser(user),
    tokens,
  };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const isValid = await verifyPassword(input.password, user.passwordHash);
  if (!isValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const tokens = await issueTokenPair(user);

  return {
    user: toSafeUser(user),
    tokens,
  };
}

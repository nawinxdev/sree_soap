import { z } from 'zod';
import { errorResponseSchema, openApiRegistry } from '../../config/swagger';

export const registerSchema = openApiRegistry.register(
  'RegisterRequest',
  z.object({
    name: z.string().trim().min(2).max(120).openapi({ example: 'Aarav Kumar' }),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email()
      .openapi({ example: 'aarav@example.com' }),
    phone: z
      .string()
      .trim()
      .min(7)
      .max(20)
      .optional()
      .openapi({ example: '9876543210' }),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be at most 72 characters')
      .openapi({ example: 'SoapShop@123' }),
  }),
);

export const loginSchema = openApiRegistry.register(
  'LoginRequest',
  z.object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email()
      .openapi({ example: 'aarav@example.com' }),
    password: z.string().min(1).openapi({ example: 'SoapShop@123' }),
  }),
);

export const safeUserSchema = openApiRegistry.register(
  'SafeUser',
  z.object({
    id: z.string().uuid(),
    name: z.string(),
    email: z.string().email(),
    phone: z.string().nullable(),
    role: z.enum(['CUSTOMER', 'ADMIN']),
    createdAt: z.string().datetime(),
  }),
);

export const authTokensSchema = openApiRegistry.register(
  'AuthTokens',
  z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
  }),
);

export const authResponseSchema = z.object({
  data: z.object({
    user: safeUserSchema,
    tokens: authTokensSchema,
  }),
});

openApiRegistry.registerPath({
  method: 'post',
  path: '/api/auth/register',
  tags: ['Auth'],
  summary: 'Register a new customer account',
  request: {
    body: {
      content: { 'application/json': { schema: registerSchema } },
    },
  },
  responses: {
    201: {
      description: 'Account created with access & refresh tokens',
      content: { 'application/json': { schema: authResponseSchema } },
    },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
    409: {
      description: 'Email already registered',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});

openApiRegistry.registerPath({
  method: 'post',
  path: '/api/auth/login',
  tags: ['Auth'],
  summary: 'Login with email and password',
  request: {
    body: {
      content: { 'application/json': { schema: loginSchema } },
    },
  },
  responses: {
    200: {
      description: 'Authenticated successfully',
      content: { 'application/json': { schema: authResponseSchema } },
    },
    401: {
      description: 'Invalid credentials',
      content: { 'application/json': { schema: errorResponseSchema } },
    },
  },
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

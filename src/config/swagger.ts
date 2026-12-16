import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
  extendZodWithOpenApi,
} from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { env } from './env';

// Extends Zod with `.openapi()` metadata support across the app
extendZodWithOpenApi(z);

export const openApiRegistry = new OpenAPIRegistry();

// Register Bearer JWT authentication scheme for Swagger UI's "Authorize" button
export const bearerAuth = openApiRegistry.registerComponent(
  'securitySchemes',
  'bearerAuth',
  {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    description: 'Paste your access JWT token here (without the "Bearer " prefix)',
  },
);

// Shared Error Response schema
export const errorResponseSchema = openApiRegistry.register(
  'ErrorResponse',
  z.object({
    timestamp: z.string().datetime(),
    status: z.number().int(),
    error: z.string(),
    message: z.string(),
    path: z.string(),
    details: z.array(
      z.object({
        field: z.string().optional(),
        message: z.string(),
      }),
    ),
  }),
);

// Register GET /api/health
const healthResponseSchema = z.object({
  data: z.object({
    status: z.literal('ok'),
    environment: z.enum(['development', 'test', 'production']),
    timestamp: z.string().datetime(),
  }),
});

openApiRegistry.registerPath({
  method: 'get',
  path: '/api/health',
  tags: ['Health'],
  summary: 'Server health check',
  description: 'Returns server status, active environment, and current UTC timestamp.',
  responses: {
    200: {
      description: 'Server is healthy',
      content: {
        'application/json': {
          schema: healthResponseSchema,
        },
      },
    },
  },
});

export function buildOpenApiDocument() {
  const generator = new OpenApiGeneratorV31(openApiRegistry.definitions);

  return generator.generateDocument({
    openapi: '3.1.0',
    info: {
      title: 'Sree Soap Shop API',
      version: '1.0.0',
      description:
        'REST API for Sree Soap Shop — handmade soaps catalog, cart, orders, simulated online payments & COD, and admin management.',
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: 'Local development server',
      },
    ],
  });
}

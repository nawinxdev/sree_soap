import cors from 'cors';
import express, { type Request, type Response } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { errorHandler, notFoundHandler } from './common/errors/error-handler';
import { env } from './config/env';
import { buildOpenApiDocument } from './config/swagger';
import { authRouter } from './modules/auth/auth.routes';

export const app = express();

// Global security & body-parsing middleware
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    data: {
      status: 'ok',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    },
  });
});

// Feature routers
app.use('/api/auth', authRouter);

// OpenAPI JSON & interactive Swagger UI (built after routers register their schemas)
const openApiSpec = buildOpenApiDocument();
app.get('/api/docs.json', (_req: Request, res: Response) => {
  res.status(200).json(openApiSpec);
});
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

// 404 & global error handling (must always stay LAST)
app.use(notFoundHandler);
app.use(errorHandler);

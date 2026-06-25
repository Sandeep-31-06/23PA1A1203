import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { loggingMiddleware } from './middleware/logging.middleware';
import { errorHandler, AppError } from './middleware/error.middleware';
import scheduleRoutes from './routes/schedule.routes';
import notificationRoutes from './notification/route/notification.routes';

const app: Express = express();

// Enable CORS
app.use(cors());

// Parse incoming request JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Attach custom request/response logging middleware
app.use(loggingMiddleware);

// Mount application API routes
app.use('/api', scheduleRoutes);
app.use('/api', notificationRoutes);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Catch-all route for 404 Not Found errors
app.use('*', (req: Request, res: Response, next: NextFunction) => {
  next(new AppError(`Cannot find route ${req.method} ${req.originalUrl} on this server.`, 404));
});

// Register the global error handler middleware
app.use(errorHandler);

export default app;

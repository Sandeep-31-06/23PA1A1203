import app from './app';
import { env } from './config/env.config';
import { authService } from './auth/auth.service';
import { Log } from './logger';
import { STACK_TYPES, LOG_LEVELS, BACKEND_PACKAGES } from './config/constants';

// Start the server
const server = app.listen(env.PORT, async () => {
  Log(
    STACK_TYPES.BACKEND,
    LOG_LEVELS.INFO,
    BACKEND_PACKAGES.CONFIG,
    `Server is starting in ${env.NODE_ENV} mode...`,
  );

  try {
    // Proactively initialize authService to authenticate right at start-up
    Log(
      STACK_TYPES.BACKEND,
      LOG_LEVELS.INFO,
      BACKEND_PACKAGES.AUTH,
      'Initiating connection to evaluation auth endpoint...',
    );

    // We attempt to fetch the token to verify auth credentials on start
    // If it fails, we log it and keep running (the client will retry on request)
    await authService
      .getAccessToken()
      .then(() => {
        Log(
          STACK_TYPES.BACKEND,
          LOG_LEVELS.INFO,
          BACKEND_PACKAGES.AUTH,
          'Initial authentication succeeded. Bearer Token acquired.',
        );
      })
      .catch((err) => {
        Log(
          STACK_TYPES.BACKEND,
          LOG_LEVELS.WARN,
          BACKEND_PACKAGES.AUTH,
          `Initial authentication failed: ${err.message}. Will retry dynamically upon request.`,
        );
      });

    Log(
      STACK_TYPES.BACKEND,
      LOG_LEVELS.INFO,
      BACKEND_PACKAGES.CONFIG,
      `Server successfully listening on port ${env.PORT} (http://localhost:${env.PORT})`,
    );
  } catch (error) {
    const err = error as Error;
    Log(
      STACK_TYPES.BACKEND,
      LOG_LEVELS.FATAL,
      BACKEND_PACKAGES.CONFIG,
      `Unexpected start-up error: ${err.message}`,
    );
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  Log(
    STACK_TYPES.BACKEND,
    LOG_LEVELS.FATAL,
    BACKEND_PACKAGES.HANDLER,
    `Uncaught Exception: ${err.message}. Stack: ${err.stack}`,
  );
  // Gracefully close server and exit
  server.close(() => {
    process.exit(1);
  });
});

// Handle unhandled rejections
process.on('unhandledRejection', (reason: unknown) => {
  Log(
    STACK_TYPES.BACKEND,
    LOG_LEVELS.FATAL,
    BACKEND_PACKAGES.HANDLER,
    `Unhandled Promise Rejection: ${reason instanceof Error ? reason.message : String(reason)}. Stack: ${
      reason instanceof Error ? reason.stack : 'None'
    }`,
  );
  // Gracefully close server and exit
  server.close(() => {
    process.exit(1);
  });
});

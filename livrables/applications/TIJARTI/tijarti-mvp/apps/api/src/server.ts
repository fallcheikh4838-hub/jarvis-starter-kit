import { createApp } from './app';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { connectRedis, disconnectRedis } from './config/redis';
import { logger } from './utils/logger';

async function startServer() {
  try {
    await connectDatabase();
    await connectRedis();

    const app = createApp();

    const server = app.listen(env.PORT, () => {
      logger.info(`🚀 Serveur démarré sur http://localhost:${env.PORT}`);
      logger.info(`📊 Environment: ${env.NODE_ENV}`);
      logger.info(`🔐 CORS origin: ${env.CORS_ORIGIN}`);
    });

    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} reçu, arrêt gracieux...`);

      server.close(async () => {
        logger.info('Serveur HTTP fermé');
        await disconnectDatabase();
        await disconnectRedis();
        process.exit(0);
      });

      setTimeout(() => {
        logger.error('Forçage de l\'arrêt après 10s');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('Erreur au démarrage du serveur:', error);
    process.exit(1);
  }
}

startServer();

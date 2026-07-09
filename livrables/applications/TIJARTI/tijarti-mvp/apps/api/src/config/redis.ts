import { createClient } from 'redis';
import { env } from './env';

let redisClient: ReturnType<typeof createClient> | null = null;

export async function connectRedis() {
  if (!env.REDIS_URL) {
    console.warn('⚠️  REDIS_URL non défini, le cache sera désactivé');
    return null;
  }

  try {
    redisClient = createClient({ url: env.REDIS_URL });
    redisClient.on('error', (err) => console.error('❌ Redis Error:', err));
    await redisClient.connect();
    console.log('✅ Redis connecté');
    return redisClient;
  } catch (error) {
    console.error('❌ Erreur de connexion à Redis:', error);
    return null;
  }
}

export async function disconnectRedis() {
  if (redisClient) {
    await redisClient.quit();
    console.log('✅ Redis déconnecté');
  }
}

export function getRedisClient() {
  return redisClient;
}

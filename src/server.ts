// server.ts
import { prisma } from '@/config/db';
import { initApp } from './app';
import { logger } from './utils/logger';

const PORT = process.env.PORT ?? 5000;

async function main() {
  try {
    await prisma.$connect();
    logger.info('✅ Database connected');

    const app = await initApp();
    app.listen(PORT, () => {
      logger.info(`🚀 Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    logger.error('❌ Server failed to start', err);
    process.exit(1);
  }
}

main();

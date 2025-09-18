import { prisma } from '@/config/db';
import app from './app';
import { logger } from './utils/logger';

const PORT = process.env.PORT ?? 5000;

async function main() {
  try {
    await prisma.$connect();
    logger.info('Database connected');
    app.listen(PORT, () => {
      logger.info(`Environment: ${process.env.NODE_ENV}`);
      logger.info(`Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    logger.error({ err: error });
    process.exit(1);
  }
}

main();

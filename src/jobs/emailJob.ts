import { sendEmail } from '@/services/resend.service';
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';

const redisConnection = new Redis({
  host: process.env.REDIS_HOST!,
  port: Number(process.env.REDIS_PORT) || 6379,
});

const emailQueue = new Queue('emailQueue', {
  connection: redisConnection,
});

new Worker(
  'emailQueue',
  async (job) => {
    const { to, subject, html } = job.data;
    await sendEmail({ to, subject, html });
  },
  { connection: redisConnection },
);

export async function addEmailJob(to: string, subject: string, html: string) {
  await emailQueue.add('sendEmail', { to, subject, html });
}

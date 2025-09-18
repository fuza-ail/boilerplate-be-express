import { sendEmail } from '@/services/resend.service';
import { Job, Queue, Worker } from 'bullmq';
import Redis from 'ioredis';

const redisConnection = new Redis({
  maxRetriesPerRequest: null,
  host: process.env.REDIS_HOST!,
  port: Number(process.env.REDIS_PORT) || 6379,
});

const emailQueue = new Queue('emailQueue', {
  connection: redisConnection,
});

// Worker with error handling
new Worker(
  'emailQueue',
  async (job: Job) => {
    const { to, subject, html } = job.data;
    await sendEmail({ to, subject, html });
  },
  {
    connection: redisConnection,
    autorun: true,
  },
);

// Function to add jobs with validation
export async function addEmailJob(to: string, subject: string, html: string) {
  await emailQueue.add('sendEmail', { to, subject, html });
}

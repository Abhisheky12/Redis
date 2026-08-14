import { Worker } from "bullmq";
import "dotenv/config";

const worker = new Worker(
  "email",
  async (job) => {
    console.log("Job received:", job.name);

    const { email } = job.data;

    console.log(`Sending email to ${email}`);

    // actual email logic here
  },
  {
    connection: {   
      url: process.env.REDIS_URL
    }
  }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, error) => {
  console.log(`Job ${job?.id} failed:`, error.message);
});

console.log("Worker started");
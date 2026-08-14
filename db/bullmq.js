import { Queue } from "bullmq";
import "dotenv/config";

const emailQueue = new Queue("email", {
  connection: {
    url: process.env.REDIS_URL
  }
});

export default emailQueue;

//quue kitni bhi bana skate ho ye uper email ke liye hai  

// const pdfQueue = new Queue("pdf", { connection });

// const aiQueue = new Queue("ai", { connection });

// const notificationQueue = new Queue("notification", { connection });



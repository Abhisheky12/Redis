import express from "express";
import "dotenv/config";
import crypto from "crypto";


import connectMongoDB from "./db/mongodb.js";
import { redis, connectRedis } from "./db/redisdb.js";
import emailQueue from "./db/bullmq.js";

const app = express();

app.use(express.json());




app.get("/", async (req, res) => {
  const message = await redis.get("NAME");
  res.json({ message });
})

app.post("/set", async (req, res) => {
  await redis.set("NAME", "12345");
  res.json({ message: "set" });
});


//otp verification

app.post("/sendotp", async (req, res) => {
  const { phone } = req.body;
  const otp = crypto.randomInt(100000, 1000000);
  console.log(otp);
  await redis.set(`OTP:${phone}`, otp, { EX: 300 });
  res.json({ message: otp });
})


app.post("/verifyotp", async (req, res) => {
  const { phone, otp } = req.body;

  const savedotp = await redis.get(`OTP:${phone}`);
  console.log(savedotp);


  if (savedotp != otp) {
    return res.status(400).json({
      message: "Invalid OTP"
    });
  }

  await redis.del(`otp:${phone}`);
  res.json({ message: "verified" });

})

//queue
//add job
// app.post("/register-job", async (req, res) => {
//   const { name, email } = req.body;

//   const job = {
//     type: "SEND_WELCOME_EMAIL",
//     name: name,
//     email: email
//   }

//   await redis.rPush(
//     "job-queue",
//     JSON.stringify(job)
//   )

//   res.json(
//     {
//       message:"ADDED IN QUEUE"  
//     }
//   )

// })

//consume job
// app.get("/process-job", async (req, res) => {
//   const job = await redis.lPop("job-queue");

//   if (!job) {
//     return res.status(404).json({
//       message: "No job found"
//     });
//   }

//   const data = JSON.parse(job);

//   console.log("Processing job:", data);

//   // actual work
//   console.log(`Welcome email sent to ${data.email}`);

//   res.json({
//     message: "Job processed successfully",
//     job: data
//   });
// });


//BULL MQ -> because sirf redis ki queue se background me work  nahi ho pata anad also not re try mechanism  

//add job in bullmq
app.post("/send-email", async (req, res) => {
  try {
    const { email } = req.body;

    const job = await emailQueue.add(
      "welcome-email",
      { email },
      {
        attempts: 3,// max itni baar hi retry karega  
        backoff: {// 1sec wait karke next attemp retry karo agar attempt fail ho jata hai 
          type: "exponential",
          delay: 1000
        }
      }

    );

    res.json({
      message: "Job added",
      jobId: job.id
    });
  } catch (error) {
    res.status(500).json({ message: "Failed" });
  }
});



const startServer = async () => {
  try {
    await connectMongoDB();
    await connectRedis();
    app.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}`);
    });
  } catch (error) {
    console.log("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();           
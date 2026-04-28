import express from 'express';
import dotenv from 'dotenv';
import router from './routes.js';
import mongoose from 'mongoose';

dotenv.config();
const app = express();

app.use(express.json());
app.use('/api/v1', router);


const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string, {
      dbName: "User_service",
    });
  console.log("Connected to MongoDB");
  }
  catch (error) {
    console.error("Failed to connect to MongoDB", error);
    process.exit(1);
  }
}

const port = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(port, () => {
    console.log(`User service is running on port ${port}`);
  });
});

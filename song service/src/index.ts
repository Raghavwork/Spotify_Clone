import express from 'express';
import dotenv from "dotenv";
import songRouter from './route.js';

dotenv.config();
const app = express();

const port = process.env.PORT || 8000;
app.use(express.json());

app.use('/api/v1', songRouter);

app.listen(port, ()=> {
    console.log(`Server is started in ${port}`);
})
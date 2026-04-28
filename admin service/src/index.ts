import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import { sql } from './config/db.js';
import adminRoutes from './routes.js';
import cloudinary from 'cloudinary';

const app = express();

cloudinary.v2.config({
    cloud_name: process.env.CLOUD_NAME as string,
    api_key: process.env.CLOUD_API_KEY as string,
    api_secret: process.env.CLOUD_API_SECRET as string
});

app.use(express.json());
const initDb = async () => {
    try {
        await sql`
            CREATE TABLE IF NOT EXISTS albums(
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description VARCHAR(255) NOT NULL,
                thumbnail VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;

        await sql `
            CREATE TABLE IF NOT EXISTS songs(
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description VARCHAR(255) NOT NULL,
                thumbnail VARCHAR(255),
                audio VARCHAR(255) NOT NULL,
                album_id INTEGER REFERENCES albums(id) ON DELETE SET NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;

        console.log("Database tables created successfully");
    }
    catch (error) {
        console.error('Error in initializing database connection:', error);
    }
}

const port = process.env.PORT || 5000;

app.use("/api/v1/admin", adminRoutes);
initDb().then( () => {
    app.listen(port, () => {
        console.log(`Admin service is running on port ${port}`);
    })
})
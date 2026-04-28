import express from 'express';
import type {Request, Response} from 'express';
import { sql } from './config/db.js';
import {tryCatch} from './tryCatch.js';
import getBuffer from './config/dataUri.js';
import cloudinary from 'cloudinary';

interface AuthenticatedRequest extends Request {
    user?:
    {
        _id: string,
        role: string
    }|null;
}

export const addAlbum = tryCatch(async (req: AuthenticatedRequest, res: Response) => {
    if (req.user?.role != 'admin') {
        return res.status(401).json({
            message: "Unauthorized access",
        });
    }

    const {title, description} = req.body;
    const file = req.file;

    if (!title || !description || !file) {
        return res.status(403).json({
            message: "All fields are required"
        })
    }
    const fileBuffer = getBuffer(file);

    if (!fileBuffer || !fileBuffer.content) {
        return res.status(403).json({
            message: "File is required"
        })
    }

    const cloud = await cloudinary.v2.uploader.upload(fileBuffer.content, {
        folder: 'albums',
    })

    const data = await sql`
        INSERT INTO albums (title, description, thumbnail) VALUES 
        (${title}, ${description}, ${cloud.secure_url}) RETURNING *
    `;

    res.status(201).json({
        message: "Album added successfully",
        album: data[0]
    });    
})
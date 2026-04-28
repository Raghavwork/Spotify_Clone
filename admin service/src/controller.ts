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

export const addSong = tryCatch(async (req: AuthenticatedRequest, res: Response) => {
    if (req.user?.role != "admin") {
        res.status(401).json({
            message: "Unauthorised access"
        });
        return ;
    }

    const {title, description, album} = req.body;

    if (!title || !description || !album) {
        res.status(403).json({
            message: "All fields are required"
        });
        return ;
    }

    const isAlbum = await sql`SELECT * FROM ALBUMS where id = ${album}`;
    if (isAlbum.length == 0) {
        res.status(404).json({
            message: "Album is not available"
        })
        return ;
    }

    const file = req.file;
    if (!file) {
        res.status(403).json({
            message: "Please upload file"
        })
        return ;
    }

    const fileBuffer = getBuffer(file);

    if (!fileBuffer || !fileBuffer.content) {
        return res.status(403).json({
            message: "File is required"
        })
    }

    const cloud = await cloudinary.v2.uploader.upload(fileBuffer.content, {
        folder: "songs",
        resource_type: "video"
    })
    
    const result = await sql`
        INSERT INTO SONGS (TITLE, DESCRIPTION, AUDIO, ALBUM_ID) VALUES (${title}, ${description}, ${cloud.secure_url}, ${album}) RETURNING *;
    `;

    res.status(201).json({
        message: "Songs Added successfully",
        song: result[0]
    });
});

export const addSongThumbnail = tryCatch(async (req: AuthenticatedRequest, res: Response) => {
    if (req.user?.role != "admin") {
        res.status(401).json({
            message: "Unauthorised access"
        });
        return ;
    }

    const isSong = await sql`
        SELECT * FROM SONGS WHERE ID = ${req.params.id};
    `;

    if (isSong.length == 0) {
        res.status(401).json({
            message: "Song is not available"
        });
        return;
    }
    const file = req.file;
    if (!file) {
        res.status(403).json({
            message: "Please upload file"
        })
        return ;
    }

    const fileBuffer = getBuffer(file);

    if (!fileBuffer || !fileBuffer.content) {
        return res.status(403).json({
            message: "File is required"
        })
    }

    const cloud = await cloudinary.v2.uploader.upload(fileBuffer.content);

    const result = await sql`
        UPDATE SONGS SET thumbnail = ${cloud.secure_url} WHERE id = ${req.params.id} RETURNING *;
    `;

    res.status(200).json({
        message: "Thumbnail updated Successfully",
        song: result[0]
    });
});

export const deleteAlbum = tryCatch(async (req: AuthenticatedRequest, res: Response) => {
    if (req.user?.role != "admin") {
        res.status(401).json({
            message: "Unauthorised access"
        });
        return ;
    }

    const isAlbum = await sql`
        SELECT * FROM ALBUMS WHERE id = ${req.params.id};
    `;

    if (isAlbum.length == 0) {
        res.status(403).json({
            message: "Album is not available"
        });
        return ;
    }

    await sql`
        DELETE FROM SONGS WHERE album_id = ${req.params.id};
    `;
    await sql`
        DELETE FROM ALBUMS WHERE id = ${req.params.id};
    `;

    res.status(200).json({
        message: "Album deleted successfully"
    });
})

export const deleteSong = tryCatch(async (req: AuthenticatedRequest, res: Response) => {
    if (req.user?.role != "admin") {
        res.status(401).json({
            message: "Unauthorised access"
        });
        return ;
    }

    const isSong = await sql`
        SELECT * FROM SONGS WHERE id = ${req.params.id};
    `;

    if (isSong.length == 0) {
        res.status(403).json({
            message: "The song is not available"
        });
        return;
    }

    await sql`
        DELETE FROM SONGS WHERE id = ${req.params.id};
    `

    res.status(200).json({
        message: "Song has deleted successfully"
    });
})
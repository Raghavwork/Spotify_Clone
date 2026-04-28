import express from 'express';
import type { Request, Response } from 'express';
import tryCatch from './tryCatch.js';
import {sql} from './config/db.js'

export const getAllAlbums = tryCatch(async(req:Request, res:Response) => {
    let album;

    album = await sql`
        SELECT * FROM ALBUMS;
    `

    res.status(200).json(album);
});

export const getAllSongs = tryCatch(async(req:Request, res:Response) => {
    let songs;
    
    songs = await sql`
        SELECT * FROM SONGS;
    `;

    res.status(200).json(songs);
});

export const getAllSongsOfAlbum = tryCatch(async(req:Request, res:Response) => {
    let songs, album;

    album = await sql`
        SELECT * FROM ALBUMS WHERE id = ${req.params.id};
    `

    if (album.length == 0) {
        res.status(403).json({
            message: "Album is not available"
        });
        return ;
    }

    songs = await sql`
        SELECT * FROM SONGS WHERE album_id = ${req.params.id};
    `

    const response = {songs, ablum: album[0]}
    res.status(200).json(response);
});

export const getSingleSong = tryCatch(async(req:Request, res:Response) => {
  const song = await sql`SELECT * FROM songs WHERE id = ${req.params.id}`;

  res.json(song[0]);
}); 
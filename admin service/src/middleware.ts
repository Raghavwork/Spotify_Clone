import type {Request, Response, NextFunction} from 'express';
import dotenv from 'dotenv';
import axios from 'axios';
import multer from 'multer';

dotenv.config();

interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: string;
  playlist: string[];
}

export interface AuthenticatedRequest extends Request {
    user?: IUser | null;
}

export const isAuth = async (req: AuthenticatedRequest, 
    res: Response,
    next: NextFunction): Promise<void> => {
        try {
            const token = req.headers.token as string;
            if (!token) {
                res.status(401).json({
                    message: 'Unauthorized access'
                });
    
                return;
            }

            const {data} = await axios({
                method: 'get',
                url: `${process.env.USER_SERVICE_URL}/api/v1/user/profile`,
                headers: {
                    token,
                }
            });

            req.user = data;
            next();
        }
        catch (error) {
            res.status(403).json({
                message: "Please Login",
            });
        }
};

const storage = multer.memoryStorage();;

const multerUpload = multer({ storage }).single('file');

export default multerUpload;
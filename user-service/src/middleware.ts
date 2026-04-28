import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type {JwtPayload} from 'jsonwebtoken';
import User from './model.js';
import type { IUser } from './model.js';

export interface AuthenticatedRequest extends Request {
    user?: IUser | null;
}

export const authMiddleware = async (req: AuthenticatedRequest, res: Response, next: NextFunction): 
    Promise<void> => {

    try{
        const token = req.headers.token as string;

        if (!token) {
            res.status(401).json({
                message: "Login Required"
            });
            return ;
        }

        const decodedValue = jwt.verify(token, process.env.JWT_SECRET_KEY as string) as JwtPayload;
        if (!decodedValue || !decodedValue._id) {
            res.status(401).json({
                message: "Invalid Token"
            });
            return ;
        }

        const userId = decodedValue._id;
        const user = await User.findById(userId);

        if (!user) {
            res.status(401).json({
                message: "User not found"
            });
            return ;
        }
        req.user = user;
        next();
    }
    catch (error) {
        res.status(401).json({
            message: "Unauthorized Access"
        });
    }
};
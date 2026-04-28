import type {Request, Response} from 'express';
import User from './model.js';
import tryCatch from './tryCatch.js';
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { AuthenticatedRequest } from './middleware.js';

export const registerUser = tryCatch(async (req: Request, res: Response) => {
    const { name, email, password, role } = req.body;
    let existingUser = await User.findOne({ email });

    if (existingUser) {
        res.status(400).json({ message: "User already exists" });
        return ;
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
        name, 
        email, 
        password: hashPassword,
        role
    });
    
    const token = jwt.sign({_id: user._id},
        process.env.JWT_SECRET_KEY as string
        , {
            expiresIn: "7d",
        }
    );

    res.status(201).json({
        message: "user created successfully",
        user,
        token
    });
});

export const loginUser = tryCatch(async(req: Request, res: Response) => {
    const {email, password} = req.body;
    const user = await User.findOne({ email });

    if (!user) {
        res.status(400).json({
            message: "User not found"
        });

        return ;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        res.status(400).json({
            message: "Invalid Password"
        });

        return;
    }

    const token = jwt.sign({_id: user._id},
        process.env.JWT_SECRET_KEY as string,
        {
            expiresIn: "7d"
        }
    );

    res.status(201).json({
        message: "User login Successfully",
        user,
        token
    });
})

export const myProfile = tryCatch(async (req: AuthenticatedRequest, res: Response) => {
    const user = req.user;
    res.status(200).json(user);
});
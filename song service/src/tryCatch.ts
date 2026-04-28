import type { Request, Response, NextFunction, RequestHandler } from 'express';

const tryCatch = (handler: RequestHandler): RequestHandler => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await handler(req, res, next);
        }
        catch (error) {
            res.status(500).json({
                message: "Interval server error",
                error: error instanceof Error ? error.message : error
            });
        }
    }
};

export default tryCatch;
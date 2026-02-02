import { Request, Response, NextFunction } from 'express';
import { CustomError } from '../utils/exceptions';
import { ApiResponse } from '../utils/library.interface';

export class ErrorHandler {
    static handle = (
        error: Error,
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        console.error('❌ Error occurred:', error);

        
        if (error instanceof CustomError) {
            const response: ApiResponse<null> = {
                success: false,
                message: error.message,
                error: error.message
            };

            res.status(error.statusCode).json(response);
            return;
        }


        if (error.name === 'ValidationError') {
            const response: ApiResponse<null> = {
                success: false,
                message: 'Validation failed',
                error: error.message
            };

            res.status(400).json(response);
            return;
        }

        
        if (error.name === 'MongoServerError' && (error as any).code === 11000) {
            const field = Object.keys((error as any).keyPattern)[0];
            const response: ApiResponse<null> = {
                success: false,
                message: `That ${field} is already taken`,
                error: `Duplicate ${field}`
            };

            res.status(409).json(response);
            return;
        }

        
        if (error.name === 'CastError') {
            const response: ApiResponse<null> = {
                success: false,
                message: 'Invalid ID format',
                error: 'Invalid ID format'
            };

            res.status(400).json(response);
            return;
        }

        
        if (error.name === 'JsonWebTokenError') {
            const response: ApiResponse<null> = {
                success: false,
                message: 'Invalid token',
                error: 'Invalid token'
            };

            res.status(401).json(response);
            return;
        }

        if (error.name === 'TokenExpiredError') {
            const response: ApiResponse<null> = {
                success: false,
                message: 'Token expired',
                error: 'Token expired'
            };

            res.status(401).json(response);
            return;
        }

        
        const response: ApiResponse<null> = {
            success: false,
            message: 'Internal server error',
            error: error.message
        };

        res.status(500).json(response);
    };

    static asyncHandler = (fn: Function) => {
        return (req: Request, res: Response, next: NextFunction) => {
            Promise.resolve(fn(req, res, next)).catch(next);
        };
    };


    static notFound = (req: Request, res: Response, next: NextFunction): void => {
        const response: ApiResponse<null> = {
            success: false,
            message: `Route ${req.originalUrl} not found`,
            error: 'Not Found'
        };

        res.status(404).json(response);
    };
}
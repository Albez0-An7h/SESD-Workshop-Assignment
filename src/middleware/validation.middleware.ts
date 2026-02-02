import { Request, Response, NextFunction } from 'express';
import { ValidationException } from '../utils/exceptions';

export class ValidationMiddleware {
    static validateRequiredFields = (fields: string[]) => {
        return (req: Request, res: Response, next: NextFunction) => {
            const missing: string[] = [];

            fields.forEach(field => {
                if (!req.body[field]) {
                    missing.push(field);
                }
            });

            if (missing.length > 0) {
                throw new ValidationException(`Missing required fields: ${missing.join(', ')}`);
            }

            next();
        };
    };

    static validateEmail = (req: Request, res: Response, next: NextFunction) => {
        if (req.body.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(req.body.email)) {
                throw new ValidationException('That email looks wrong');
            }
        }
        next();
    };

    static validatePassword = (req: Request, res: Response, next: NextFunction) => {
        if (req.body.password) {
            if (req.body.password.length < 6) {
                throw new ValidationException('Password needs to be at least 6 chars');
            }
        }
        next();
    };

    static validateObjectId = (paramName: string) => {
        return (req: Request, res: Response, next: NextFunction) => {
            const id = req.params[paramName] as string;
            const objectIdRegex = /^[0-9a-fA-F]{24}$/;

            if (!objectIdRegex.test(id)) {
                throw new ValidationException(`Invalid ${paramName} format`);
            }

            next();
        };
    };

    static validateISBN = (req: Request, res: Response, next: NextFunction) => {
        if (req.body.isbn) {
            const cleanISBN = req.body.isbn.replace(/[-\s]/g, '');

            const isbn10Regex = /^\d{9}[\dX]$/;
            const isbn13Regex = /^\d{13}$/;

            if (!isbn10Regex.test(cleanISBN) && !isbn13Regex.test(cleanISBN)) {
                throw new ValidationException('ISBN format is wrong');
            }
        }
        next();
    };

    static validateNumeric = (fields: string[]) => {
        return (req: Request, res: Response, next: NextFunction) => {
            fields.forEach(field => {
                if (req.body[field] !== undefined) {
                    const value = Number(req.body[field]);
                    if (isNaN(value) || value < 0) {
                        throw new ValidationException(`${field} must be a non-negative number`);
                    }
                    req.body[field] = value;
                }
            });
            next();
        };
    };

    static validateDate = (fields: string[]) => {
        return (req: Request, res: Response, next: NextFunction) => {
            fields.forEach(field => {
                if (req.body[field]) {
                    const date = new Date(req.body[field]);
                    if (isNaN(date.getTime())) {
                        throw new ValidationException(`${field} must be a valid date`);
                    }
                    req.body[field] = date;
                }
            });
            next();
        };
    };

    static validatePagination = (req: Request, res: Response, next: NextFunction) => {
        if (req.query.page) {
            const page = Number(req.query.page);
            if (isNaN(page) || page < 1) {
                throw new ValidationException('Page must be a positive number');
            }
            req.query.page = page.toString();
        }

        if (req.query.limit) {
            const limit = Number(req.query.limit);
            if (isNaN(limit) || limit < 1 || limit > 100) {
                throw new ValidationException('Limit must be a number between 1 and 100');
            }
            req.query.limit = limit.toString();
        }

        next();
    };

    static sanitizeStrings = (fields: string[]) => {
        return (req: Request, res: Response, next: NextFunction) => {
            fields.forEach(field => {
                if (req.body[field] && typeof req.body[field] === 'string') {
                    req.body[field] = req.body[field].trim();
                }
            });
            next();
        };
    };
}
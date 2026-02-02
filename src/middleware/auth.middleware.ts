import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/user.repository';
import { UnauthorizedException } from '../utils/exceptions';
import { UserRole } from '../utils/enums';

declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                role: UserRole;
            };
        }
    }
}

export class AuthMiddleware {
    private userRepository: UserRepository;

    constructor() {
        this.userRepository = new UserRepository();
    }

    authenticate = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const token = this.extractTokenFromHeader(req);

            if (!token) {
                throw new UnauthorizedException('Access token required');
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET || 'fallback-secret'
            ) as { userId: string; role: UserRole };

            
            const user = await this.userRepository.findById(decoded.userId);
            if (!user) {
                throw new UnauthorizedException('Invalid token - user not found');
            }

            
            req.user = {
                userId: decoded.userId,
                role: decoded.role
            };

            next();
        } catch (error) {
            if (error instanceof jwt.JsonWebTokenError) {
                next(new UnauthorizedException('Invalid token'));
            } else {
                next(error);
            }
        }
    };

    authorize = (allowedRoles: UserRole[]) => {
        return (req: Request, res: Response, next: NextFunction) => {
            try {
                if (!req.user) {
                    throw new UnauthorizedException('Authentication required');
                }

                if (!allowedRoles.includes(req.user.role)) {
                    throw new UnauthorizedException('Insufficient permissions');
                }

                next();
            } catch (error) {
                next(error);
            }
        };
    };

    
    authorizeOwnerOrAdmin = (userIdParam: string = 'userId') => {
        return (req: Request, res: Response, next: NextFunction) => {
            try {
                if (!req.user) {
                    throw new UnauthorizedException('Authentication required');
                }

                const resourceUserId = req.params[userIdParam];
                const isOwner = req.user.userId === resourceUserId;
                const isAdmin = req.user.role === UserRole.ADMIN;

                if (!isOwner && !isAdmin) {
                    throw new UnauthorizedException('Access denied');
                }

                next();
            } catch (error) {
                next(error);
            }
        };
    };

    private extractTokenFromHeader(req: Request): string | null {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return null;
        }

        const parts = authHeader.split(' ');

        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return null;
        }

        return parts[1];
    }
}
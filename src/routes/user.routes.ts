import { Router } from 'express';
import { Routes } from '../utils/route.Interface';
import { UserController } from '../controllers/user.controller';
import { AuthMiddleware } from '../middleware/auth.middleware';
import { ValidationMiddleware } from '../middleware/validation.middleware';
import { ErrorHandler } from '../middleware/error.middleware';
import { UserRole } from '../utils/enums';

export class UserRoutes implements Routes {
    public path = '/api/users';
    public router = Router();
    private userController = new UserController();
    private auth = new AuthMiddleware();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.post(
            '/register',
            ValidationMiddleware.validateRequiredFields(['name', 'email', 'password']),
            ValidationMiddleware.validateEmail,
            ValidationMiddleware.validatePassword,
            ValidationMiddleware.sanitizeStrings(['name', 'email']),
            this.userController.createUser
        );

        this.router.post(
            '/login',
            ValidationMiddleware.validateRequiredFields(['email', 'password']),
            ValidationMiddleware.validateEmail,
            ValidationMiddleware.sanitizeStrings(['email']),
            this.userController.login
        );

        this.router.get(
            '/profile',
            this.auth.authenticate,
            this.userController.getProfile
        );

        this.router.put(
            '/profile',
            this.auth.authenticate,
            ValidationMiddleware.validateEmail,
            ValidationMiddleware.validatePassword,
            ValidationMiddleware.sanitizeStrings(['name', 'email']),
            this.userController.updateProfile
        );

        this.router.get(
            '/',
            this.auth.authenticate,
            this.auth.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validatePagination,
            this.userController.getAllUsers
        );

        this.router.get(
            '/:id',
            this.auth.authenticate,
            this.auth.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('id'),
            this.userController.getUserById
        );

        this.router.put(
            '/:id',
            this.auth.authenticate,
            this.auth.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('id'),
            ValidationMiddleware.validateEmail,
            ValidationMiddleware.validatePassword,
            ValidationMiddleware.sanitizeStrings(['name', 'email']),
            this.userController.updateUser
        );

        this.router.delete(
            '/:id',
            this.auth.authenticate,
            this.auth.authorize([UserRole.ADMIN]),
            ValidationMiddleware.validateObjectId('id'),
            this.userController.deleteUser
        );
    }
}